// Select an illustration only when its place, season, weather and lighting fit.
// The story's existing background IDs and save format remain unchanged.
const DAILY_SCENE_ART = Object.freeze({
  "quiz-afternoon": { "汐見丘高校・二年 B 班": "classroom-spring", "夕映坂": "yuuei-slope-spring" },
  "after-class-duty": { "汐見丘高校・二年 B 班": "classroom-spring", "夕映坂": "yuuei-slope-spring" },
  "club-open-day": { "汐見丘高校・二年 B 班": "classroom-summer", "朝凪公園": "asanagi-park-summer-dusk" },
  tanabata: { "汐見丘高校・二年 B 班": "classroom-summer", "朝凪公園": "asanagi-park-summer-dusk", "夕映坂": "yuuei-slope-summer" },
  "newly-dating": { "朝凪公園": "asanagi-park-summer", "暮雨咖啡": "murame-cafe-sunset", "夕映坂": "yuuei-slope-summer" },
  "cultural-helper": { "汐見丘高校・二年 B 班": "classroom-festival-autumn", "夕映坂": "yuuei-slope-autumn" },
  "quiet-after-school": { "汐見丘高校・二年 B 班": "classroom-festival-autumn", "朝凪公園": "asanagi-park-autumn" },
  "winter-study": { "汐見丘高校・二年 B 班": "classroom-winter-overcast", "夕映坂": "yuuei-slope-birthday-winter-sunset" },
  "valentines-chocolate": { "汐見丘高校・二年 B 班": "classroom-winter-overcast", "夕映坂": "yuuei-slope-birthday-winter-sunset" },
  "memory-book-blank": { "汐見丘高校・二年 B 班": "classroom-spring", "朝凪公園": "asanagi-park-spring" }
});

