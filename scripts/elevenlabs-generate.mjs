import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdir, open, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import { STORY } from "../src/story.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "src/audio-manifest.js");
const provenancePath = path.join(root, "assets/elevenlabs-production.json");
const lockPath = path.join(root, "assets/.elevenlabs-generation.lock");
const pendingPath = path.join(root, "assets/.elevenlabs-request-pending.json");
const musicPrompts = {
  road: "Original instrumental visual novel background music for a gentle sunset walk home together; intimate piano, acoustic guitar and warm strings, unhurried, tender, no vocals.",
  classroom: "Original instrumental visual novel background music for a peaceful sunny classroom afternoon; soft piano, light woodwinds, gentle playful warmth, no vocals.",
  park: "Original instrumental visual novel background music for a calm spring park stroll; delicate piano, acoustic guitar and airy strings, warm and relaxed, no vocals.",
  sea: "Original instrumental visual novel background music for a summer seaside visit; airy piano, acoustic guitar and soft strings, bright yet peaceful, no vocals.",
  festival: "Original instrumental visual novel background music for a summer festival and fireworks; light traditional colours and piano, romantic warmth, restrained arrangement, no vocals.",
  cafe: "Original instrumental visual novel background music for a cosy cafe conversation; mellow piano, acoustic guitar and soft brushes, intimate and unhurried, no vocals.",
  movie: "Original instrumental visual novel background music for a quiet date after a film; gentle piano and strings, reflective and warm, no vocals.",
  winter: "Original instrumental visual novel background music for a snowy winter evening; delicate piano, soft bells and warm strings, peaceful and tender, no vocals.",
  birthday: "Original instrumental visual novel background music for a heartfelt birthday; intimate piano and soft strings, affectionate and hopeful, no vocals."
};

export function listVoiceLines(story = STORY) {
  const result = [];
  for (const chapter of story) {
    chapter.nodes.forEach((node, index) => {
      if (node.type === "line" && node.speaker === "星野") {
        result.push({ key: `${chapter.id}:${index}`, text: node.text });
      } else if (node.type === "choice") {
        node.options.forEach((option, optionIndex) => {
          if ((option.speaker || "星野") === "星野") {
            result.push({ key: `${chapter.id}:${index}:${optionIndex}`, text: option.text });
          }
        });
      }
    });
  }
  return result;
}

export function parseArgs(args) {
  const result = { generate: false, mode: "all", duration: 30000, limit: Infinity };
  const valueOptions = new Set(["--mode", "--chapter", "--background", "--voice-id", "--limit", "--duration-ms"]);
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--generate") result.generate = true;
    else if (arg === "--help") result.help = true;
    else if (valueOptions.has(arg) && args[index + 1] && !args[index + 1].startsWith("--")) {
      const value = args[++index];
      if (arg === "--mode") result.mode = value;
      if (arg === "--chapter") result.chapter = value;
      if (arg === "--background") result.background = value;
      if (arg === "--voice-id") result.voiceId = value;
      if (arg === "--limit") result.limit = Number(value);
      if (arg === "--duration-ms") result.duration = Number(value);
    } else throw new Error(`Unknown option or missing value: ${arg}`);
  }
  if (!["all", "voice", "music"].includes(result.mode)) throw new Error("--mode must be all, voice or music.");
  if (!(result.limit === Infinity || Number.isInteger(result.limit) && result.limit > 0)) throw new Error("--limit must be a positive integer.");
  if (!Number.isInteger(result.duration) || result.duration < 3000 || result.duration > 300000) throw new Error("--duration-ms must be between 3000 and 300000.");
  return result;
}

function relativeAsset(kind, name) {
  return `./assets/audio/${kind}/${name}.mp3`;
}

async function exists(file) {
  try { return Boolean(await stat(file)); }
  catch (error) { if (error.code === "ENOENT") return false; throw error; }
}

