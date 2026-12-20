import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createSceneParticles, sceneParticleKind } from "../src/scene-particles.js";

function fixture(loadPixi) {
  const classes = new Set();
  const effect = { dataset: {}, classList: { contains: (name) => classes.has(name) }, children: [], append(node) { this.children.push(node); } };
  const stage = { dataset: {}, getBoundingClientRect: () => ({ width: 800, height: 400 }) };
  const screen = { hidden: true };
  const motion = { matches: false, addEventListener() {}, removeEventListener() {} };
  const document = { visibilityState: "visible", addEventListener() {}, removeEventListener() {} };
  const window = {
    devicePixelRatio: 1,
    matchMedia: () => motion,
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    addEventListener() {}, removeEventListener() {}
  };
  const controller = createSceneParticles({ stage, effect, screen, document, window, loadPixi });
  return { classes, effect, stage, screen, motion, document, controller };
}

function fakePixi() {
  const apps = [];
  class Graphics {
    circle() { return this; } ellipse() { return this; } roundRect() { return this; } fill() { return this; }
    destroy() { this.destroyed = true; }
  }
  class Application {
    constructor() {
      apps.push(this);
      this.canvas = { setAttribute() {} };
      this.stage = { children: [], addChild(child) { this.children.push(child); }, removeChildren() { return this.children.splice(0); } };
      this.renderer = { resize() {} };
      this.ticker = { running: false, add(callback) { this.callback = callback; }, start() { this.running = true; }, stop() { this.running = false; } };
    }
    async init() {}
    destroy() { this.destroyed = true; }
  }
  return { Application, Graphics, apps };
}

test("Pixi scene effects switch, stop offscreen, and respect reduced motion", async () => {
  const pixi = fakePixi();
  let loads = 0;
  const f = fixture(async () => { loads += 1; return pixi; });
  f.classes.add("is-petals");
  f.screen.hidden = false;
  await f.controller.sync();
  assert.equal(loads, 1);
  assert.equal(f.effect.dataset.pixiActive, "true");
  assert.equal(pixi.apps[0].ticker.running, true);
  assert.ok(pixi.apps[0].stage.children.length > 0);
  const oldShapes = [...pixi.apps[0].stage.children];
  f.classes.delete("is-petals");
  f.classes.add("is-rain");
  await f.controller.sync();
  assert.ok(oldShapes.every((shape) => shape.destroyed));
  assert.equal(loads, 1);
  f.document.visibilityState = "hidden";
  await f.controller.sync();
  assert.equal(pixi.apps[0].ticker.running, false);
  assert.equal(f.effect.dataset.pixiActive, undefined);
  f.document.visibilityState = "visible";
  f.motion.matches = true;
  await f.controller.sync();
  assert.equal(pixi.apps[0].ticker.running, false);
  f.motion.matches = false;
  f.screen.hidden = true;
  await f.controller.sync();
  assert.equal(pixi.apps[0].ticker.running, false);
  f.controller.destroy();
  assert.equal(pixi.apps[0].destroyed, true);
});

test("a late initialization follows the current scene, not the old one", async () => {
  const pixi = fakePixi();
  let finishLoading;
  const f = fixture(() => new Promise((resolve) => { finishLoading = () => resolve(pixi); }));
  f.classes.add("is-snow");
  f.screen.hidden = false;
  const pending = f.controller.sync();
  f.screen.hidden = true;
  await f.controller.sync();
  finishLoading();
  await pending;
  assert.equal(f.effect.dataset.pixiActive, undefined);
  assert.equal(pixi.apps[0].ticker.running, false);
  f.controller.destroy();
});

test("unavailable Pixi keeps the CSS fallback and winter artwork has no petals", async () => {
  let loads = 0;
  const f = fixture(async () => { loads += 1; throw new Error("WebGL unavailable"); });
  f.screen.hidden = false;
  f.classes.add("is-petals");
  f.stage.dataset.sceneArt = "asanagi-park-winter";
  assert.equal(sceneParticleKind(f.effect, f.stage), "");
  await f.controller.sync();
  assert.equal(loads, 0);
  f.stage.dataset.sceneArt = "";
  await f.controller.sync();
  await f.controller.sync();
  assert.equal(loads, 1);
  assert.equal(f.effect.dataset.pixiActive, undefined);
  f.controller.destroy();
});

test("the stopped canvas is hidden so it cannot overlap the CSS fallback", async () => {
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.scene-particle-canvas\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.scene-effect\[data-pixi-active="true"\]\s+\.scene-particle-canvas\s*\{[^}]*display:\s*block/s);
});

test("winter classroom artwork keeps snow outside instead of over the interior", async () => {
  const f = fixture(async () => { throw new Error("should not load Pixi"); });
  f.classes.add("is-snow");
  f.stage.dataset.sceneArt = "classroom-winter-overcast";
  assert.equal(sceneParticleKind(f.effect, f.stage), "");
  const css = await readFile(new URL("../src/background-art.css", import.meta.url), "utf8");
  assert.match(css, /classroom-winter-overcast[^}]*\.scene-effect\.is-snow\s*\{[^}]*display:\s*none/s);
  f.controller.destroy();
});
