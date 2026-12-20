import test from "node:test";
import assert from "node:assert/strict";
import { createSaveSlot, persistMainRun, restoreSaveSlot } from "../src/progress-state.js";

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