export function planAudio(args, manifest, story = STORY, prompts = musicPrompts) {
  if (args.chapter && !story.some((chapter) => chapter.id === args.chapter)) throw new Error(`Unknown chapter: ${args.chapter}`);
  if (args.background && !prompts[args.background]) throw new Error(`Unknown background: ${args.background}`);
  const lines = listVoiceLines(story).filter((line) => !args.chapter || line.key.startsWith(args.chapter + ":"));
  const tracks = Object.entries(prompts).filter(([background]) => !args.background || background === args.background);
  const candidates = [
    ...(args.mode === "music" ? [] : lines.map((line) => ({ kind: "voice", ...line }))),
    ...(args.mode === "voice" ? [] : tracks.map(([key, prompt]) => ({ kind: "music", key, prompt })))
  ];
  const names = new Set();
  for (const task of candidates) {
    const name = `${task.kind}/${task.key.replaceAll(":", "-")}`;
    if (names.has(name)) throw new Error(`Two audio keys would use the same file: ${name}`);
    names.add(name);
  }
  const tasks = candidates.filter((task) => !(task.kind === "voice" ? manifest.voices[task.key] : manifest.bgm[task.key]))
    .slice(0, args.limit);
  if (tasks.some((task) => task.kind === "voice" && /\{\{[^}]+\}\}/.test(task.text))) {
    throw new Error("Some planned lines contain dynamic placeholders; review them before recording.");
  }
  return { candidates, tasks };
}

// A registered file must exist; an unregistered file must be reviewed instead of regenerated.
export async function preflightFiles(candidates, tasks, manifest, projectRoot = root) {
  const base = path.resolve(projectRoot, "src");
  if (await exists(path.join(projectRoot, "assets/.elevenlabs-request-pending.json"))) {
    throw new Error("A previous request may have been billed or partially saved. Review assets/.elevenlabs-request-pending.json and any output before removing the marker and retrying.");
  }
  for (const file of [path.join(base, "audio-manifest.js.next"), path.join(projectRoot, "assets/elevenlabs-production.json.next")]) {
    if (await exists(file)) throw new Error(`An incomplete metadata file needs review before generation: ${file}`);
  }
  for (const task of candidates) {
    const registered = task.kind === "voice" ? manifest.voices[task.key] : manifest.bgm[task.key];
    if (!registered) continue;
    if (typeof registered !== "string") throw new Error(`Invalid audio manifest entry: ${task.key}`);
    const file = path.resolve(base, registered);
    if (!file.startsWith(base + path.sep) || !(await exists(file))) throw new Error(`Registered audio file is missing or outside src/: ${task.key}`);
  }
  for (const task of tasks) {
    const relative = relativeAsset(task.kind === "voice" ? "vo" : "bgm", task.key.replaceAll(":", "-"));
    const destination = path.resolve(base, relative);
    if (!destination.startsWith(base + path.sep)) throw new Error(`Audio target is outside src/: ${task.key}`);
    if (await exists(destination) || await exists(destination + ".partial")) {
      throw new Error(`${relative} or its partial file exists but is not in the manifest; review it before continuing.`);
    }
  }
}

async function loadManifest() {
  const { AUDIO_MANIFEST } = await import(pathToFileURL(manifestPath).href);
  return { bgm: { ...AUDIO_MANIFEST.bgm }, voices: { ...AUDIO_MANIFEST.voices } };
}

async function saveManifest(manifest) {
  await writeAtomic(manifestPath, `// Generated audio is listed only after it has been saved successfully.\nexport const AUDIO_MANIFEST = ${JSON.stringify(manifest, null, 2)};\n`);
}

async function writeAtomic(file, contents) {
  const next = file + ".next";
  await writeFile(next, contents, { encoding: "utf8", flag: "wx" });
  await rename(next, file);
}

async function saveProvenance(entry) {
  let log;
  try { log = JSON.parse(await readFile(provenancePath, "utf8")); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    log = { version: 1, entries: [] };
  }
  log.entries.push(entry);
  await writeAtomic(provenancePath, JSON.stringify(log, null, 2) + "\n");
}

