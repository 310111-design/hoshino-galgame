import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { STORY } from "../src/story.js";
import { renderBackgroundArt, selectBackgroundArt } from "../src/background-art.js";

const sceneAt = (chapterId, location) => {
  const chapter = STORY.find((item) => item.id === chapterId);
  const scene = chapter.nodes.find((item) => item.type === "scene" && item.location === location);
  assert.ok(scene, `missing ${chapterId} / ${location}`);
  return [scene, chapter];
};

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

test("a new scene hides the previous backdrop until the requested image is ready", async () => {
  const stage = { dataset: { sceneArt: "yuuei-slope-summer" } };
  const image = deferred();
  let loads = 0;
  const loadImage = (src) => { loads++; assert.equal(src, "./assets/backgrounds/classroom-spring.webp"); return image.promise; };
  const first = renderBackgroundArt(stage, "classroom-spring", { loadImage });
  assert.equal(stage.dataset.sceneArt, "");
  assert.equal(stage.dataset.sceneLoading, "true");
  const repeated = renderBackgroundArt(stage, "classroom-spring", { loadImage });
  assert.equal(repeated, first);
  await Promise.resolve();
  assert.equal(loads, 1);
  image.resolve(true);
  assert.equal(await first, true);
  assert.equal(stage.dataset.sceneArt, "classroom-spring");
  assert.equal(stage.dataset.sceneLoading, undefined);
  assert.equal(await renderBackgroundArt(stage, "classroom-spring", { loadImage }), true);
  assert.equal(loads, 1);
});

test("a late background cannot replace a newer scene or an intentional fallback", async () => {
  const stage = { dataset: {} };
  const firstImage = deferred(), secondImage = deferred();
  const loadImage = (src) => src.includes("classroom") ? firstImage.promise : secondImage.promise;
  const first = renderBackgroundArt(stage, "classroom-spring", { loadImage });
  const second = renderBackgroundArt(stage, "sea-summer", { loadImage });
  firstImage.resolve(true);
  assert.equal(await first, false);
  assert.equal(stage.dataset.sceneArt, "");
  assert.equal(stage.dataset.sceneLoading, "true");
  secondImage.resolve(true);
  assert.equal(await second, true);
  assert.equal(stage.dataset.sceneArt, "sea-summer");
  const pending = deferred();
  const third = renderBackgroundArt(stage, "asanagi-park-spring", { loadImage: () => pending.promise });
  assert.equal(await renderBackgroundArt(stage, "", { loadImage }), false);
  pending.resolve(true);
  assert.equal(await third, false);
  assert.equal(stage.dataset.sceneArt, "");
  assert.equal(stage.dataset.sceneLoading, undefined);
});

test("a failed image releases the loading cover, uses the current fallback, and does not retry each line", async () => {
  const stage = { dataset: {} };
  let attempts = 0;
  const loadImage = () => { attempts++; return Promise.reject(new Error("not available")); };
  assert.equal(await renderBackgroundArt(stage, "school-gate-spring", { loadImage }), false);
  assert.equal(stage.dataset.sceneArt, "");
  assert.equal(stage.dataset.sceneLoading, undefined);
  assert.equal(await renderBackgroundArt(stage, "school-gate-spring", { loadImage }), false);
  assert.equal(attempts, 1);
  await renderBackgroundArt(stage, "", { loadImage });
  assert.equal(await renderBackgroundArt(stage, "school-gate-spring", { loadImage }), false);
  assert.equal(attempts, 2);
});

test("the browser preload waits for decode before showing a background", async () => {
  const decoded = deferred();
  let image;
  class FakeImage {
    constructor() { image = this; }
    set src(value) { this.url = value; }
    decode() { return decoded.promise; }
  }
  const stage = { dataset: {}, ownerDocument: { defaultView: { Image: FakeImage } } };
  const pending = renderBackgroundArt(stage, "school-hallway-spring");
  await Promise.resolve();
  assert.equal(image.url, "./assets/backgrounds/school-hallway-spring.webp");
  image.onload();
  await Promise.resolve();
  assert.equal(stage.dataset.sceneLoading, "true");
  assert.equal(stage.dataset.sceneArt, "");
  decoded.resolve();
  assert.equal(await pending, true);
  assert.equal(stage.dataset.sceneArt, "school-hallway-spring");
  assert.equal(stage.dataset.sceneLoading, undefined);
});

