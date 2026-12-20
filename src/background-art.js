// Select an illustration only when its place, season, weather and lighting fit.
// The story's existing background IDs and save format remain unchanged.
export function selectBackgroundArt(scene, chapter) {
  if (!scene || !chapter) return "";
  const location = scene.location || "";
  const season = chapter.season;
  const month = chapter.date?.slice(5, 7);

  if (scene.background === "cafe" && ["暮雨咖啡", "暮雨咖啡・靠窗座位"].includes(location) &&
      ["秋", "冬"].includes(season) && scene.time === "傍晚" && scene.weather === "陰") {
    return "murame-cafe-overcast";
  }
  if (scene.background === "cafe" && location === "暮雨咖啡" && season === "冬" &&
      scene.time === "夜" && scene.weather === "雪") {
    return "murame-cafe-snow-night";
  }
  // The other chapter's same cinema location shows a film screening, not the lobby.
  if (chapter.id === "movie-date" && scene.background === "movie" &&
      location === "汐見中央站・電影院" && scene.time === "午後" && scene.weather === "陰") {
    return "shiomi-cinema-lobby-overcast";
  }
  if (chapter.id === "ordinary" && scene.background === "winter" && location === "二年 B 班教室" &&
      season === "冬" && scene.time === "放學後" && scene.weather === "陰") {
    return "classroom-winter-overcast";
  }
  if (scene.weather !== "晴") return "";

  if (scene.background === "cafe" && location === "暮雨咖啡" &&
      season === "秋" && scene.time === "傍晚") {
    return "murame-cafe-sunset";
  }
  if (chapter.id === "festival" && scene.background === "classroom" &&
      location === "汐見丘高校・文化祭" && season === "秋" && scene.time === "上午") {
    return "classroom-festival-autumn";
  }
  if (chapter.id === "festival" && scene.background === "park" &&
      location === "校園中庭" && season === "秋" && scene.time === "午後") {
    return "school-courtyard-festival-autumn";
  }
  if (scene.background === "classroom" && season === "春" &&
      (location.includes("班") || location.includes("教室"))) {
    return "classroom-spring";
  }
  if (scene.background === "road" && season === "春" && month === "04" &&
      ["校門・夕映坂", "校門外"].includes(location)) {
    return "school-gate-spring";
  }
  if (scene.background === "road" && season === "春" && month === "04" &&
      location === "夕映坂" && ["黃昏", "日落"].includes(scene.time)) {
    return "yuuei-slope-spring";
  }
  if (scene.background === "road" && season === "夏" && location === "夕映坂" &&
      ["黃昏", "日落"].includes(scene.time)) {
    return "yuuei-slope-summer";
  }
  if (scene.background === "sea" && season === "夏" && location === "海灣沙灘" &&
      scene.time === "午後") {
    return "sea-summer";
  }
  if (scene.background === "park" && location.startsWith("朝凪公園")) {
    if (season === "春") return "asanagi-park-spring";
    if (season === "冬" && scene.time === "午後") return "asanagi-park-winter";
  }
  return "";
}

const BACKGROUNDS = new Set([
  "classroom-spring", "school-gate-spring", "yuuei-slope-summer", "sea-summer",
  "school-hallway-spring", "asanagi-park-spring", "asanagi-park-winter", "murame-cafe-sunset",
  "yuuei-slope-spring", "murame-cafe-overcast", "murame-cafe-snow-night",
  "shiomi-cinema-lobby-overcast", "classroom-festival-autumn", "school-courtyard-festival-autumn",
  "classroom-winter-overcast"
]);
const stageStates = new WeakMap();
const imageCache = new Map();

// CSS background images start loading only when their selector matches. Load and
// decode first so switching the selector cannot expose the old scene while the
// new image is still downloading. Failed loads are retried after leaving and
// returning to the scene, rather than on every line of dialogue.
function preloadBackground(src, document) {
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise((resolve) => {
    const ImageConstructor = document?.defaultView?.Image;
    if (!ImageConstructor) { resolve(false); return; }
    const image = new ImageConstructor();
    image.onload = async () => {
      try {
        if (typeof image.decode === "function") await image.decode();
        resolve(true);
      } catch {
        resolve(false);
      }
    };
    image.onerror = () => resolve(false);
    image.src = src;
  });
  imageCache.set(src, promise);
  promise.then(
    (ready) => { if (!ready && imageCache.get(src) === promise) imageCache.delete(src); },
    () => { if (imageCache.get(src) === promise) imageCache.delete(src); }
  );
  return promise;
}

// The target is derived from the current scene, never from a save file. A
// repeated render of the same target reuses the pending load; a later scene
// invalidates its callbacks. The built-in illustration remains the fallback.
export function renderBackgroundArt(stage, artId, { loadImage } = {}) {
  if (!stage?.dataset) return Promise.resolve(false);
  const target = BACKGROUNDS.has(artId) ? artId : "";
  let state = stageStates.get(stage);
  if (!state) {
    state = { target: null, sequence: 0, pending: null, displayed: "" };
    stageStates.set(stage, state);
  }
  if (state.target === target) return state.pending || Promise.resolve(!!target && state.displayed === target);

  const sequence = ++state.sequence;
  state.target = target;
  state.pending = null;
  state.displayed = "";
  stage.dataset.sceneArt = "";
  if (!target) {
    delete stage.dataset.sceneLoading;
    return Promise.resolve(false);
  }

  // Set this synchronously, before yielding to a network or decode operation.
  stage.dataset.sceneLoading = "true";
  const src = `./assets/backgrounds/${target}.webp`;
  const load = loadImage || ((url) => preloadBackground(url, stage.ownerDocument));
  const pending = Promise.resolve().then(() => load(src)).then((ready) => {
    if (state.sequence !== sequence) return false;
    state.pending = null;
    state.displayed = ready ? target : "";
    stage.dataset.sceneArt = state.displayed;
    delete stage.dataset.sceneLoading;
    return !!ready;
  }, () => {
    if (state.sequence !== sequence) return false;
    state.pending = null;
    state.displayed = "";
    stage.dataset.sceneArt = "";
    delete stage.dataset.sceneLoading;
    return false;
  });
  state.pending = pending;
  return pending;
}