export async function withGenerationLock(file, run) {
  await mkdir(path.dirname(file), { recursive: true });
  let handle;
  try { handle = await open(file, "wx"); }
  catch (error) {
    if (error.code === "EEXIST") throw new Error(`Another generation is running, or a previous run was interrupted. Review ${file} and any pending request before removing the lock.`);
    throw error;
  }
  try {
    await handle.writeFile(JSON.stringify({ pid: process.pid, started_at: new Date().toISOString() }) + "\n");
    return await run();
  } finally {
    await handle.close();
    await unlink(file);
  }
}

async function requestAudio(url, body, key) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(180000)
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 1000);
    throw new Error(`ElevenLabs returned HTTP ${response.status}: ${detail}`);
  }
  const data = Buffer.from(await response.arrayBuffer());
  const isMp3 = data.subarray(0, 3).toString("ascii") === "ID3" || data[0] === 0xff && (data[1] & 0xe0) === 0xe0;
  if (!isMp3 || data.length < 1024) throw new Error("ElevenLabs did not return a recognizable MP3; no file was saved.");
  return data;
}

async function run(args) {
  const manifest = await loadManifest();
  const { candidates, tasks } = planAudio(args, manifest);
  await preflightFiles(candidates, tasks, manifest);
  process.stdout.write(`Plan: ${tasks.filter((task) => task.kind === "voice").length} voice clips (${tasks.filter((task) => task.kind === "voice").reduce((sum, task) => sum + task.text.length, 0)} characters), ${tasks.filter((task) => task.kind === "music").length} music tracks of ${args.duration / 1000} seconds.\n`);
  if (!args.generate) {
    process.stdout.write("Dry run only; no ElevenLabs request was sent.\n");
    return;
  }
  if (!tasks.length) return;
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = args.voiceId || process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey) throw new Error("Set ELEVENLABS_API_KEY in the environment; do not put it in project files.");
  if (tasks.some((task) => task.kind === "voice") && !voiceId) throw new Error("Set ELEVENLABS_VOICE_ID or pass --voice-id for voice generation.");
  for (const task of tasks) {
    const fileName = task.key.replaceAll(":", "-");
    const relative = relativeAsset(task.kind === "voice" ? "vo" : "bgm", fileName);
    const destination = path.join(root, "src", relative);
    const model = task.kind === "voice" ? "eleven_multilingual_v2" : "music_v1";
    const url = task.kind === "voice"
      ? `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`
      : "https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128";
    const body = task.kind === "voice"
      ? { text: task.text, model_id: model }
      : { prompt: task.prompt, music_length_ms: args.duration, model_id: model, force_instrumental: true };
    await mkdir(path.dirname(destination), { recursive: true });
    // A timeout or crash can occur after the service accepted the request. Keep this
    // marker until both the audio and metadata are saved, to prevent an automatic rebill.
    await writeFile(pendingPath, JSON.stringify({ kind: task.kind, key: task.key, file: relative, started_at: new Date().toISOString() }, null, 2) + "\n", { flag: "wx" });
    const audio = await requestAudio(url, body, apiKey);
    const temporary = destination + ".partial";
    await writeFile(temporary, audio, { flag: "wx" });
    await rename(temporary, destination);
    if (task.kind === "voice") manifest.voices[task.key] = relative;
    else manifest.bgm[task.key] = relative;
    await saveProvenance({ kind: task.kind, key: task.key, file: relative, provider: "ElevenLabs", model, voice_id: task.kind === "voice" ? voiceId : null, generated_at: new Date().toISOString(), license: "account plan and terms must be reviewed" });
    await saveManifest(manifest);
    await unlink(pendingPath);
    process.stdout.write(`Saved ${task.kind}: ${task.key}\n`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write("Dry run: node scripts/elevenlabs-generate.mjs [--mode all|voice|music] [--chapter ID] [--background ID] [--limit N] [--duration-ms N]\nGenerate: set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID, then add --generate. Existing manifest entries are skipped. Interrupted requests require manual review before retry.\n");
    return;
  }
  if (args.generate) await withGenerationLock(lockPath, () => run(args));
  else await run(args);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { process.stderr.write(error.message + "\n"); process.exitCode = 1; });
}
