import test from "node:test";
import assert from "node:assert/strict";
import { manageGalleryDialog, mountGallery, renderStoryCG } from "../src/gallery.js";
import { MEMORIES, STORY } from "../src/story.js";

// A small DOM stand-in lets these tests exercise the gallery's actual event
// handlers and missing-image fallback without loading a browser or art files.
class Element {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.dataset = {};
    this.attributes = {};
    this.listeners = {};
    this.text = "";
    this.className = "";
    this.isConnected = true;
  }
  set textContent(value) { this.text = value; this.children = []; }
  get textContent() { return this.text + this.children.map((child) => child.textContent).join(""); }
  get parentElement() { return this.parent || null; }
  append(...children) { for (const child of children) { child.parent = this; this.children.push(child); } }
  replaceChildren(...children) { this.children.forEach((child) => { child.parent = null; }); this.children = []; this.append(...children); }
  replaceWith(other) {
    if (!this.parent) return;
    const index = this.parent.children.indexOf(this);
    other.parent = this.parent;
    this.parent.children[index] = other;
    this.parent = null;
  }
  remove() { if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1); this.parent = null; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
  dispatch(type, extra = {}) {
    const event = { target: this, preventDefault() {}, stopPropagation() {}, ...extra };
    for (const callback of this.listeners[type] || []) callback(event);
  }
  click() { if (!this.disabled) this.dispatch("click"); }
  focus() { document.activeElement = this; }
  closest(selector) {
    for (let current = this; current; current = current.parent) {
      if (selector.startsWith(".") && current.className.split(" ").includes(selector.slice(1))) return current;
      if (selector === "[hidden]" && current.hidden) return current;
    }
    return null;
  }
  querySelector(selector) {
    return find(this, (el) => {
      if (selector.startsWith(".")) return el.className.split(" ").includes(selector.slice(1));
      const data = selector.match(/^\[data-(season|memory-id)="([^"]+)"\]$/);
      if (data) return el.dataset[data[1] === "memory-id" ? "memoryId" : data[1]] === data[2];
      if (selector === '[aria-pressed="true"]') return el.attributes["aria-pressed"] === "true";
      return false;
    });
  }
  querySelectorAll(selector) {
    const found = [];
    walk(this, (el) => { if (selector === "button:not(:disabled)" && el.tagName === "BUTTON" && !el.disabled) found.push(el); });
    return found;
  }
}

function walk(root, visit) { for (const child of root.children) { visit(child); walk(child, visit); } }
function find(root, predicate) { let result; walk(root, (child) => { if (!result && predicate(child)) result = child; }); return result; }
function byClass(root, name) { return find(root, (el) => el.className.split(" ").includes(name)); }
function byText(root, text) { return find(root, (el) => el.tagName === "BUTTON" && el.textContent === text); }
function setup() { globalThis.document = { createElement: (tag) => new Element(tag), activeElement: null }; return new Element("div"); }

test("unlocked memories remain readable without artwork and can be filtered", () => {
  const container = setup();
  mountGallery(container, { memories: MEMORIES, story: STORY, unlockedIds: ["road"], assets: {} });
  assert.match(container.textContent, /已收錄 1 \/ 15 段回憶/);
  assert.match(container.textContent, /尚未收錄插畫/);
  byText(container, "春").click();
  assert.match(container.textContent, /這個季節還沒有解鎖的回憶/);
  byText(container, "夏").click();
  byClass(container, "gallery-card").click();
  assert.match(container.textContent, /這段回憶的插畫尚未收錄/);
  assert.match(byClass(container, "gallery-detail-art").className, /\bis-empty\b/);
  assert.match(container.textContent, /不過，明天也會一起走吧？/);
  assert.equal(byText(container, "全幅觀看"), undefined);
  byText(container, "← 返回回憶").click();
  assert.equal(document.activeElement.dataset.memoryId, "road");
});

