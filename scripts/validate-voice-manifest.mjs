import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readFile } from "node:fs/promises";
import { detectAudioFormat } from "./import-voice.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "assets/vo_manifest.json");
const productionPath = path.join(root, "assets/fish-audio-production.json");
const audioManifestPath = path.join(root, "src/audio-manifest.js");
const sourceRoot = path.join(root, "src");
const audioDir = path.join(sourceRoot, "assets/audio/vo");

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

export async function validateFishAudioProduction() {
  const errors = [];
  let production;
  let audioManifest;
  try {
    production = JSON.parse(await readFile(productionPath, "utf8"));
  } catch (error) {
    return [`assets/fish-audio-production.json: ${error.message}`];
  }
  try {
    audioManifest = await import(`${pathToFileURL(audioManifestPath).href}?check=${Date.now()}`);
  } catch (error) {
    return [`src/audio-manifest.js: ${error.message}`];
  }
  if (!Array.isArray(production.entries)) return ["assets/fish-audio-production.json: entries must be an array"];
  const voices = audioManifest.AUDIO_MANIFEST?.voices || {};
  const keys = new Set();
  const generatedKeys = new Set();
  for (const [index, entry] of production.entries.entries()) {
    const at = `assets/fish-audio-production.json entries[${index}]`;
    if (typeof entry.key !== "string" || !entry.key) errors.push(`${at}: missing key`);
    if (keys.has(entry.key)) errors.push(`${at}: duplicate key ${entry.key}`);
    keys.add(entry.key);
    for (const field of ["text", "provider", "model", "voice_preset", "spoken_language", "status", "license_status"]) {
      if (typeof entry[field] !== "string" || !entry[field]) errors.push(`${at}: missing ${field}`);
    }
    if (!new Set(["planned", "generated_pending_review", "verified", "excluded_from_game"]).has(entry.status)) errors.push(`${at}: invalid status`);
    if (!new Set(["unverified", "verified"]).has(entry.license_status)) errors.push(`${at}: invalid license_status`);
    if (entry.status === "verified" && entry.license_status !== "verified") errors.push(`${at}: verified audio requires verified license_status`);

    if (entry.status === "excluded_from_game") {
      if (!entry.removal_reason) errors.push(`${at}: excluded entry is missing removal_reason`);
      if (typeof entry.file !== "string" || !entry.file) {
        errors.push(`${at}: excluded entry is missing its removed file path`);
        continue;
      }
      if (voices[entry.key]) errors.push(`${at}: excluded entry is still in src/audio-manifest.js`);
      const relative = entry.file.replace(/^\.\//u, "");
      const filePath = path.resolve(sourceRoot, relative);
      if (!filePath.startsWith(audioDir + path.sep)) {
        errors.push(`${at}: audio path must stay inside src/assets/audio/vo`);
        continue;
      }
      try {
        await readFile(filePath);
        errors.push(`${at}: excluded audio file must be removed from ${entry.file}`);
      } catch (error) {
        if (error.code !== "ENOENT") errors.push(`${at}: ${entry.file}: ${error.message}`);
      }
      continue;
    }

    if (entry.status === "planned") {
      if (entry.file) errors.push(`${at}: planned entries must not have an audio file`);
      if (voices[entry.key]) errors.push(`${at}: planned entry is unexpectedly in src/audio-manifest.js`);
      continue;
    }
    generatedKeys.add(entry.key);
    if (typeof entry.file !== "string" || !entry.file) {
      errors.push(`${at}: generated entry is missing file`);
      continue;
    }
    if (typeof entry.spoken_text !== "string" || !entry.spoken_text) errors.push(`${at}: generated entry is missing spoken_text`);
    if (typeof entry.generated_at !== "string" || Number.isNaN(Date.parse(entry.generated_at))) errors.push(`${at}: generated entry has invalid generated_at`);
    if (voices[entry.key] !== entry.file) errors.push(`${at}: audio manifest path does not match ${entry.file}`);

    const relative = entry.file.replace(/^\.\//u, "");
    const filePath = path.resolve(sourceRoot, relative);
    if (!filePath.startsWith(audioDir + path.sep)) {
      errors.push(`${at}: audio path must stay inside src/assets/audio/vo`);
      continue;
    }
    try {
      const buffer = await readFile(filePath);
      if (buffer.length < 1024 || detectAudioFormat(buffer) !== "mp3") errors.push(`${at}: expected a valid MP3 file at ${entry.file}`);
    } catch (error) {
      errors.push(`${at}: ${entry.file}: ${error.message}`);
    }
  }
  for (const key of Object.keys(voices)) {
    if (!generatedKeys.has(key)) errors.push(`src/audio-manifest.js: ${key} has no generated Fish Audio production entry`);
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = [...await validateVoiceManifest(), ...await validateFishAudioProduction()];
  if (errors.length) {
    process.stderr.write(errors.join("\n") + "\n");
    process.exitCode = 1;
  } else {
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    const pending = manifest.entries.filter((entry) => entry.status !== "verified").length;
    const production = JSON.parse(await readFile(productionPath, "utf8"));
    const generated = production.entries.filter((entry) => ["generated_pending_review", "verified"].includes(entry.status)).length;
    const pendingRights = production.entries.filter((entry) => entry.status !== "excluded_from_game" && entry.license_status !== "verified").length;
    process.stdout.write(`Voice pilot manifest valid: ${manifest.entries.length} entries; ${pending} pending external recording/licensing review.\n`);
    process.stdout.write(`Fish Audio production valid: ${generated}/${production.entries.length} audio files registered; ${pendingRights} pending rights review.\n`);
  }
}
