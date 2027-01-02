import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { STORY, MEMORIES } from "../src/story.js";
import { CG_ASSETS } from "../src/cg-assets.js";
import { GALLERY_CUES, artworkForMemory, getCGForNode } from "../src/gallery.js";
import { portraitForNode } from "../src/portrait.js";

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
    fromText: "遠處夜空傳來一聲輕響，第一朵煙火在海灣上方綻開。星野笑著朝我伸出手，我自然地握住了她微涼的指尖。" };
  const assets = { confession: [base, variation] };
  assert.equal(getCGForNode(chapter, byText(chapter, "我也喜歡你。以後回家可以繼續一起走嗎？"), assets).variant.id, "base");
  assert.equal(getCGForNode(chapter, byText(chapter, variation.fromText), assets).variant.id, "hands");
  assert.deepEqual(artworkForMemory("confession", { confession: [base, { ...variation, src: "https://example.com/a.webp" }, null] }), [base]);
  assert.deepEqual(artworkForMemory("confession", { confession: [base, { ...variation, src: base.src }] }), [base]);
});

test("the beach CG gives way to the barefoot portrait before leaving the shore", async () => {
  const chapter = STORY.find((item) => item.id === "sea");
  const image = CG_ASSETS.sea[0];
  const start = byText(chapter, image.fromText), end = byText(chapter, image.throughText);
  assert.ok(start >= 0 && end >= start);
  assert.equal(chapter.nodes.slice(0, start).filter((node) => node.type === "scene").at(-1)?.location, "海灣沙灘");
  assert.equal(getCGForNode(chapter, start - 1), null);
  for (let index = start; index <= end; index += 1) assert.equal(getCGForNode(chapter, index)?.variant.id, "shore");
  assert.equal(chapter.nodes[end].text, "你暑假有什麼計畫？");
  assert.equal(chapter.nodes[end + 1].speaker, "主角");
  assert.equal(getCGForNode(chapter, end + 1), null);
  const nextHoshino = chapter.nodes.findIndex((node, index) => index > end && node.speaker === "星野");
  assert.ok(nextHoshino > end);
  assert.equal(getCGForNode(chapter, nextHoshino), null);
  assert.equal(portraitForNode(chapter, nextHoshino)?.outfit, "beach-barefoot");
  assert.equal(chapter.nodes.slice(0, nextHoshino).filter((node) => node.type === "scene").at(-1)?.location, "海灣沙灘");
  assert.equal(artworkForMemory("sea")[0]?.id, "shore");
  const data = await readFile(new URL("../src/" + image.src.slice(2), import.meta.url));
  assert.equal(data.toString("ascii", 0, 4), "RIFF");
  assert.equal(data.toString("ascii", 8, 12), "WEBP");
  assert.equal(createHash("sha256").update(data).digest("hex"), "5f5b07dc7fab22dd68169be73d71553ef3dd4c6a8150757c68a3b7333e193909");
});

test("the umbrella CG appears only during the rainy walk and in its unlocked memory", async () => {
  const chapter = STORY.find((item) => item.id === "rain");
  const image = artworkForMemory("rain")[0];
  const start = byText(chapter, image.fromText), end = byText(chapter, image.throughText);
  assert.equal(image.id, "umbrella");
  assert.ok(start >= 0 && end >= start);
  const scene = chapter.nodes.slice(0, start).filter((node) => node.type === "scene").at(-1);
  assert.equal(scene.location, "夕映坂");
  assert.equal(scene.time, "傍晚");
  assert.equal(scene.weather, "雨");
  assert.equal(getCGForNode(chapter, start - 1), null);
  for (let index = start; index <= end; index += 1) assert.equal(getCGForNode(chapter, index)?.variant.id, "umbrella");
  assert.equal(chapter.nodes[end + 1].type, "message");
  assert.equal(getCGForNode(chapter, end + 1), null);
  const data = await readFile(new URL("../src/" + image.src.slice(2), import.meta.url));
  assert.equal(data.toString("ascii", 0, 4), "RIFF");
  assert.equal(data.toString("ascii", 8, 12), "WEBP");
  assert.equal(createHash("sha256").update(data).digest("hex"), "efd2009257ec39d5970d538586ad1de94604aabf94a27dc16b3b1661f88f24a9");
});

test("the sunny birthday CG follows the memory book scene; the snowy variant is gallery only", async () => {
  const chapter = STORY.find((item) => item.id === "birthday");
  const variants = artworkForMemory("birthday");
  const sunny = variants.find((item) => item.id === "sunny-memory-book");
  const image = variants.find((item) => item.id === "memory-book");
  assert.ok(sunny);
  assert.equal(image.id, "memory-book");
  assert.equal(image.galleryOnly, true);
  const start = byText(chapter, sunny.fromText), end = byText(chapter, sunny.throughText);
  assert.ok(start >= 0 && end >= start);
  const scene = chapter.nodes.slice(0, start).filter((node) => node.type === "scene").at(-1);
  assert.equal(scene.location, "朝凪公園");
  assert.equal(scene.time, "午後");
  assert.equal(scene.weather, "晴");
  assert.equal(getCGForNode(chapter, start - 1), null);
  for (let index = start; index <= end; index += 1) assert.equal(getCGForNode(chapter, index)?.variant.id, "sunny-memory-book");
  assert.equal(getCGForNode(chapter, end + 1), null);
  const data = await readFile(new URL("../src/" + image.src.slice(2), import.meta.url));
  assert.equal(data.toString("ascii", 0, 4), "RIFF");
  assert.equal(data.toString("ascii", 8, 12), "WEBP");
  assert.equal(createHash("sha256").update(data).digest("hex"), "57c2b03d15a56ad0692c22f45e22bbd3831c1d1b227acc91ca60aea104cc0e11");
  const sunnyData = await readFile(new URL("../src/" + sunny.src.slice(2), import.meta.url));
  assert.equal(createHash("sha256").update(sunnyData).digest("hex"), "4c6e792aadef5746892e00b7d467f124392c8c48766128f85a7241a1b1a28f9e");
});

test("the corrected confession CG appears only through the sunset conversation", async () => {
  const chapter = STORY.find((item) => item.id === "confession");
  const image = artworkForMemory("confession")[0];
  assert.equal(image.id, "sunset-confession");
  const start = byText(chapter, image.fromText), end = byText(chapter, image.throughText);
  assert.ok(start >= 0 && end >= start);
  const scene = chapter.nodes.slice(0, start).filter((node) => node.type === "scene").at(-1);
  assert.equal(scene.location, "夕映坂");
  assert.equal(scene.time, "日落");
  assert.equal(scene.weather, "晴");
  assert.equal(getCGForNode(chapter, start - 1), null);
  for (let index = start; index <= end; index += 1) assert.equal(getCGForNode(chapter, index)?.variant.id, "sunset-confession");
  assert.match(chapter.nodes[end + 1].text, /煙火/);
  assert.equal(getCGForNode(chapter, end + 1), null);
  const data = await readFile(new URL("../src/" + image.src.slice(2), import.meta.url));
  assert.equal(createHash("sha256").update(data).digest("hex"), "9801af0a9ef63d616fb433b75c21a79415a410b0c5353d73c5f21bd3dd97b32b");
});