test("a failed image shows a fallback and disables fullscreen for that variant", () => {
  const container = setup();
  const assets = { road: [
    { id: "missing", label: "原畫", src: "./assets/cg/missing.webp", alt: "回家的路" },
    { id: "other", label: "差分", src: "./assets/cg/other.webp", alt: "另一個場景" }
  ] };
  mountGallery(container, { memories: MEMORIES, story: STORY, unlockedIds: ["road"], assets });
  byClass(container, "gallery-thumb").dispatch("error");
  assert.match(container.textContent, /插畫暫時無法顯示/);
  byClass(container, "gallery-card").click();
  const oldImage = byClass(container, "gallery-detail-image");
  byText(container, "差分").click();
  oldImage.dispatch("error");
  assert.doesNotMatch(byClass(container, "gallery-detail-art").className, /\bis-empty\b/);
  byText(container, "原畫").click();
  byClass(container, "gallery-detail-image").dispatch("error");
  assert.match(container.textContent, /插畫暫時無法顯示/);
  assert.match(byClass(container, "gallery-detail-art").className, /\bis-empty\b/);
  assert.equal(byText(container, "全幅觀看").disabled, true);
  byText(container, "差分").click();
  assert.doesNotMatch(byClass(container, "gallery-detail-art").className, /\bis-empty\b/);
  assert.equal(byText(container, "全幅觀看").disabled, undefined);
  byText(container, "全幅觀看").focus();
  byText(container, "全幅觀看").click();
  assert.ok(byClass(container, "gallery-fullscreen"));
  // The detail image may fail after the fullscreen view opens.
  byClass(container, "gallery-detail-image").dispatch("error");
  byText(container, "關閉全幅").click();
  assert.equal(byClass(container, "gallery-fullscreen"), undefined);
  assert.equal(document.activeElement.textContent, "差分");
});