test("a stalled decode falls back to the loaded background", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const decoding = deferred();
  let image;
  class SlowDecodeImage {
    constructor() { image = this; }
    set src(value) { this.url = value; }
    decode() { return decoding.promise; }
  }
  const stage = { dataset: {}, ownerDocument: { defaultView: { Image: SlowDecodeImage } } };
  const pending = renderBackgroundArt(stage, "shiomi-cinema-lobby-overcast");
  await Promise.resolve();
  image.onload();
  assert.equal(stage.dataset.sceneLoading, "true");
  t.mock.timers.tick(1000);
  assert.equal(await pending, true);
  assert.equal(stage.dataset.sceneArt, "shiomi-cinema-lobby-overcast");
  assert.equal(stage.dataset.sceneLoading, undefined);
  decoding.resolve();
  await Promise.resolve();
  assert.equal(stage.dataset.sceneArt, "shiomi-cinema-lobby-overcast");
});

test("a decode error still falls back cleanly", async () => {
  let image;
  class InvalidImage {
    constructor() { image = this; }
    set src(value) { this.url = value; }
    decode() { return Promise.reject(new Error("decode failed")); }
  }
  const stage = { dataset: {}, ownerDocument: { defaultView: { Image: InvalidImage } } };
  const pending = renderBackgroundArt(stage, "wisteria-crossroads-spring-dusk");
  await Promise.resolve();
  image.onload();
  assert.equal(await pending, false);
  assert.equal(stage.dataset.sceneArt, "");
  assert.equal(stage.dataset.sceneLoading, undefined);
});

test("a browser image constructor failure falls back without leaving a loading cover", async () => {
  class BrokenImage { constructor() { throw new Error("unavailable"); } }
  const stage = { dataset: {}, ownerDocument: { defaultView: { Image: BrokenImage } } };
  assert.equal(await renderBackgroundArt(stage, "asanagi-park-winter"), false);
  assert.equal(stage.dataset.sceneArt, "");
  assert.equal(stage.dataset.sceneLoading, undefined);
});

test("a stalled browser request times out, falls back, and can retry after leaving the scene", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const images = [];
  class StalledImage {
    constructor() { images.push(this); }
    set src(value) { this.url = value; }
    decode() { return Promise.resolve(); }
  }
  const stage = { dataset: {}, ownerDocument: { defaultView: { Image: StalledImage } } };
  const pending = renderBackgroundArt(stage, "shiomi-station-autumn-morning");
  await Promise.resolve();
  const lateOnload = images[0].onload;
  assert.equal(stage.dataset.sceneLoading, "true");
  t.mock.timers.tick(8000);
  assert.equal(await pending, false);
  assert.equal(stage.dataset.sceneArt, "");
  assert.equal(stage.dataset.sceneLoading, undefined);
  assert.equal(await renderBackgroundArt(stage, "shiomi-station-autumn-morning"), false);
  assert.equal(images.length, 1);
  await renderBackgroundArt(stage, "");
  const retry = renderBackgroundArt(stage, "shiomi-station-autumn-morning");
  await Promise.resolve();
  assert.equal(images.length, 2);
  images[1].onload();
  assert.equal(await retry, true);
  await lateOnload();
  assert.equal(stage.dataset.sceneArt, "shiomi-station-autumn-morning");
});

test("a timed-out decode cannot clear the cover or replace a newer scene", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const decoding = deferred(), images = [];
  class SlowDecodeImage {
    constructor() { this.index = images.length; images.push(this); }
    set src(value) { this.url = value; }
    decode() { return this.index === 0 ? decoding.promise : Promise.resolve(); }
  }
  const stage = { dataset: {}, ownerDocument: { defaultView: { Image: SlowDecodeImage } } };
  const oldScene = renderBackgroundArt(stage, "yuuei-slope-snow-night");
  await Promise.resolve();
  images[0].onload();
  t.mock.timers.tick(4000);
  const newScene = renderBackgroundArt(stage, "shiomi-station-snow-night");
  await Promise.resolve();
  t.mock.timers.tick(4000);
  assert.equal(await oldScene, false);
  assert.equal(stage.dataset.sceneArt, "");
  assert.equal(stage.dataset.sceneLoading, "true");
  images[1].onload();
  assert.equal(await newScene, true);
  decoding.resolve();
  await Promise.resolve();
  assert.equal(stage.dataset.sceneArt, "shiomi-station-snow-night");
  assert.equal(stage.dataset.sceneLoading, undefined);
});

