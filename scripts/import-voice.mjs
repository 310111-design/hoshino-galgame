import path from "node:path";
import { fileURLToPath } from "node:url";
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "assets/vo_manifest.json");
const maxBytes = 30 * 1024 * 1024;

function safeProjectPath(relativePath) {
  if (typeof relativePath !== "string" || path.isAbsolute(relativePath)) throw new Error(`Path must be project-relative: ${relativePath}`);
  const result = path.resolve(root, relativePath);
  if (!result.startsWith(root + path.sep)) throw new Error(`Path escapes the project: ${relativePath}`);
  return result;
}

export function detectAudioFormat(buffer) {
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WAVE") return "wav";
  if (buffer.length >= 3 && buffer.toString("ascii", 0, 3) === "ID3") return "mp3";
  if (buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) return "mp3";
  if (buffer.length >= 4 && buffer.toString("ascii", 0, 4) === "OggS") return "ogg";
  if (buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp") return "m4a";
  return null;
}

export async function validateVoiceImport() {
  let manifest;
  try { manifest = JSON.parse(await readFile(manifestPath, "utf8")); }
  catch (error) { return { errors: [`assets/vo_manifest.json: ${error.message}`], manifest: null }; }
  const errors = [];
  if (!Array.isArray(manifest.entries)) return { errors: ["assets/vo_manifest.json: entries must be an array"], manifest };
  const ids = new Set();
  for (const [index, entry] of manifest.entries.entries()) {
    const at = `entries[${index}]`;
    if (ids.has(entry.vo_id)) errors.push(`${at}: duplicate vo_id ${entry.vo_id}`);
    ids.add(entry.vo_id);
    try { safeProjectPath(entry.target_path); } catch (error) { errors.push(`${at}: ${error.message}`); }
    if (!new Set(["planned", "placeholder", "verified"]).has(entry.status)) errors.push(`${at}: invalid status`);
    if (entry.status === "verified" && (!entry.generated_date || !entry.voice_model_id || /not selected|unknown/i.test(entry.license_tier || ""))) {
      errors.push(`${at}: verified audio needs generation, model and checked license provenance`);
    }
  }
  return { errors, manifest };
}

async function main() {
  const checkOnly = process.argv.includes("--check");
  const replace = process.argv.includes("--replace");
  const { errors, manifest } = await validateVoiceImport();
  if (errors.length) throw new Error(errors.join("\n"));
  let imported = 0;
  let pending = 0;
  let changed = false;
  for (const entry of manifest.entries) {
    const filename = path.basename(entry.target_path);
    const source = safeProjectPath(`inbox_vo/${filename}`);
    let info;
    try { info = await stat(source); }
    catch {
      if (entry.status === "verified" && !(await stat(safeProjectPath(entry.target_path)).catch(() => null))) throw new Error(`${entry.vo_id}: verified target file is missing.`);
      pending += 1;
      continue;
    }
    if (!info.isFile() || info.size < 1024 || info.size > maxBytes) throw new Error(`${filename}: expected an audio file between 1 KiB and 30 MiB.`);
    const buffer = await readFile(source);
    const format = detectAudioFormat(buffer);
    if (!format || path.extname(filename).slice(1).toLowerCase() !== format) throw new Error(`${filename}: extension and recognized WAV/MP3/OGG/M4A format do not match.`);
    if (!entry.provider || entry.provider === "unselected" || !entry.voice_model_id || !entry.generated_date || !entry.license_tier || /not selected|unknown/i.test(entry.license_tier)) {
      throw new Error(`${entry.vo_id}: enter provider, plan/license tier, voice_model_id and generated_date in the manifest before import.`);
    }
    const target = safeProjectPath(entry.target_path);
    const existing = await stat(target).catch(() => null);
    if (existing && !replace) {
      const oldBuffer = await readFile(target);
      if (!oldBuffer.equals(buffer)) throw new Error(`${entry.vo_id}: target exists with different content; use --replace after review.`);
    } else if (!checkOnly) {
      await mkdir(path.dirname(target), { recursive: true });
      await copyFile(source, target);
    }
    if (!checkOnly && entry.status === "planned") {
      entry.status = "placeholder";
      entry.notes = `${entry.notes} Imported for blind review; rights and voice consistency are not yet verified.`;
      changed = true;
    }
    imported += 1;
    process.stdout.write(`${entry.vo_id}: ${format.toUpperCase()} recognized; ${checkOnly ? "ready" : "imported for blind review"}.\n`);
  }
  if (changed) await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  process.stdout.write(`Voice import ${checkOnly ? "check" : "complete"}: ${imported} ready, ${pending} planned/external_pending.\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { process.stderr.write(error.message + "\n"); process.exitCode = 1; });
}