test("gallery dialog enters, traps and restores keyboard focus", () => {
  const container = setup();
  const backdrop = new Element("div"), panel = new Element("section"), closeButton = new Element("button");
  closeButton.className = "modal-close";
  panel.append(closeButton, container);
  backdrop.append(panel);
  const launcher = new Element("button");
  let closed = false;
  launcher.focus();
  mountGallery(container, { memories: MEMORIES, story: STORY, unlockedIds: ["road"], assets: {} });
  manageGalleryDialog(panel, { backdrop, previousFocus: launcher, close: () => { closed = true; }, fallbackFocus: () => {} });
  assert.equal(document.activeElement.textContent, "全部");
  const last = byClass(container, "gallery-card");
  last.focus();
  let prevented = false;
  panel.dispatch("keydown", { target: last, key: "Tab", preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(document.activeElement, closeButton);
  panel.dispatch("keydown", { target: closeButton, key: "Escape" });
  assert.equal(closed, true);
  assert.equal(document.activeElement, launcher);
});

test("fullscreen returns to the back button if its only image fails", () => {
  const container = setup();
  const assets = { road: [{ id: "base", label: "原畫", src: "./assets/cg/missing.webp", alt: "回家的路" }] };
  mountGallery(container, { memories: MEMORIES, story: STORY, unlockedIds: ["road"], assets });
  byClass(container, "gallery-card").click();
  byText(container, "全幅觀看").focus();
  byText(container, "全幅觀看").click();
  byClass(container, "gallery-detail-image").dispatch("error");
  byText(container, "關閉全幅").click();
  assert.equal(document.activeElement.textContent, "← 返回回憶");
});

test("a missing story image falls back to the scene without repeated requests", () => {
  const stage = setup();
  const chapter = STORY.find((item) => item.id === "prologue");
  const assets = { road: [{ id: "base", label: "原畫", src: "./assets/cg/missing.webp", alt: "回家的路" }] };
  renderStoryCG(stage, chapter, 1, assets);
  const image = byClass(stage, "story-cg");
  const frame = byClass(stage, "story-cg-frame");
  assert.ok(frame, "an opaque frame covers the old scene while the CG loads");
  assert.equal(frame.attributes["aria-busy"], "true");
  assert.equal(image.hidden, true);
  image.dispatch("error");
  assert.equal(byClass(stage, "story-cg"), undefined);
  assert.equal(byClass(stage, "story-cg-frame"), undefined);
  renderStoryCG(stage, chapter, 2, assets);
  assert.equal(byClass(stage, "story-cg"), undefined);
  // A fresh stage, such as after a page reload, can retry the file.
  const newStage = new Element("div");
  renderStoryCG(newStage, chapter, 2, assets);
  assert.ok(byClass(newStage, "story-cg"));
  byClass(newStage, "story-cg").dispatch("load");
  assert.equal(byClass(newStage, "story-cg").hidden, false);
  assert.equal(byClass(newStage, "story-cg-frame").attributes["aria-busy"], undefined);
});

test("late CG loads or failures cannot expose or remove the next scene's frame", () => {
  const stage = setup();
  const chapter = STORY.find((item) => item.id === "prologue");
  const asset = (id) => ({ road: [{ id, label: "原畫", src: `./assets/cg/${id}.webp`, alt: id }] });
  renderStoryCG(stage, chapter, 1, asset("first"));
  const first = byClass(stage, "story-cg");
  renderStoryCG(stage, chapter, 1, asset("second"));
  const second = byClass(stage, "story-cg");
  const frame = byClass(stage, "story-cg-frame");
  assert.notEqual(first, second);
  first.dispatch("load");
  first.dispatch("error");
  assert.equal(byClass(stage, "story-cg-frame"), frame);
  assert.equal(second.hidden, true);
  assert.equal(frame.attributes["aria-busy"], "true");
  second.dispatch("load");
  assert.equal(second.hidden, false);
  renderStoryCG(stage, chapter, 0, asset("second"));
  assert.equal(byClass(stage, "story-cg-frame"), undefined);
  second.dispatch("error");
  assert.equal(byClass(stage, "story-cg-frame"), undefined);
});

test("a late error from a removed CG does not prevent a later retry", () => {
  const stage = setup();
  const chapter = STORY.find((item) => item.id === "prologue");
  const assets = { road: [{ id: "base", label: "原畫", src: "./assets/cg/base.webp", alt: "回家的路" }] };
  renderStoryCG(stage, chapter, 1, assets);
  const previous = byClass(stage, "story-cg");
  renderStoryCG(stage, chapter, 0, assets);
  assert.equal(byClass(stage, "story-cg-frame"), undefined);
  previous.dispatch("error");
  renderStoryCG(stage, chapter, 1, assets);
  const retry = byClass(stage, "story-cg");
  assert.ok(retry);
  assert.notEqual(retry, previous);
  assert.equal(retry.hidden, true);
  retry.dispatch("load");
  assert.equal(retry.hidden, false);
});

test("the supplied beach CG appears in the unlocked gallery and the matching story scene", () => {
  const container = setup();
  mountGallery(container, { memories: MEMORIES, story: STORY, unlockedIds: ["sea"] });
  assert.equal(byClass(container, "gallery-thumb").src, "./assets/cg/sea-shore.webp");
  byClass(container, "gallery-card").click();
  assert.equal(byClass(container, "gallery-detail-image").src, "./assets/cg/sea-shore.webp");
  const stage = new Element("div");
  const chapter = STORY.find((item) => item.id === "sea");
  const start = chapter.nodes.findIndex((node) => node.text?.startsWith("海浪一層一層退回去。"));
  renderStoryCG(stage, chapter, start);
  assert.equal(byClass(stage, "story-cg").src, "./assets/cg/sea-shore.webp");
  const walkway = chapter.nodes.findIndex((node) => node.type === "scene" && node.location === "海濱步道");
  renderStoryCG(stage, chapter, walkway);
  assert.equal(byClass(stage, "story-cg"), undefined);
});

test("both birthday images are available in the unlocked memory", () => {
  const container = setup();
  mountGallery(container, { memories: MEMORIES, story: STORY, unlockedIds: ["birthday"] });
  assert.equal(byClass(container, "gallery-thumb").src, "./assets/cg/birthday-sunny-memory-book.webp");
  byClass(container, "gallery-card").click();
  assert.equal(byClass(container, "gallery-detail-image").src, "./assets/cg/birthday-sunny-memory-book.webp");
  byText(container, "生日回憶冊・雪夜").click();
  assert.equal(byClass(container, "gallery-detail-image").src, "./assets/cg/birthday-memory-book.webp");
});

test("the corrected confession CG is available after its memory is unlocked", () => {
  const container = setup();
  mountGallery(container, { memories: MEMORIES, story: STORY, unlockedIds: ["confession"] });
  assert.equal(byClass(container, "gallery-thumb").src, "./assets/cg/confession-sunset.webp");
  byClass(container, "gallery-card").click();
  assert.equal(byClass(container, "gallery-detail-image").src, "./assets/cg/confession-sunset.webp");
});