test("background illustrations follow the real story's place, season and weather", () => {
  assert.equal(selectBackgroundArt(...sceneAt("classroom", "汐見丘高校・二年 B 班")), "classroom-spring");
  assert.equal(selectBackgroundArt(...sceneAt("line", "校門外")), "school-gate-spring");
  assert.equal(selectBackgroundArt(...sceneAt("prologue", "夕映坂")), "yuuei-slope-summer");
  assert.equal(selectBackgroundArt(...sceneAt("anniversary", "夕映坂")), "yuuei-slope-spring");
  const [springRoad, springChapter] = sceneAt("anniversary", "夕映坂");
  assert.equal(selectBackgroundArt({ ...springRoad, weather: "雨" }, springChapter), "");
  assert.equal(selectBackgroundArt({ ...springRoad, time: "夜" }, springChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("habit", "朝凪公園・長椅")), "asanagi-park-spring");
  assert.equal(selectBackgroundArt(...sceneAt("birthday", "朝凪公園")), "asanagi-park-birthday-winter-afternoon");
  assert.equal(selectBackgroundArt(...sceneAt("sea", "海灣沙灘")), "sea-summer");
  assert.equal(selectBackgroundArt(...sceneAt("first-date", "暮雨咖啡")), "murame-cafe-sunset");
  assert.equal(selectBackgroundArt(...sceneAt("first-date", "汐見中央站・約定地點")), "shiomi-station-autumn-morning");
  const [autumnStation, stationChapter] = sceneAt("first-date", "汐見中央站・約定地點");
  assert.equal(selectBackgroundArt({ ...autumnStation, weather: "雪" }, stationChapter), "");
  assert.equal(selectBackgroundArt({ ...autumnStation, time: "夜" }, stationChapter), "");
  assert.equal(selectBackgroundArt({ ...autumnStation, location: "銀波商店街・約定地點" }, stationChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("christmas", "汐見中央站前")), "shiomi-station-snow-night");
  const [nightStation, nightStationChapter] = sceneAt("christmas", "汐見中央站前");
  assert.equal(selectBackgroundArt({ ...nightStation, weather: "晴" }, nightStationChapter), "");
  assert.equal(selectBackgroundArt({ ...nightStation, time: "上午" }, nightStationChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("christmas", "夕映坂")), "yuuei-slope-snow-night");
  const [snowRoad, snowRoadChapter] = sceneAt("christmas", "夕映坂");
  assert.equal(selectBackgroundArt({ ...snowRoad, weather: "晴" }, snowRoadChapter), "");
  assert.equal(selectBackgroundArt({ ...snowRoad, time: "黃昏" }, snowRoadChapter), "");
  assert.equal(selectBackgroundArt({ ...snowRoad, location: "其他路口" }, snowRoadChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("movie-date", "汐見中央站・電影院")), "shiomi-cinema-lobby-overcast");
  assert.equal(selectBackgroundArt(...sceneAt("first-date", "汐見中央站・電影院")), "shiomi-cinema-screening");
  const [screening, screeningChapter] = sceneAt("first-date", "汐見中央站・電影院");
  assert.equal(selectBackgroundArt({ ...screening, weather: "陰" }, screeningChapter), "");
  assert.equal(selectBackgroundArt({ ...screening, time: "夜" }, screeningChapter), "");
  assert.equal(selectBackgroundArt({ ...screening, location: "汐見中央站前" }, screeningChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("movie-date", "暮雨咖啡・靠窗座位")), "murame-cafe-overcast");
  assert.equal(selectBackgroundArt(...sceneAt("ordinary", "暮雨咖啡")), "murame-cafe-overcast");
  const [cloudyCafe, cloudyChapter] = sceneAt("movie-date", "暮雨咖啡・靠窗座位");
  assert.equal(selectBackgroundArt({ ...cloudyCafe, weather: "雪" }, cloudyChapter), "");
  assert.equal(selectBackgroundArt({ ...cloudyCafe, time: "夜" }, cloudyChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("christmas", "暮雨咖啡")), "murame-cafe-snow-night");
  const [snowCafe, snowChapter] = sceneAt("christmas", "暮雨咖啡");
  assert.equal(selectBackgroundArt({ ...snowCafe, weather: "陰" }, snowChapter), "");
  assert.equal(selectBackgroundArt({ ...snowCafe, time: "傍晚" }, snowChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("rain", "夕映坂")), "yuuei-slope-rain");
  assert.equal(selectBackgroundArt(...sceneAt("sea", "汐見海濱步道")), "shiomi-seaside-walk-summer-afternoon");
  assert.equal(selectBackgroundArt(...sceneAt("sea", "海濱步道")), "shiomi-seaside-walk-summer-sunset");
  assert.equal(selectBackgroundArt(...sceneAt("confession", "汐見海濱・夏日祭典")), "shiomi-summer-festival-sunset");
  const [festivalSea, festivalSeaChapter] = sceneAt("confession", "汐見海濱・夏日祭典");
  assert.equal(selectBackgroundArt({ ...festivalSea, weather: "雨" }, festivalSeaChapter), "");
  assert.equal(selectBackgroundArt({ ...festivalSea, time: "夜" }, festivalSeaChapter), "");
  assert.equal(selectBackgroundArt({ ...festivalSea, location: "汐見海濱・煙火" }, festivalSeaChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("confession", "汐見海濱・煙火")), "shiomi-summer-festival-fireworks");
  const [festivalFireworks, fireworksChapter] = sceneAt("confession", "汐見海濱・煙火");
  assert.equal(selectBackgroundArt({ ...festivalFireworks, weather: "雨" }, fireworksChapter), "");
  assert.equal(selectBackgroundArt({ ...festivalFireworks, time: "傍晚" }, fireworksChapter), "");
  assert.equal(selectBackgroundArt({ ...festivalFireworks, location: "海濱步道" }, fireworksChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("festival", "汐見丘高校・文化祭")), "classroom-festival-autumn");
  const [festivalClassroom, festivalChapter] = sceneAt("festival", "汐見丘高校・文化祭");
  assert.equal(selectBackgroundArt({ ...festivalClassroom, weather: "雨" }, festivalChapter), "");
  assert.equal(selectBackgroundArt({ ...festivalClassroom, time: "夜" }, festivalChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("festival", "校園中庭")), "school-courtyard-festival-autumn");
  const [festivalCourtyard, courtyardChapter] = sceneAt("festival", "校園中庭");
  assert.equal(selectBackgroundArt({ ...festivalCourtyard, weather: "雨" }, courtyardChapter), "");
  assert.equal(selectBackgroundArt({ ...festivalCourtyard, time: "夜" }, courtyardChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("ordinary", "二年 B 班教室")), "classroom-winter-overcast");
  const [winterClassroom, winterChapter] = sceneAt("ordinary", "二年 B 班教室");
  assert.equal(selectBackgroundArt({ ...winterClassroom, weather: "晴" }, winterChapter), "");
  assert.equal(selectBackgroundArt({ ...winterClassroom, time: "夜" }, winterChapter), "");
  assert.equal(selectBackgroundArt(...sceneAt("club-open-day", "汐見丘高校・二年 B 班")), "classroom-summer");
  assert.equal(selectBackgroundArt(...sceneAt("club-open-day", "朝凪公園")), "asanagi-park-summer-dusk");
  assert.equal(selectBackgroundArt(...sceneAt("tanabata", "汐見丘高校・二年 B 班")), "classroom-summer");
  assert.equal(selectBackgroundArt(...sceneAt("tanabata", "朝凪公園")), "asanagi-park-summer-dusk");
  assert.equal(selectBackgroundArt(...sceneAt("newly-dating", "朝凪公園")), "asanagi-park-summer");
  assert.equal(selectBackgroundArt(...sceneAt("cultural-helper", "夕映坂")), "yuuei-slope-autumn");
  assert.equal(selectBackgroundArt(...sceneAt("quiet-after-school", "朝凪公園")), "asanagi-park-autumn");
});

