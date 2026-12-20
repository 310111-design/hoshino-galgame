import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { STORY } from "../src/story.js";
import { selectBackgroundArt } from "../src/background-art.js";

const sceneAt = (chapterId, location) => {
  const chapter = STORY.find((item) => item.id === chapterId);
  const scene = chapter.nodes.find((item) => item.type === "scene" && item.location === location);
  assert.ok(scene, `missing ${chapterId} / ${location}`);
  return [scene, chapter];
};

test("background illustrations follow the real story's place, season and weather", () => {
  assert.equal(selectBackgroundArt(...sceneAt("classroom", "汐見丘高校・二年 B 班")), "classroom-spring");
  assert.equal(selectBackgroundArt(...sceneAt("line", "校門外")), "school-gate-spring");
  assert.equal(selectBackgroundArt(...sceneAt("prologue", "夕映坂")), "yuuei-slope-summer");
  assert.equal(selectBackgroundArt(...sceneAt("habit", "朝凪公園・長椅")), "asanagi-park-spring");
  assert.equal(selectBackgroundArt(...sceneAt("birthday", "朝凪公園")), "asanagi-park-winter");
  assert.equal(selectBackgroundArt(...sceneAt("sea", "海灣沙灘")), "sea-summer");
  assert.equal(selectBackgroundArt(...sceneAt("rain", "夕映坂")), "");
  assert.equal(selectBackgroundArt(...sceneAt("sea", "汐見海濱步道")), "");
  assert.equal(selectBackgroundArt(...sceneAt("sea", "海濱步道")), "");
  assert.equal(selectBackgroundArt(...sceneAt("festival", "汐見丘高校・文化祭")), "");
  assert.equal(selectBackgroundArt(...sceneAt("festival", "校園中庭")), "");
  assert.equal(selectBackgroundArt(...sceneAt("ordinary", "二年 B 班教室")), "");
});

test("scene backgrounds are local WebP images of the expected output size", async () => {
  const ids = new Set(STORY.flatMap((chapter) => chapter.nodes
    .filter((node) => node.type === "scene")
    .map((node) => selectBackgroundArt(node, chapter))
    .filter(Boolean)));
  assert.equal(ids.size, 6);
  // A hallway image is also available for a future matching scene, but none
  // exists in the current story, so it must not be selected arbitrarily.
  ids.add("school-hallway-spring");
  const css = await readFile(new URL("../src/background-art.css", import.meta.url), "utf8");
  for (const id of ids) {
    assert.ok(css.includes(`${id}.webp`), `CSS missing ${id}`);
    const image = await readFile(new URL(`../src/assets/backgrounds/${id}.webp`, import.meta.url));
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    assert.equal(image.toString("ascii", 12, 16), "VP8 ");
    assert.deepEqual([...image.subarray(23, 26)], [0x9d, 0x01, 0x2a]);
    assert.equal(image.readUInt16LE(26) & 0x3fff, 1600);
    assert.equal(image.readUInt16LE(28) & 0x3fff, 900);
    assert.ok(image.length < 500_000, `${id} should remain reasonably small for phones`);
  }
});

test("optional local candidates retain their recorded format, dimensions and content", {
  skip: !process.env.BACKGROUND_STAGING_DIR
}, async () => {
  const hashes = {
    "classroom-spring": "7241df132b2e9b63524f5a8f36408681aa29e7dfb7ca84b650df5f1bd26510d2",
    "school-gate-spring": "d7c1e19ce256c6e7ab005738f859c4c7c9fd8c809ff6d50bc7eb6a7a502dd4d0",
    "yuuei-slope-summer": "a11b66aa61f4bdbe3f1953fa29f9a6a83d130d0622d24427cb396d36ff4acc24",
    "asanagi-park-spring": "591c1261351f140dc08ec6cfd8182a529c55fe69c8e040a3ce58349f80bd7a5f",
    "asanagi-park-winter": "ca550837055e87e48e99cc2e370acc7f3747473563be6a78ea53fa71ee4b3103"
  };
  for (const [id, hash] of Object.entries(hashes)) {
    const image = await readFile(path.join(process.env.BACKGROUND_STAGING_DIR, `${id}.webp`));
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    assert.equal(image.toString("ascii", 12, 16), "VP8X");
    assert.equal(image.readUIntLE(24, 3) + 1, 1344);
    assert.equal(image.readUIntLE(27, 3) + 1, 756);
    assert.equal(createHash("sha256").update(image).digest("hex"), hash);
  }
});
