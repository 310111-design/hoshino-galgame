import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { STORY } from "../src/story.js";

// Exercise the real scene and render functions with the smallest DOM surface
// they need, using actual story nodes rather than a copy of the visibility rule.
async function makeRenderer(chapter) {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const extract = (start, end) => {
    const from = source.indexOf(`function ${start}(`);
    const to = source.indexOf(`function ${end}(`, from + 1);
    assert.ok(from >= 0 && to > from, `cannot locate ${start}`);
    return source.slice(from, to);
  };
  const elements = new Map();
  const $ = (id) => {
    if (!elements.has(id)) elements.set(id, {
      hidden: false, childElementCount: 0, dataset: {}, className: "", textContent: "",
      classList: { add() {}, remove() {} }, append() {}, replaceChildren() {}
    });
    return elements.get(id);
  };
  const noop = () => {};
  const context = vm.createContext({
    STORY: [chapter], activeRun: { chapterIndex: 0, nodeIndex: -1 }, replayMode: false,
    settings: { voiceEnabled: false, voice: 0 },
    document: { body: { dataset: {} } }, $, normalizeRun: noop, renderPortrait: noop,
    renderStoryCG: noop, renderBackgroundArt: noop, selectBackgroundArt: () => "", el: () => ({ append() {} }),
    showHome: noop, finishChapter: noop, showChoice: noop, showMessage: noop, showLine: noop,
    applyMusicVolume: noop, stopLineVoice: noop
  });
  vm.runInContext(
    extract("currentBackground", "playTone") + extract("setScene", "normalizeRun") +
    extract("renderChapterTitle", "renderGame") + extract("renderGame", "recordNode"), context
  );
  return { context, elements, render: (index) => {
    context.activeRun.nodeIndex = index;
    context.renderGame();
    return $("portrait-wrap").hidden;
  } };
}

test("電影放映中隱藏立繪，影院入口及咖啡店對話顯示立繪", async () => {
  for (const [id, hiddenAtCinema] of [["first-date", true], ["movie-date", false]]) {
    const chapter = STORY.find((item) => item.id === id);
    const movie = chapter.nodes.findIndex((node) => node.type === "scene" && node.background === "movie");
    const movieLine = chapter.nodes.findIndex((node, index) => index > movie && node.type === "line" && node.speaker === "星野");
    const cafe = chapter.nodes.findIndex((node, index) => index > movie && node.type === "scene" && node.background === "cafe");
    const cafeLine = chapter.nodes.findIndex((node, index) => index > cafe && node.type === "line" && node.speaker === "星野");
    assert.ok(movie >= 0 && movieLine > movie && cafe > movieLine && cafeLine > cafe);
    const renderer = await makeRenderer(chapter);
    assert.equal(renderer.render(movieLine), hiddenAtCinema, `${id}: cinema`);
    assert.equal(renderer.render(cafeLine), false, `${id}: cafe`);
  }
});

test("以影院入口開場的章節標題顯示立繪", async () => {
  const movieChapter = STORY.find((chapter) => chapter.id === "movie-date");
  const classroomChapter = STORY.find((chapter) => chapter.id === "classroom");
  assert.equal((await makeRenderer(movieChapter)).render(-1), false);
  assert.equal((await makeRenderer(classroomChapter)).render(-1), false);
});

test("影院入口的主角及咖啡店旁白仍不顯示星野立繪", async () => {
  const chapter = STORY.find((item) => item.id === "movie-date");
  const renderer = await makeRenderer(chapter);
  const protagonist = chapter.nodes.findIndex((node) => node.type === "line" && node.speaker === "主角");
  const narration = chapter.nodes.findIndex((node) => node.type === "line" && node.speaker === "旁白");
  const cafe = chapter.nodes.findIndex((node) => node.type === "scene" && node.background === "cafe");
  assert.ok(protagonist > 0 && protagonist < cafe && narration > cafe);
  assert.equal(renderer.render(protagonist), true);
  assert.equal(renderer.render(narration), true);
});
