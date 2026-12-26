// Pixi is loaded only when a scene actually needs an effect. The existing CSS
// effects remain a fallback on devices where WebGL is unavailable.
export function sceneParticleKind(effect, stage) {
  if (["asanagi-park-winter", "asanagi-park-birthday-winter-afternoon"].includes(stage.dataset.sceneArt)) return "";
  if (stage.dataset.sceneArt === "classroom-winter-overcast" && effect.classList.contains("is-snow")) return "";
  return ["rain", "snow", "petals", "leaves", "sun-motes", "fireflies", "frost"]
    .find((kind) => effect.classList.contains(`is-${kind}`)) || "";
}

export function createSceneParticles({ stage, effect, screen, document, window, loadPixi = () => import("./vendor/pixi.min.mjs") }) {
  const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let app = null;
  let pending = null;
  let failed = false;
  let destroyed = false;
  let currentKind = "";
  let particles = [];
  let width = 0;
  let height = 0;
  let elapsed = 0;

  function desiredKind() {
    if (destroyed || screen.hidden || document.visibilityState === "hidden" || motion?.matches) return "";
    return sceneParticleKind(effect, stage);
  }

  function stop() {
    app?.ticker.stop();
    delete effect.dataset.pixiActive;
    delete stage.dataset.pixiActive;
  }

  function resize() {
    if (!app) return false;
    const bounds = stage.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(bounds.width));
    const nextHeight = Math.max(1, Math.round(bounds.height));
    if (nextWidth === width && nextHeight === height) return false;
    width = nextWidth;
    height = nextHeight;
    app.renderer.resize(width, height);
    return true;
  }

  function makeParticles(PIXI, kind) {
    for (const child of app.stage.removeChildren()) child.destroy();
    particles = [];
    const density = kind === "rain" ? 0.00011 : kind === "snow" ? 0.000075 :
      ["leaves", "frost"].includes(kind) ? 0.000055 : ["fireflies", "sun-motes"].includes(kind) ? 0.000035 : 0.000045;
    const count = Math.max(12, Math.min(kind === "rain" ? 100 : 65, Math.round(width * height * density)));
    for (let i = 0; i < count; i += 1) {
      const shape = new PIXI.Graphics();
      const size = 0.7 + Math.random() * 1.3;
      if (kind === "rain") {
        shape.roundRect(-0.7 * size, -10 * size, 1.4 * size, 20 * size, 1).fill(0xddefff);
        shape.rotation = 0.2;
        shape.alpha = 0.18 + Math.random() * 0.24;
      } else if (kind === "snow") {
        shape.circle(0, 0, 1.3 * size).fill(0xffffff);
        shape.alpha = 0.45 + Math.random() * 0.4;
      } else if (kind === "leaves") {
        const colors = [0xc46b45, 0xd7964d, 0xb84f49, 0xe0ad60];
        shape.ellipse(0, 0, 3.3 * size, 1.7 * size).fill(colors[i % colors.length]);
        shape.rotation = Math.random() * Math.PI;
        shape.alpha = 0.42 + Math.random() * 0.32;
      } else if (kind === "fireflies") {
        shape.circle(0, 0, 3.5 * size).fill(0xffd977);
        shape.circle(0, 0, 1.1 * size).fill(0xfff4bb);
        shape.alpha = 0.28 + Math.random() * 0.5;
      } else if (kind === "sun-motes") {
        shape.circle(0, 0, 1.1 * size).fill(0xffe8b3);
        shape.alpha = 0.22 + Math.random() * 0.24;
      } else if (kind === "frost") {
        shape.circle(0, 0, 1.25 * size).fill(0xd9efff);
        shape.alpha = 0.2 + Math.random() * 0.26;
      } else {
        shape.ellipse(0, 0, 3.2 * size, 1.7 * size).fill(0xffc7d5);
        shape.alpha = 0.45 + Math.random() * 0.35;
      }
      shape.x = Math.random() * width;
      shape.y = Math.random() * height;
      app.stage.addChild(shape);
      const speed = kind === "rain" ? 260 + Math.random() * 140 : kind === "snow" ? 18 + Math.random() * 24 :
        kind === "leaves" ? 20 + Math.random() * 24 : kind === "fireflies" ? 5 + Math.random() * 9 :
        kind === "sun-motes" ? 6 + Math.random() * 9 : kind === "frost" ? 8 + Math.random() * 12 : 22 + Math.random() * 20;
      particles.push({ shape, phase: Math.random() * Math.PI * 2, speed });
    }
    currentKind = kind;
  }

  function tick(ticker) {
    const seconds = Math.min(ticker.deltaMS, 50) / 1000;
    elapsed += seconds;
    for (const particle of particles) {
      const { shape, phase, speed } = particle;
      if (currentKind === "fireflies") {
        shape.x += Math.cos(elapsed * 0.7 + phase) * 10 * seconds;
        shape.y += Math.sin(elapsed * 0.55 + phase) * 5 * seconds;
        shape.alpha = 0.22 + (Math.sin(elapsed * 2.1 + phase) + 1) * 0.25;
      } else {
        shape.y += (currentKind === "sun-motes" ? -speed : speed) * seconds;
        shape.x += (currentKind === "rain" ? -speed * 0.2 : Math.sin(elapsed + phase) * (currentKind === "snow" ? 9 : 18)) * seconds;
        if (["petals", "leaves"].includes(currentKind)) shape.rotation += seconds * Math.sin(elapsed + phase);
        if (currentKind === "frost" || currentKind === "sun-motes") {
          shape.alpha = 0.18 + (Math.sin(elapsed + phase) + 1) * 0.12;
        }
      }
      if (shape.y > height + 24) { shape.y = currentKind === "sun-motes" ? height + 24 : -24; shape.x = Math.random() * width; }
      if (shape.y < -24) { shape.y = height + 24; shape.x = Math.random() * width; }
      if (shape.x < -24) shape.x = width + 24;
      if (shape.x > width + 24) shape.x = -24;
    }
  }

  let pixi = null;
  async function initialize() {
    let candidate;
    try {
      pixi = await loadPixi();
      if (destroyed) return;
      candidate = new pixi.Application();
      const bounds = stage.getBoundingClientRect();
      await candidate.init({ width: Math.max(1, Math.round(bounds.width)), height: Math.max(1, Math.round(bounds.height)), backgroundAlpha: 0, antialias: true, autoStart: false, preference: "webgl", resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true });
      if (destroyed) { candidate.destroy(true, { children: true }); return; }
      app = candidate;
      app.canvas.setAttribute("aria-hidden", "true");
      app.canvas.className = "scene-particle-canvas";
      effect.append(app.canvas);
      app.ticker.add(tick);
    } catch {
      failed = true;
      try { candidate?.destroy(true, { children: true }); } catch { /* CSS fallback */ }
    }
  }

  async function sync() {
    if (!desiredKind()) { stop(); return; }
    if (!app && !failed) {
      if (!pending) pending = initialize().finally(() => { pending = null; });
      await pending;
    }
    const kind = desiredKind();
    if (!kind || !app) { stop(); return; }
    const resized = resize();
    if (resized || kind !== currentKind) makeParticles(pixi, kind);
    effect.dataset.pixiActive = "true";
    stage.dataset.pixiActive = "true";
    app.ticker.start();
  }

  const mutationObserver = new window.MutationObserver(() => { void sync(); });
  mutationObserver.observe(effect, { attributes: true, attributeFilter: ["class"] });
  mutationObserver.observe(stage, { attributes: true, attributeFilter: ["data-scene-art"] });
  mutationObserver.observe(screen, { attributes: true, attributeFilter: ["hidden"] });
  const resizeObserver = window.ResizeObserver ? new window.ResizeObserver(() => { void sync(); }) : null;
  resizeObserver?.observe(stage);
  const update = () => { void sync(); };
  document.addEventListener("visibilitychange", update);
  window.addEventListener("resize", update);
  motion?.addEventListener?.("change", update);
  void sync();

  return {
    sync,
    destroy() {
      destroyed = true;
      stop();
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("resize", update);
      motion?.removeEventListener?.("change", update);
      app?.destroy(true, { children: true });
      app = null;
    }
  };
}
