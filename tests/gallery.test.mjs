import test from "node:test";
import assert from "node:assert/strict";
import { STORY, MEMORIES } from "../src/story.js";
import { GALLERY_CUES, artworkForMemory, getCGForNode } from "../src/gallery.js";

const byText = (chapter, text) => chapter.nodes.findIndex((node) => node.text === text || node.prompt === text);

test("every saved memory has one chapter cue with real story anchors and quotes", () => {
  assert.deepEqual(GALLERY_CUES.map((cue) => cue.id), MEMORIES.map((memory) => memory.id));
  for (const cue of GALLERY_CUES) {
    const chapter = STORY.find((item) => item.id === cue.chapter);
    assert.ok(chapter, `${cue.id}: chapter exists`);
    const start = byText(chapter, cue.start), end = byText(chapter, cue.end);
    assert.ok(start >= 0 && end >= start, `${cue.id}: ordered cue anchors exist`);
    assert.ok(chapter.nodes.some((node) => node.type === "memory" && node.id === cue.id), `${cue.id}: original unlock is retained`);
    for (const quote of cue.quote) assert.ok(byText(chapter, quote) >= 0, `${cue.id}: quote exists`);
  }
});

test("story art appears only during its anchored moment and is derived from the cursor", () => {
  const cue = GALLERY_CUES.find((item) => item.id === "confession");
  const chapter = STORY.find((item) => item.id === cue.chapter);
  const start = byText(chapter, cue.start), end = byText(chapter, cue.end);
  const base = { id: "base", label: "原畫", src: "./assets/cg/confession.webp", alt: "夕映坂的告白" };
  const assets = { confession: [base] };
  assert.equal(getCGForNode(chapter, start - 1, assets), null);
  assert.equal(getCGForNode(chapter, end + 1, assets), null);
  assert.equal(getCGForNode(chapter, -1, assets), null);
  assert.deepEqual(getCGForNode(chapter, start, assets)?.variant, base);
  assert.deepEqual(getCGForNode(chapter, end, assets)?.variant, base);
  assert.deepEqual(getCGForNode(chapter, start, assets), getCGForNode(chapter, start, assets));
  assert.equal(getCGForNode(chapter, start, {}), null);
});

test("real variations have their own files and activate only within their anchored range", () => {
  const chapter = STORY.find((item) => item.id === "confession");
  const base = { id: "base", label: "原畫", src: "./assets/cg/confession.webp", alt: "告白" };
  const variation = { id: "hands", label: "牽手", src: "./assets/cg/confession-hands.webp", alt: "兩人牽手",
    fromText: "遠處第一朵煙火在海灣上方綻開。星野伸出手，我握住了她的手。" };
  const assets = { confession: [base, variation] };
  assert.equal(getCGForNode(chapter, byText(chapter, "我也喜歡你。以後回家可以繼續一起走嗎？"), assets).variant.id, "base");
  assert.equal(getCGForNode(chapter, byText(chapter, variation.fromText), assets).variant.id, "hands");
  assert.deepEqual(artworkForMemory("confession", { confession: [base, { ...variation, src: "https://example.com/a.webp" }, null] }), [base]);
  assert.deepEqual(artworkForMemory("confession", { confession: [base, { ...variation, src: base.src }] }), [base]);
});
