import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "assets/vo_manifest.json");

export async function validateVoiceManifest() {
  const errors = [];
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch (error) {
    return [`assets/vo_manifest.json: ${error.message}`];
  }
  if (!Array.isArray(manifest.entries)) return ["assets/vo_manifest.json: entries must be an array"];
  const ids = new Set();
  for (const [index, entry] of manifest.entries.entries()) {
    const at = `entries[${index}]`;
    for (const field of ["vo_id", "line_ref", "provider", "license_tier", "purpose", "status", "notes", "target_path"]) {
      if (!(field in entry)) errors.push(`${at}: missing ${field}`);
    }
    if (!/^vo-[a-z0-9-]+$/.test(entry.vo_id || "")) errors.push(`${at}: invalid vo_id`);
    if (ids.has(entry.vo_id)) errors.push(`${at}: duplicate vo_id ${entry.vo_id}`);
    ids.add(entry.vo_id);
    if (!new Set(["blind_test", "placeholder", "final"]).has(entry.purpose)) errors.push(`${at}: invalid purpose`);
    if (!new Set(["planned", "placeholder", "verified"]).has(entry.status)) errors.push(`${at}: invalid status`);
    if (!entry.provider || !entry.license_tier || !entry.notes) errors.push(`${at}: provider, license_tier and notes must describe provenance state`);
    if (entry.status === "verified" && (!entry.generated_date || !entry.voice_model_id || /not selected|unknown/i.test(entry.license_tier))) {
      errors.push(`${at}: verified voice requires date, model id and reviewed license tier`);
    }
    if (entry.generated_date && !/^\d{4}-\d{2}-\d{2}$/.test(entry.generated_date)) errors.push(`${at}: generated_date must be YYYY-MM-DD or null`);
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = await validateVoiceManifest();
  if (errors.length) {
    process.stderr.write(errors.join("\n") + "\n");
    process.exitCode = 1;
  } else {
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    const pending = manifest.entries.filter((entry) => entry.status !== "verified").length;
    process.stdout.write(`Voice manifest valid: ${manifest.entries.length} entries; ${pending} pending external recording/licensing review.\n`);
  }
}