test("scene backgrounds are local WebP images of the expected output size", async () => {
  const ids = new Set(STORY.flatMap((chapter) => chapter.nodes
    .filter((node) => node.type === "scene")
    .map((node) => selectBackgroundArt(node, chapter))
    .filter(Boolean)));
  assert.equal(ids.size, 35);
  // The hallway image remains available for a future matching scene.
  ids.add("school-hallway-spring");
  const css = await readFile(new URL("../src/background-art.css", import.meta.url), "utf8");
  for (const id of ids) {
    assert.ok(css.includes(`${id}.webp`), `CSS missing ${id}`);
    const image = await readFile(new URL(`../src/assets/backgrounds/${id}.webp`, import.meta.url));
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    const encoding = image.toString("ascii", 12, 16);
    let width, height;
    if (encoding === "VP8 ") {
      assert.deepEqual([...image.subarray(23, 26)], [0x9d, 0x01, 0x2a]);
      width = image.readUInt16LE(26) & 0x3fff;
      height = image.readUInt16LE(28) & 0x3fff;
    } else if (encoding === "VP8X") {
      width = image.readUIntLE(24, 3) + 1;
      height = image.readUIntLE(27, 3) + 1;
    } else {
      assert.fail(`${id} has unsupported WebP encoding ${encoding}`);
    }
    const nativeDimensions = [
      "asanagi-park-march-afternoon", "yuuei-slope-march-afternoon", "birthday-shopping-street-noon",
      "classroom-summer", "asanagi-park-summer", "asanagi-park-summer-dusk", "asanagi-park-autumn", "yuuei-slope-autumn"
    ].includes(id);
    assert.equal(width, nativeDimensions ? 1344 : 1600);
    assert.equal(height, nativeDimensions ? 756 : 900);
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