export function selectBackgroundArt(scene, chapter) {
  if (!scene || !chapter) return "";
  const location = scene.location || "";
  const season = chapter.season;
  const month = chapter.date?.slice(5, 7);

  if (chapter.id === "christmas" && scene.background === "winter" && location === "汐見中央站前" &&
      season === "冬" && scene.time === "夜" && scene.weather === "雪") {
    return "shiomi-station-snow-night";
  }
  if (chapter.id === "christmas" && scene.background === "road" && location === "夕映坂" &&
      season === "冬" && scene.time === "夜" && scene.weather === "雪") {
    return "yuuei-slope-snow-night";
  }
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
  if (chapter.id === "rain" && scene.background === "road" &&
      location === "校門・陰雨" && season === "春" && scene.time === "放學後" &&
      scene.weather === "雨") {
    return "school-gate-rain";
  }
  if (chapter.id === "rain" && scene.background === "road" &&
      location === "夕映坂" && season === "春" && scene.time === "傍晚" &&
      scene.weather === "雨") {
    return "yuuei-slope-rain";
  }
  if (chapter.id === "march" && scene.background === "road" &&
      location === "夕映坂" && season === "春" && month === "03" &&
      scene.time === "午後" && scene.weather === "晴") {
    return "yuuei-slope-march-afternoon";
  }

  const dailyArt = DAILY_SCENE_ART[chapter.id]?.[location];
  if (dailyArt) return dailyArt;

  if (scene.weather !== "晴") return "";

  if (chapter.id === "birthday" && scene.background === "cafe" &&
      location === "銀波商店街・約定地點" && season === "冬" && month === "01" &&
      scene.time === "中午") {
    return "birthday-shopping-street-noon";
  }
  if (chapter.id === "birthday" && scene.background === "birthday" &&
      location === "朝凪台・早晨" && season === "冬" && month === "01" &&
      scene.time === "上午") {
    return "asanagi-dai-winter-morning";
  }
  if (chapter.id === "birthday" && scene.background === "park" &&
      location === "朝凪公園" && season === "冬" && month === "01" &&
      scene.time === "午後") {
    return "asanagi-park-birthday-winter-afternoon";
  }
  if (chapter.id === "birthday" && scene.background === "road" &&
      location === "夕映坂" && season === "冬" && month === "01" &&
      scene.time === "黃昏") {
    return "yuuei-slope-birthday-winter-sunset";
  }
  if (chapter.id === "first-date" && scene.background === "movie" &&
      location === "汐見中央站・電影院" && season === "秋" && scene.time === "午後") {
    return "shiomi-cinema-screening";
  }
  if (chapter.id === "confession" && scene.background === "festival" &&
      location === "汐見海濱・夏日祭典" && season === "夏" && scene.time === "傍晚") {
    return "shiomi-summer-festival-sunset";
  }
  if (chapter.id === "confession" && scene.background === "festival" &&
      location === "汐見海濱・煙火" && season === "夏" && scene.time === "夜") {
    return "shiomi-summer-festival-fireworks";
  }
  if (chapter.id === "first-date" && scene.background === "cafe" &&
      location === "汐見中央站・約定地點" && season === "秋" && scene.time === "上午") {
    return "shiomi-station-autumn-morning";
  }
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
  if (chapter.id === "classroom" && scene.background === "road" &&
      location === "藤棚路口" && season === "春" && month === "04" &&
      scene.time === "黃昏") {
    return "wisteria-crossroads-spring-dusk";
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
  if (chapter.id === "sea" && scene.background === "sea" && season === "夏" &&
      location === "汐見海濱步道" && scene.time === "午後") {
    return "shiomi-seaside-walk-summer-afternoon";
  }
  if (chapter.id === "sea" && scene.background === "sea" && season === "夏" &&
      location === "海濱步道" && scene.time === "傍晚") {
    return "shiomi-seaside-walk-summer-sunset";
  }
  if (scene.background === "sea" && season === "夏" && location === "海灣沙灘" &&
      scene.time === "午後") {
    return "sea-summer";
  }
  if (chapter.id === "march" && scene.background === "park" &&
      location === "朝凪公園" && season === "春" && month === "03" &&
      scene.time === "午後" && scene.weather === "晴") {
    return "asanagi-park-march-afternoon";
  }
  if (scene.background === "park" && location.startsWith("朝凪公園")) {
    if (season === "春") return "asanagi-park-spring";
    if (season === "冬" && scene.time === "午後") return "asanagi-park-winter";
  }
  return "";
}

const BACKGROUNDS = new Set([
  "classroom-spring", "classroom-summer", "school-gate-spring", "yuuei-slope-summer", "yuuei-slope-autumn", "sea-summer",
  "school-gate-rain", "yuuei-slope-rain", "shiomi-seaside-walk-summer-afternoon",
  "shiomi-seaside-walk-summer-sunset",
  "school-hallway-spring", "asanagi-park-spring", "asanagi-park-summer", "asanagi-park-summer-dusk", "asanagi-park-autumn", "asanagi-park-march-afternoon", "asanagi-park-winter",
  "asanagi-park-birthday-winter-afternoon", "murame-cafe-sunset",
  "yuuei-slope-spring", "yuuei-slope-march-afternoon", "yuuei-slope-birthday-winter-sunset", "murame-cafe-overcast", "murame-cafe-snow-night",
  "shiomi-cinema-lobby-overcast", "classroom-festival-autumn", "school-courtyard-festival-autumn",
  "birthday-shopping-street-noon",
  "classroom-winter-overcast", "shiomi-station-autumn-morning", "shiomi-station-snow-night",
  "yuuei-slope-snow-night", "asanagi-dai-winter-morning", "wisteria-crossroads-spring-dusk",
  "shiomi-summer-festival-sunset", "shiomi-summer-festival-fireworks",
  "shiomi-cinema-screening"
]);
const stageStates = new WeakMap();
const imageCache = new Map();
const BACKGROUND_LOAD_TIMEOUT_MS = 8000;
const BACKGROUND_DECODE_FALLBACK_MS = 1000;

// CSS background images start loading only when their selector matches. Preload
// before switching the selector so the old scene is not exposed while the new
// image is still downloading. A stalled request or decoder must also release
// the cover. Failed loads are retried after leaving and returning to the scene,
// rather than on every line of dialogue.
function preloadBackground(src, document) {
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise((resolve) => {
    const ImageConstructor = document?.defaultView?.Image;
    if (!ImageConstructor) { resolve(false); return; }
    const image = new ImageConstructor();
    let settled = false;
    let decodeTimer = 0;
    const finish = (ready) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(decodeTimer);
      image.onload = null;
      image.onerror = null;
      resolve(ready);
    };
    const timer = setTimeout(() => finish(false), BACKGROUND_LOAD_TIMEOUT_MS);
    image.onload = () => {
      if (typeof image.decode !== "function") {
        finish(true);
        return;
      }
      try {
        const decoding = image.decode();
        if (!decoding || typeof decoding.then !== "function") {
          finish(true);
          return;
        }
        // Some browsers can stall decode() even after onload. The resource is
        // already fetched, so let the CSS background paint after a short grace
        // period instead of treating a slow decoder as a failed network load.
        decodeTimer = setTimeout(() => finish(true), BACKGROUND_DECODE_FALLBACK_MS);
        Promise.resolve(decoding).then(() => finish(true), () => finish(false));
      } catch {
        finish(false);
      }
    };
    image.onerror = () => finish(false);
    try { image.src = src; } catch { finish(false); }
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
