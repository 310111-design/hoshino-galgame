import path from "node:path";
import { fileURLToPath } from "node:url";
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "assets/import_manifest.json");
const maxBytes = 25 * 1024 * 1024;

function safeProjectPath(relativePath) {
  if (typeof relativePath !== "string" || path.isAbsolute(relativePath)) throw new Error(`Path must be project-relative: ${relativePath}`);
  const fullPath = path.resolve(root, relativePath);
  if (!fullPath.startsWith(root + path.sep)) throw new Error(`Path escapes the project: ${relativePath}`);
  return fullPath;
}

export function imageDimensions(buffer, extension) {
  const ext = extension.toLowerCase();
  if (ext === ".png" && buffer.length >= 24 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if ((ext === ".jpg" || ext === ".jpeg") && buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) { offset += 1; continue; }
      const marker = buffer[offset + 1];
      const length = buffer.readUInt16BE(offset + 2);
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      }
      if (length < 2) break;
      offset += length + 2;
    }
  }
  if (ext === ".webp" && buffer.length >= 30 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    const kind = buffer.toString("ascii", 12, 16);
    if (kind === "VP8X") return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    if (kind === "VP8L" && buffer[20] === 0x2f) {
      return {
        width: 1 + buffer[21] + ((buffer[22] & 0x3f) << 8),
        height: 1 + ((buffer[22] & 0xc0) >> 6) + (buffer[23] << 2) + ((buffer[24] & 0x0f) << 10)
      };
    }
  }
  return null;
}

export async function validateAssetManifest() {
  const errors = [];
  let manifest;
  try { manifest = JSON.parse(await readFile(manifestPath, "utf8")); }
  catch (error) { return { errors: [`assets/import_manifest.json: ${error.message}`], manifest: null }; }
  if (!Array.isArray(manifest.assets)) return { errors: ["assets/import_manifest.json: assets must be an array"], manifest };
  const ids = new Set();
  for (const [index, asset] of manifest.assets.entries()) {
    const at = `assets[${index}]`;
    for (const key of ["asset_id", "tool", "file_name", "target_path", "asset_type", "min_width", "min_height", "min_aspect", "max_aspect", "seed_or_ref", "license_notes", "status"]) {
      if (!(key in asset)) errors.push(`${at}: missing ${key}`);
    }
    if (ids.has(asset.asset_id)) errors.push(`${at}: duplicate asset_id ${asset.asset_id}`);
    ids.add(asset.asset_id);
    if (!new Set(["pixai", "gemini", "live2d_external"]).has(asset.tool)) errors.push(`${at}: invalid tool`);
    if (!new Set(["planned", "external_pending", "staged", "verified"]).has(asset.status)) errors.push(`${at}: invalid status`);
    if (!/^[a-z0-9_-]+\.(png|jpe?g|webp)$/i.test(asset.file_name || "")) errors.push(`${at}: file_name must be a simple supported image filename`);
    try { safeProjectPath(asset.target_path); } catch (error) { errors.push(`${at}: ${error.message}`); }
    if (!asset.license_notes || !asset.seed_or_ref) errors.push(`${at}: provenance fields must be described`);
    if (asset.min_width < 1 || asset.min_height < 1 || asset.min_aspect <= 0 || asset.max_aspect < asset.min_aspect) errors.push(`${at}: invalid image constraints`);
  }
  return { errors, manifest };
}

async function main() {
  const checkOnly = process.argv.includes("--check");
  const replace = process.argv.includes("--replace");
  const { errors, manifest } = await validateAssetManifest();
  if (errors.length) throw new Error(errors.join("\n"));
  let staged = 0;
  let pending = 0;
  let changed = false;
  for (const asset of manifest.assets) {
    const inbox = safeProjectPath(`inbox_art/from_${asset.tool === "pixai" ? "pixai" : "gemini"}/${asset.file_name}`);
    let info;
    try { info = await stat(inbox); }
    catch {
      if (asset.status === "verified") throw new Error(`${asset.asset_id} is marked verified but its inbox image is missing.`);
      pending += 1;
      continue;
    }
    if (!info.isFile() || info.size > maxBytes) throw new Error(`${asset.file_name}: expected a file smaller than 25 MiB.`);
    const dimensions = imageDimensions(await readFile(inbox), path.extname(inbox));
    if (!dimensions) throw new Error(`${asset.file_name}: unsupported or unreadable image. Use PNG, JPEG or lossless/extended WebP.`);
    const ratio = dimensions.width / dimensions.height;
    if (dimensions.width < asset.min_width || dimensions.height < asset.min_height || ratio < asset.min_aspect || ratio > asset.max_aspect) {
      throw new Error(`${asset.asset_id}: ${dimensions.width}x${dimensions.height} (${ratio.toFixed(3)}:1) fails manifest constraints.`);
    }
    const target = safeProjectPath(asset.target_path);
    let targetExists = false;
    try { targetExists = (await stat(target)).isFile(); } catch {}
    if (targetExists && !replace) {
      const [incoming, current] = await Promise.all([readFile(inbox), readFile(target)]);
      if (!incoming.equals(current)) throw new Error(`${asset.asset_id}: target already exists with different content; use --replace after review.`);
    } else if (!checkOnly) {
      await mkdir(path.dirname(target), { recursive: true });
      await copyFile(inbox, target);
    }
    if (!checkOnly && asset.status !== "staged") {
      asset.status = "staged";
      changed = true;
    }
    staged += 1;
    process.stdout.write(`${asset.asset_id}: ${dimensions.width}x${dimensions.height}, ${checkOnly ? "ready" : "staged (license review still required)"}\n`);
  }
  if (changed) await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  process.stdout.write(`Art import ${checkOnly ? "check" : "complete"}: ${staged} ready, ${pending} external_pending.\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { process.stderr.write(error.message + "\n"); process.exitCode = 1; });
}
