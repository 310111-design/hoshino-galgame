import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { listVoiceLines, parseArgs, planAudio, preflightFiles, withGenerationLock } from "../scripts/elevenlabs-generate.mjs";
import { voiceKeyFor } from "../src/recorded-audio.js";
import { STORY } from "../src/story.js";

test("generation keys agree with the game's main and choice dialogue keys", () => {
  const generated = new Map(listVoiceLines().map((line) => [line.key, line.text]));
  for (const chapter of STORY) chapter.nodes.forEach((node, index) => {
    if (node.type === "line" && node.speaker === "星野") {
      assert.equal(generated.get(voiceKeyFor(chapter, index, null)), node.text);
    }
    if (node.type === "choice") node.options.forEach((option, optionIndex) => {
      if ((option.speaker || "星野") === "星野") {
        assert.equal(generated.get(voiceKeyFor(chapter, index, { optionIndex })), option.text);
      }
    });
  });
});

test("planning filters chapters and skips previously registered lines", () => {
  const story = [
    { id: "a", nodes: [{ type: "line", speaker: "星野", text: "一" }, { type: "choice", options: [{ text: "二" }, { speaker: "主角", text: "三" }] }] },
    { id: "b", nodes: [{ type: "line", speaker: "星野", text: "四" }] }
  ];
  const args = parseArgs(["--mode", "voice", "--chapter", "a"]);
  const result = planAudio(args, { voices: { "a:0": "./assets/audio/vo/a-0.mp3" }, bgm: {} }, story, {});
  assert.deepEqual(result.tasks.map((task) => task.key), ["a:1:0"]);
  assert.throws(() => planAudio({ ...args, chapter: "absent" }, { voices: {}, bgm: {} }, story, {}), /Unknown chapter/);
});

test("preflight blocks interrupted requests, missing registered files and unregistered output", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hoshino-audio-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "src/assets/audio/vo"), { recursive: true });
  await mkdir(path.join(root, "assets"), { recursive: true });
  const task = { kind: "voice", key: "a:0", text: "一" };
  const empty = { voices: {}, bgm: {} };
  const marker = path.join(root, "assets/.elevenlabs-request-pending.json");
  await writeFile(marker, "{}\n");
  await assert.rejects(preflightFiles([task], [task], empty, root), /previous request may have been billed/);
  await rm(marker);
  const registered = { voices: { "a:0": "./assets/audio/vo/a-0.mp3" }, bgm: {} };
  await assert.rejects(preflightFiles([task], [], registered, root), /Registered audio file is missing/);
  await writeFile(path.join(root, "src/assets/audio/vo/a-0.mp3"), "audio");
  await assert.rejects(preflightFiles([task], [task], empty, root), /exists but is not in the manifest/);
  await preflightFiles([task], [], registered, root);
});

test("a second generator cannot run while the first holds the lock", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hoshino-lock-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const file = path.join(root, "generation.lock");
  let entered;
  const ready = new Promise((resolve) => { entered = resolve; });
  let release;
  const finished = new Promise((resolve) => { release = resolve; });
  const first = withGenerationLock(file, async () => { entered(); await finished; });
  await ready;
  await assert.rejects(withGenerationLock(file, () => {}), /Another generation is running/);
  release();
  await first;
  await withGenerationLock(file, () => {});
});
