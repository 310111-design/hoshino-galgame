import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { copyFile, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { detectAudioFormat } from "./import-voice.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scriptPath = path.join(root, "assets/vo_script_ja.json");
const productionPath = path.join(root, "assets/fish-audio-production.json");
const audioManifestPath = path.join(root, "src/audio-manifest.js");
const audioDir = path.join(root, "src/assets/audio/vo");
const downloadsDir = process.env.FISH_AUDIO_DOWNLOADS || path.join(os.homedir(), "Downloads");
const apply = process.argv.includes("--apply");
const replace = process.argv.includes("--replace");

const overrides = new Map([
  ["うん。もう少しだけ、帰るのを先延ばしにしたいな。", "classroom:10"],
  ["そうすれば、帰りやすくなりそうだね。", "classroom:44"]
]);

const normalize = (text) => text.normalize("NFKC").toLowerCase().replace(/[\s、。？！!?…—「」『』・,.:：]/gu, "");
function similarity(left, right) {
  const a = normalize(left);
  const b = normalize(right);
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    previous.splice(0, previous.length, ...current);
  }
  return 1 - previous[b.length] / Math.max(a.length, b.length, 1);
}
function keyFile(key) {
  return `${key.replaceAll(":", "-")}.mp3`;
}

async function main() {
  const script = JSON.parse(await readFile(scriptPath, "utf8"));
  if (!Array.isArray(script.entries)) throw new Error("Japanese voice script has no entries array.");
  const entriesByKey = new Map(script.entries.map((entry) => [entry.key, entry]));
  const names = (await readdir(downloadsDir)).filter((name) => /^(?:星野2|星野)-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-.+\.mp3$/u.test(name));
  const candidates = [];
  const unmatched = [];

  for (const name of names) {
    const filenameMatch = name.match(/^(?<voicePreset>星野2|星野)-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-(?<transcript>.+)\.mp3$/u);
    const transcript = filenameMatch.groups.transcript;
    const forcedKey = overrides.get(transcript);
    const scores = script.entries.map((entry) => ({ entry, score: similarity(transcript, entry.text) })).sort((a, b) => b.score - a.score);
    const match = forcedKey ? { entry: entriesByKey.get(forcedKey), score: 1, method: "manual transcript match" } :
      { ...scores[0], method: normalize(transcript) === normalize(scores[0].entry.text) ? "normalized exact" : "transcript similarity" };
    if (!match.entry || (!forcedKey && match.score < 0.55)) {
      unmatched.push({ name, transcript, best_key: match.entry?.key || null, score: match.score });
      continue;
    }
    const info = await stat(path.join(downloadsDir, name));
    candidates.push({ key: match.entry.key, text: match.entry.text, spoken_text: transcript, voice_preset: filenameMatch.groups.voicePreset, source_filename: name,
      source_path: path.join(downloadsDir, name), generated_at: info.mtime.toISOString(), mtime: info.mtimeMs,
      match_method: match.method, match_score: Number(match.score.toFixed(3)) });
  }
  if (unmatched.length) throw new Error(`Could not safely map ${unmatched.length} audio file(s): ${JSON.stringify(unmatched)}`);

  const selectedByKey = new Map();
  for (const candidate of candidates) {
    const old = selectedByKey.get(candidate.key);
    if (!old || candidate.mtime > old.mtime) selectedByKey.set(candidate.key, candidate);
  }
  const oldProduction = await readFile(productionPath, "utf8").then((text) => JSON.parse(text)).catch(() => ({ version: 1, entries: [] }));
  const oldByKey = new Map((oldProduction.entries || []).map((entry) => [entry.key, entry]));
  const generated = new Map();
  for (const entry of script.entries) {
    const fresh = selectedByKey.get(entry.key);
    const old = oldByKey.get(entry.key);
    if (fresh) {
      const model = fresh.voice_preset === script.voice_preset ? script.model :
        fresh.voice_preset === old?.voice_preset ? old.model :
          script.pending_generation?.voice_preset === fresh.voice_preset ? script.pending_generation.model :
            process.env.FISH_AUDIO_MODEL || script.model;
      generated.set(entry.key, { ...fresh,
        model,
        voice_preset: fresh.voice_preset });
    } else {
      generated.set(entry.key, old && old.status === "generated_pending_review" ? old : null);
    }
  }

  if (!apply) {
    const duplicateGroups = [...new Set(candidates.map((item) => item.key))].filter((key) => candidates.filter((item) => item.key === key).length > 1);
    const voiceCounts = [...selectedByKey.values()].reduce((counts, item) => {
      counts[item.voice_preset] = (counts[item.voice_preset] || 0) + 1;
      return counts;
    }, {});
    const changedVoiceKeys = [...selectedByKey.values()]
      .filter((item) => oldByKey.get(item.key)?.voice_preset && oldByKey.get(item.key).voice_preset !== item.voice_preset)
      .map((item) => ({ key: item.key, from: oldByKey.get(item.key).voice_preset, to: item.voice_preset, source_filename: item.source_filename }));
    process.stdout.write(JSON.stringify({ downloads: names.length, mapped_unique_lines: selectedByKey.size,
      selected_voice_presets: voiceCounts, changed_voice_keys: changedVoiceKeys,
      duplicate_keys: duplicateGroups, unmatched_lines: script.entries.filter((entry) => !selectedByKey.has(entry.key)).length,
      first_unmapped: script.entries.filter((entry) => !selectedByKey.has(entry.key)).slice(0, 8).map((entry) => entry.key) }, null, 2) + "\n");
    return;
  }

  const oldAudioModule = await import(`${pathToFileURL(audioManifestPath).href}?v=${Date.now()}`);
  const voices = { ...(oldAudioModule.AUDIO_MANIFEST.voices || {}) };
  const bgm = { ...(oldAudioModule.AUDIO_MANIFEST.bgm || {}) };
  const productionEntries = (oldProduction.entries || []).filter((entry) => entry.status === "excluded_from_game");
  let replacedFiles = 0;
  await mkdir(audioDir, { recursive: true });
  for (const entry of script.entries) {
    const selected = generated.get(entry.key);
    if (!selected) {
      productionEntries.push({ key: entry.key, text: entry.text, provider: "Fish Audio",
        model: script.pending_generation?.model || process.env.FISH_AUDIO_MODEL || script.model,
        voice_preset: script.pending_generation?.voice_preset || process.env.FISH_AUDIO_VOICE_PRESET || script.voice_preset,
        spoken_language: script.spoken_language, license_status: "unverified",
        status: "planned", file: null });
      continue;
    }
    const targetName = keyFile(entry.key);
    const targetPath = path.join(audioDir, targetName);
    const targetRelative = `./assets/audio/vo/${targetName}`;
    const existing = await readFile(targetPath).catch(() => null);
    const sourcePath = selected.source_path || path.join(downloadsDir, selected.source_filename);
    const buffer = selected.source_path ? await readFile(sourcePath) : (existing || await readFile(sourcePath));
    if (buffer.length < 1024 || detectAudioFormat(buffer) !== "mp3") throw new Error(`${selected.source_filename} is not a valid MP3 file.`);
    if (existing && !existing.equals(buffer) && !replace) throw new Error(`${targetRelative} already exists with different content; rerun with --replace to replace the registered audio.`);
    if (!existing || !existing.equals(buffer)) {
      if (existing) replacedFiles += 1;
      await copyFile(sourcePath, targetPath);
    }
    voices[entry.key] = targetRelative;
    productionEntries.push({ key: entry.key, text: entry.text, spoken_text: selected.spoken_text,
      provider: "Fish Audio", model: selected.model || script.model, voice_preset: selected.voice_preset || script.voice_preset,
      spoken_language: script.spoken_language, generated_at: selected.generated_at,
      source_filename: selected.source_filename, file: targetRelative,
      license_status: "unverified", status: "generated_pending_review", match_method: selected.match_method,
      match_score: selected.match_score });
  }

  const sortedVoices = Object.fromEntries(Object.entries(voices).sort(([a], [b]) => a.localeCompare(b)));
  const audioSource = `// Generated audio is registered here only after files have been produced.\nexport const AUDIO_MANIFEST = {\n  bgm: ${JSON.stringify(bgm, null, 2)},\n  voices: ${JSON.stringify(sortedVoices, null, 2)}\n};\n`;
  await writeFile(audioManifestPath, audioSource, "utf8");
  await writeFile(productionPath, JSON.stringify({ version: 1, provider: "Fish Audio", model: script.model,
    voice_preset: script.voice_preset, pending_generation: script.pending_generation || null, spoken_language: script.spoken_language, license_status: "unverified",
    entries: productionEntries }, null, 2) + "\n", "utf8");
  const imported = productionEntries.filter((entry) => entry.status === "generated_pending_review").length;
  process.stdout.write(`Fish Audio import complete: ${imported}/${script.entries.length} Japanese voice files registered; ${replacedFiles} existing file(s) replaced; ${candidates.length - selectedByKey.size} duplicate download(s) skipped. License status remains unverified.\n`);
}

main().catch((error) => { process.stderr.write(`${error.message}\n`); process.exitCode = 1; });


