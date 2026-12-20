import test from "node:test";
import assert from "node:assert/strict";
import { createSaveSlot, persistMainRun, readStoredState, restoreSaveSlot, writeStoredState } from "../src/progress-state.js";

test("storage read returns cloned defaults and overlays saved settings", () => {
  const fallback = { music: 0.22, textSize: 1 };
  const missing = readStoredState(() => ({ getItem: () => null }), "settings", fallback);
  const saved = readStoredState(() => ({ getItem: () => JSON.stringify({ textSize: 2 }) }), "settings", fallback);

  assert.equal(missing.ok, true);
  assert.notStrictEqual(missing.value, fallback);
  assert.deepEqual(saved.value, { music: 0.22, textSize: 2 });
  assert.deepEqual(fallback, { music: 0.22, textSize: 1 });
});

test("storage errors return fallback state and report unsuccessful writes", () => {
  const fallback = { chapterIndex: 0 };
  const read = readStoredState(() => { throw new Error("storage disabled"); }, "progress", fallback);
  const malformed = readStoredState(() => ({ getItem: () => "{" }), "progress", fallback);
  const failedWrite = writeStoredState(() => ({ setItem: () => { throw new Error("quota"); } }), "progress", {});

  assert.equal(read.ok, false);
  assert.deepEqual(read.value, fallback);
  assert.equal(malformed.ok, false);
  assert.equal(failedWrite, false);
});

test("chapter replay cannot replace or persist the mainline cursor", () => {
  const mainRun = { chapterIndex: 4, nodeIndex: 12 };
  const replayRun = { chapterIndex: 1, nodeIndex: 7 };
  const progress = { mainRun };
  let writes = 0;

  assert.equal(persistMainRun(progress, replayRun, true, () => { writes += 1; }), false);
  assert.strictEqual(progress.mainRun, mainRun);
  assert.equal(writes, 0);
});

test("mainline progress persists the active cursor", () => {
  const activeRun = { chapterIndex: 5, nodeIndex: 9 };
  const progress = { mainRun: { chapterIndex: 0, nodeIndex: 0 } };
  let written;

  assert.equal(persistMainRun(progress, activeRun, false, (value) => { written = structuredClone(value); return true; }), true);
  assert.strictEqual(progress.mainRun, activeRun);
  assert.deepEqual(written.mainRun, activeRun);
});

test("manual slots clone mainline runs and are unavailable during replay", () => {
  const run = { chapterIndex: 2, nodeIndex: 8, history: [{ text: "今日也一起回家。" }] };
  const chapter = { title: "一起走成習慣", date: "2027-05-21" };
  const slot = createSaveSlot(chapter, run, "2026/12/20 12:00:00", false);

  assert.equal(createSaveSlot(chapter, run, "now", true), null);
  assert.equal(slot.label, chapter.title);
  assert.equal(slot.date, chapter.date);
  run.history[0].text = " changed ";
  assert.equal(slot.run.history[0].text, "今日也一起回家。");
});

test("loading a manual slot restores a cloned mainline cursor", () => {
  const savedRun = { chapterIndex: 3, nodeIndex: 15, history: [] };
  const progress = { mainRun: { chapterIndex: 8, nodeIndex: 2 }, complete: false };
  const restored = restoreSaveSlot(progress, { run: savedRun });

  assert.deepEqual(restored, savedRun);
  assert.notStrictEqual(restored, savedRun);
  assert.strictEqual(progress.mainRun, restored);
  assert.equal(restoreSaveSlot(progress, null), null);
  assert.equal(progress.complete, false);
});
