import { STORY, MEMORIES, GAME_COPY } from "./story.js";
import { formatSettingValue, normalizeTextSize } from "./settings.js";
import { createSaveSlot, persistMainRun, readStoredState, restoreSaveSlot, writeStoredState } from "./progress-state.js";
import { manageGalleryDialog, mountGallery, renderStoryCG } from "./gallery.js";
import { renderBackgroundArt, selectBackgroundArt } from "./background-art.js";
import { renderPortrait } from "./portrait.js";
import { AUDIO_MANIFEST } from "./audio-manifest.js";
import { createRecordedAudio, createSpeechTracker, shouldWaitForVoicePlayback, voiceKeyFor } from "./recorded-audio.js";

const PROGRESS_KEY = "hoshino-galgame-progress-v1";
const SETTINGS_KEY = "hoshino-galgame-settings-v1";
const STORY_DATA_VERSION = 3;
const LEGACY_CHAPTER_ORDER = [
  "prologue", "classroom", "line", "habit", "rain", "sea", "confession",
  "first-date", "festival", "movie-date", "christmas", "birthday", "ordinary",
  "march", "anniversary"
];
const $ = (id) => document.getElementById(id);
let storageWarningShown = false;
let modalReturnFocus = null;

const defaults = {
  started: false,
  playerName: "",
  storyDataVersion: 1,
  skipChapterTransitions: false,
  unlockedChapters: ["prologue"],
  completedChapters: [],
  unlockedMemories: [],
  readKeys: [],
  mainRun: { chapterIndex: 0, nodeIndex: -1, injected: null, history: [] },
  complete: false
};
const defaultSettings = {
  music: 0.22,
  effects: 0.55,
  voice: 0.85,
  voiceEnabled: false,
  textSize: 1,
  textSpeed: 38,
  autoDelay: 4,
  autoPlay: false,
  waitForVoice: true,
  motion: true
};

let progress = readStorage(PROGRESS_KEY, defaults);
if ((progress.storyDataVersion || 1) < STORY_DATA_VERSION) {
  const legacyId = LEGACY_CHAPTER_ORDER[progress.mainRun?.chapterIndex];
  const migratedIndex = STORY.findIndex((chapterData) => chapterData.id === legacyId);
  if (migratedIndex >= 0) progress.mainRun.chapterIndex = migratedIndex;
  progress.storyDataVersion = STORY_DATA_VERSION;
  writeStorage(PROGRESS_KEY, progress);
}
let settings = readStorage(SETTINGS_KEY, defaultSettings);
document.documentElement.dataset.textSize = String(normalizeTextSize(settings.textSize));
let activeRun = progress.mainRun || structuredClone(defaults.mainRun);
let replayMode = false;
let typingTimer = null;
let autoTimer = null;
let toastTimer = null;
let renderedNodeKey = "";
let isTyping = false;
let audioContext = null;
let musicTimer = null;
let musicStep = 0;
let liveAudio = [];
let liveMusic = [];
let audioStarted = false;
let lastVoiceKey = "";
const recordedAudio = createRecordedAudio({
  onMusicUnavailable: (source) => {
    if (source === AUDIO_MANIFEST.bgm[currentMusicKey()]) startSynthMusic();
  }
});
const browserSpeech = createSpeechTracker();

function currentMusicKey() {
  const season = STORY[activeRun?.chapterIndex]?.season;
  return ({ "春": "spring", "夏": "summer", "秋": "autumn", "冬": "winter" })[season] || "spring";
}

function readStorage(key, fallback) {
  const result = readStoredState(() => localStorage, key, fallback);
  if (!result.ok) showStorageWarning();
  return result.value;
}

function writeStorage(key, value) {
  const saved = writeStoredState(() => localStorage, key, value);
  if (!saved) showStorageWarning();
  return saved;
}

function showStorageWarning() {
  if (storageWarningShown) return;
  storageWarningShown = true;
  const warning = el("aside", "storage-warning");
  warning.setAttribute("role", "status");
  warning.setAttribute("aria-live", "polite");
  warning.append(el("span", "", "瀏覽器儲存空間無法讀取或寫入，進度與設定可能無法保留。請確認網站儲存空間可用。"));
  warning.append(makeButton("知道了", () => warning.remove(), "storage-warning-close"));
  $("app")?.prepend(warning);
}

function persistProgress() {
  return persistMainRun(progress, activeRun, replayMode, (value) => writeStorage(PROGRESS_KEY, value));
}

function persistSettings() {
  writeStorage(SETTINGS_KEY, settings);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeButton(text, onClick, className = "modal-action", disabled = false) {
  const button = el("button", className, text);
  button.type = "button";
  button.disabled = disabled;
  button.addEventListener("click", onClick);
  return button;
}

function showHome() {
  clearTimers();
  $("home-screen").hidden = false;
  $("game-screen").hidden = true;
  // Leaving the game clears a failed/pending target so chapter replay can retry it.
  renderBackgroundArt($("stage"), "");
  $("modal-host").replaceChildren();
  updateContinueButton();
}

function showGame() {
  $("home-screen").hidden = true;
  $("game-screen").hidden = false;
  $("modal-host").replaceChildren();
  renderGame();
  startAutoTimer();
}

function updateContinueButton() {
  const hasProgress = progress.started && activeRun && activeRun.chapterIndex >= 0 &&
    (activeRun.nodeIndex >= 0 || progress.unlockedChapters.includes(STORY[activeRun.chapterIndex]?.id));
  $("continue-game").disabled = !hasProgress;
  $("continue-game").setAttribute("aria-disabled", String(!hasProgress));
  $("continue-game").classList.toggle("is-disabled", !hasProgress);
}

function makeModal(title, description = "") {
  const host = $("modal-host");
  if (!host.childElementCount) modalReturnFocus = document.activeElement;
  host.replaceChildren();
  const backdrop = el("div", "modal-backdrop");
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });
  const panel = el("section", "modal-panel");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-label", title);
  panel.tabIndex = -1;
  panel.addEventListener("keydown", (event) => {
    if (event.target.closest?.(".gallery-fullscreen") || event.key !== "Tab") return;
    const focusable = [...panel.querySelectorAll(
      'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])'
    )].filter((item) => !item.hidden && item.getAttribute("aria-hidden") !== "true");
    if (!focusable.length) {
      event.preventDefault();
      panel.focus();
      return;
    }
    const index = focusable.indexOf(document.activeElement);
    if (event.shiftKey && index <= 0) {
      event.preventDefault();
      focusable[focusable.length - 1].focus();
    } else if (!event.shiftKey && (index < 0 || index === focusable.length - 1)) {
      event.preventDefault();
      focusable[0].focus();
    }
  });
  const header = el("div", "modal-header");
  header.append(el("h2", "modal-title", title));
  header.append(makeButton("✕", closeModal, "modal-close"));
  panel.append(header);
  if (description) panel.append(el("p", "modal-copy", description));
  const body = el("div", "modal-body");
  panel.append(body);
  backdrop.append(panel);
  host.append(backdrop);
  panel.focus({ preventScroll: true });
  return body;
}

function closeModal() {
  $("modal-host").replaceChildren();
  const previous = modalReturnFocus;
  modalReturnFocus = null;
  if (previous?.isConnected && !previous.closest("[hidden]")) previous.focus({ preventScroll: true });
}

function confirmModal(title, description, confirmLabel, onConfirm) {
  const body = makeModal(title, description);
  const actions = el("div", "modal-buttons");
  actions.append(makeButton("取消", closeModal, "button button-quiet"));
  actions.append(makeButton(confirmLabel, () => {
    closeModal();
    onConfirm();
  }));
  body.append(actions);
}

function startNewGame() {
  if (progress.started && !progress.complete) {
    confirmModal("開始新的故事？", "目前的進度會保留在瀏覽器存檔中，但主線自動存檔將從頭開始。", "重新開始", askPlayerName);
  } else {
    askPlayerName();
  }
}

function askPlayerName() {
  const body = makeModal("先告訴星野怎麼稱呼你", "姓名只用於少數對話稱呼，不會影響劇情走向。");
  const input = el("input", "text-field");
  input.type = "text";
  input.maxLength = 16;
  input.autocomplete = "nickname";
  input.placeholder = "輸入你的姓名";
  input.value = progress.playerName || "";
  input.setAttribute("aria-label", "玩家姓名");
  const actions = el("div", "modal-buttons");
  actions.append(makeButton("使用預設稱呼", () => beginNewGame("你"), "button button-quiet"));
  actions.append(makeButton("開始", () => {
    const name = input.value.trim().slice(0, 16) || "你";
    beginNewGame(name);
  }));
  body.append(input, actions);
  input.focus();
}

function beginNewGame(name) {
  const preservedMemories = Array.isArray(progress.unlockedMemories) ? [...progress.unlockedMemories] : [];
  const preservedUnlockedChapters = Array.isArray(progress.unlockedChapters) && progress.unlockedChapters.length
    ? [...progress.unlockedChapters] : ["prologue"];
  const preservedCompletedChapters = Array.isArray(progress.completedChapters) ? [...progress.completedChapters] : [];
  const preservedReadKeys = Array.isArray(progress.readKeys) ? [...progress.readKeys] : [];
  progress = structuredClone(defaults);
  progress.storyDataVersion = STORY_DATA_VERSION;
  progress.started = true;
  progress.playerName = name || "你";
  progress.unlockedMemories = preservedMemories;
  progress.unlockedChapters = preservedUnlockedChapters;
  progress.completedChapters = preservedCompletedChapters;
  progress.readKeys = preservedReadKeys;
  activeRun = { chapterIndex: 0, nodeIndex: -1, injected: null, history: [] };
  progress.mainRun = activeRun;
  replayMode = false;
  setAutoPlayback(false);
  persistProgress();
  showGame();
  beginAudio();
}

function startChapter(index, asReplay = false) {
  if (!STORY[index]) return;
  closeModal();
  replayMode = asReplay;
  activeRun = { chapterIndex: index, nodeIndex: -1, injected: null, history: [] };
  if (!replayMode) {
    progress.mainRun = activeRun;
    persistProgress();
  }
  showGame();
  beginAudio();
}

function continueGame() {
  if (!progress.started) {
    askPlayerName();
    return;
  }
  if (!activeRun || !STORY[activeRun.chapterIndex]) {
    startChapter(0, false);
    return;
  }
  replayMode = false;
  activeRun = progress.mainRun;
  showGame();
  beginAudio();
}

function beginAudio() {
  audioStarted = true;
  if (!audioContext && (settings.music > 0 || settings.effects > 0)) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context) try { audioContext = new Context(); } catch { /* recorded audio can still play */ }
  }
  if (audioContext?.state === "suspended") audioContext.resume().then(applyMusicVolume).catch(() => {});
  applyMusicVolume();
}

function currentBackground() {
  return document.body.dataset.background || "classroom";
}

function portraitHiddenByScene(background, chapterData) {
  // The first date takes place during the screening; movie-date opens in the
  // cinema entrance, where the two characters are talking face to face.
  return background === "movie" && chapterData?.id !== "movie-date";
}

function playTone(frequency, duration, volume, wave = "sine", delay = 0, music = false) {
  if (!audioContext || audioContext.state !== "running") return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
  liveAudio.push(oscillator);
  if (music) liveMusic.push(oscillator);
  oscillator.onended = () => {
    liveAudio = liveAudio.filter((item) => item !== oscillator);
    liveMusic = liveMusic.filter((item) => item !== oscillator);
  };
}

function playMusicNote() {
  if (!audioContext || settings.music <= 0) return;
  const scales = {
    classroom: [293.66, 349.23, 392, 349.23, 329.63, 392],
    road: [293.66, 349.23, 440, 392, 349.23, 329.63],
    sea: [329.63, 392, 493.88, 440, 392, 349.23],
    festival: [293.66, 369.99, 440, 493.88, 440, 369.99],
    autumn: [293.66, 349.23, 392, 440, 392, 349.23],
    winter: [261.63, 329.63, 392, 349.23, 329.63, 293.66],
    home: [293.66, 349.23, 392, 349.23, 293.66, 261.63],
    birthday: [329.63, 392, 440, 523.25, 440, 392],
    cafe: [293.66, 349.23, 392, 349.23, 329.63, 293.66],
    park: [329.63, 392, 440, 392, 349.23, 392],
    movie: [261.63, 329.63, 392, 329.63, 293.66, 349.23]
  };
  const notes = scales[currentBackground()] || scales.classroom;
  const root = notes[musicStep % notes.length];
  const volume = 0.014 * settings.music;
  playTone(root, 1.7, volume, "sine", 0, true);
  if (musicStep % 3 === 0) playTone(root / 2, 2.6, volume * 0.65, "triangle", 0.1, true);
  musicStep += 1;
}

function startSynthMusic() {
  if (audioStarted && settings.music > 0 && !musicTimer && audioContext?.state === "running") {
    musicTimer = window.setInterval(playMusicNote, 3200);
    playMusicNote();
  }
}

function stopSynthMusic() {
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = null;
  for (const oscillator of liveMusic) try { oscillator.stop(); } catch { /* already stopped */ }
  liveMusic = [];
}

function applyMusicVolume() {
  if (!audioStarted || settings.music <= 0) {
    recordedAudio.stopMusic();
    stopSynthMusic();
    return;
  }
  const hasRecording = recordedAudio.setMusic(AUDIO_MANIFEST.bgm[currentMusicKey()], settings.music);
  if (hasRecording) stopSynthMusic();
  else startSynthMusic();
}

function playTap() {
  beginAudio();
  playTone(660, 0.09, 0.035 * settings.effects, "sine");
}

function playNotification() {
  beginAudio();
  playTone(784, 0.12, 0.08 * settings.effects, "sine");
  playTone(1046.5, 0.19, 0.07 * settings.effects, "sine", 0.13);
}

function setScene(sceneNode) {
  if (!sceneNode) return;
  document.body.dataset.background = sceneNode.background;
  applyMusicVolume();
  const stage = $("stage");
  stage.className = "stage scene-" + sceneNode.background;
  $("scene-location").textContent = sceneNode.location || "";
  $("scene-period").textContent = sceneNode.time || "";
  const chapterData = STORY[activeRun.chapterIndex];
  renderBackgroundArt(stage, selectBackgroundArt(sceneNode, chapterData));
  const dateValue = sceneNode.date || chapterData?.date;
  const date = dateValue ? new Date(dateValue + "T12:00:00Z") : null;
  $("story-date").textContent = date && !Number.isNaN(date.valueOf())
    ? new Intl.DateTimeFormat("zh-TW", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(date)
    : dateValue || "";
  $("story-weekday").textContent = date && !Number.isNaN(date.valueOf())
    ? new Intl.DateTimeFormat("zh-TW", { weekday: "long", timeZone: "UTC" }).format(date)
    : "";
  $("story-time").textContent = sceneNode.time || "";
  $("story-season").textContent = chapterData?.season || "";
  $("story-weather").textContent = sceneNode.weather || "";
  const effect = $("scene-effect");
  effect.className = "scene-effect" + (sceneNode.effect ? " is-" + sceneNode.effect : "");
  $("portrait-wrap").hidden = portraitHiddenByScene(sceneNode.background, chapterData);
}

function normalizeRun() {
  const chapterData = STORY[activeRun.chapterIndex];
  if (!chapterData) return;
  if (!Number.isInteger(activeRun.nodeIndex) || activeRun.nodeIndex < -1 ||
      activeRun.nodeIndex > chapterData.nodes.length) {
    activeRun.nodeIndex = -1;
    activeRun.injected = null;
  }
  if (!Array.isArray(activeRun.history)) activeRun.history = [];
  if (activeRun.injected && (activeRun.nodeIndex < 0 ||
      chapterData.nodes[activeRun.nodeIndex]?.type !== "choice" ||
      activeRun.injected.type !== "line" || typeof activeRun.injected.text !== "string" ||
      typeof activeRun.injected.speaker !== "string" || runOptionIndex(activeRun) < 0)) {
    activeRun.injected = null;
  }
  let safety = 0;
  while (activeRun.nodeIndex >= 0 && activeRun.nodeIndex < chapterData.nodes.length &&
         safety < chapterData.nodes.length + 3) {
    const node = chapterData.nodes[activeRun.nodeIndex];
    if (node.type === "scene") {
      setScene(node);
      activeRun.nodeIndex += 1;
      safety += 1;
      continue;
    }
    if (node.type === "memory") {
      if (!replayMode && !progress.unlockedMemories.includes(node.id)) {
        progress.unlockedMemories.push(node.id);
      }
      activeRun.nodeIndex += 1;
      safety += 1;
      continue;
    }
    break;
  }
  if (activeRun.nodeIndex >= chapterData.nodes.length) {
    finishChapter();
    return;
  }
  if (activeRun.nodeIndex === -1) {
    setScene(chapterData.nodes.find((node) => node.type === "scene"));
  }
  if (!replayMode) persistProgress();
}

function renderChapterTitle(chapterData) {
  $("choice-panel").hidden = true;
  $("dialog-box").classList.remove("message-view");
  $("dialog-box").classList.add("chapter-open");
  $("speaker-name").textContent = chapterData.season;
  $("chapter-name").textContent = replayMode ? "章節重玩" : "主線";
  $("dialog-box").dataset.speaker = "旁白";
  const content = $("dialog-text");
  content.replaceChildren();
  const heading = el("div", "chapter-heading");
  const chapterDate = new Date(chapterData.date + "T12:00:00Z");
  const dateLabel = Number.isNaN(chapterDate.valueOf()) ? chapterData.date :
    new Intl.DateTimeFormat("zh-TW", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(chapterDate);
  const weekdayLabel = Number.isNaN(chapterDate.valueOf()) ? "" :
    new Intl.DateTimeFormat("zh-TW", { weekday: "long", timeZone: "UTC" }).format(chapterDate);
  heading.append(el("span", "season-label", chapterData.season + " · " + dateLabel + " · " + weekdayLabel));
  heading.append(el("h2", "", chapterData.title));
  heading.append(el("p", "", chapterData.summary));
  content.append(heading);
  $("read-progress").textContent = (activeRun.chapterIndex + 1) + " / " + STORY.length;
  $("live-region").textContent = chapterData.title + "，點擊開始。";
  $("portrait-wrap").hidden = portraitHiddenByScene(currentBackground(), chapterData);
}

function preloadLineVoice(chapterData, nodeIndex, injected = null) {
  if (!settings.voiceEnabled || settings.voice <= 0) return;
  const node = injected || chapterData.nodes[nodeIndex];
  if (!node || node.type !== "line" || node.speaker !== "星野") return;
  const key = voiceKeyFor(chapterData, nodeIndex, injected, personalize);
  recordedAudio.preloadVoice(AUDIO_MANIFEST.voices[key]);
}

function preloadFollowingVoice(chapterData, startIndex) {
  if (!settings.voiceEnabled || settings.voice <= 0) return;
  for (let index = Math.max(0, startIndex); index < chapterData.nodes.length; index += 1) {
    const node = chapterData.nodes[index];
    if (node.type === "choice") {
      node.options.forEach((option, optionIndex) => {
        if ((option.speaker || "星野") === "星野") {
          recordedAudio.preloadVoice(AUDIO_MANIFEST.voices[`${chapterData.id}:${index}:${optionIndex}`]);
        }
      });
      return;
    }
    if (node.type === "line" && node.speaker === "星野") {
      preloadLineVoice(chapterData, index);
      return;
    }
  }
}

function preloadRunVoices() {
  if (!settings.voiceEnabled || settings.voice <= 0) return;
  const chapterData = STORY[activeRun?.chapterIndex];
  if (!chapterData) return;
  if (activeRun.nodeIndex === -1) {
    preloadFollowingVoice(chapterData, 0);
    return;
  }
  const currentNode = activeRun.injected || chapterData.nodes[activeRun.nodeIndex];
  preloadLineVoice(chapterData, activeRun.nodeIndex, activeRun.injected);
  preloadFollowingVoice(chapterData, currentNode?.type === "choice" && !activeRun.injected
    ? activeRun.nodeIndex : activeRun.nodeIndex + 1);
}

function renderGame() {
  if (!activeRun || !STORY[activeRun.chapterIndex]) {
    showHome();
    return;
  }
  normalizeRun();
  if ($("game-screen").hidden || $("modal-host").childElementCount) return;
  const chapterData = STORY[activeRun.chapterIndex];
  preloadRunVoices();
  if (activeRun.nodeIndex === -1) {
    setScene(chapterData.nodes.find((node) => node.type === "scene"));
  } else {
    const previousScene = chapterData.nodes.slice(0, activeRun.nodeIndex + 1)
      .filter((node) => node.type === "scene").pop();
    if (previousScene) setScene(previousScene);
  }
  renderStoryCG($("stage"), chapterData, activeRun.nodeIndex);
  if (activeRun.nodeIndex === -1) {
    stopLineVoice();
    renderPortrait($("portrait-wrap"), chapterData, -1);
    renderChapterTitle(chapterData);
    return;
  }
  const node = activeRun.injected || chapterData.nodes[activeRun.nodeIndex];
  if (!node) {
    finishChapter();
    return;
  }
  $("choice-panel").hidden = true;
  $("dialog-box").classList.remove("message-view");
  $("dialog-box").classList.remove("chapter-open");
  $("chapter-name").textContent = chapterData.title;
  $("read-progress").textContent = String(Math.min(activeRun.nodeIndex + 1, chapterData.nodes.length)) +
    " / " + chapterData.nodes.length;
  $("portrait-wrap").hidden = portraitHiddenByScene(currentBackground(), chapterData) || node.speaker === "旁白" || node.speaker === "主角・內心" ||
    (node.type === "line" && node.speaker === "主角" && !activeRun.injected);
  $("hoshino-portrait").dataset.expression = node.expression || "soft";
  renderPortrait($("portrait-wrap"), chapterData, activeRun.nodeIndex, { expression: node.expression });

  if (node.type === "choice") {
    stopLineVoice();
    showChoice(node, chapterData);
    return;
  }
  if (node.type === "message") {
    stopLineVoice();
    showMessage(node, chapterData);
    return;
  }
  if (node.type === "line") {
    showLine(node, chapterData);
  }
}

function recordNode(key, chapterData, speaker, text, kind = "line") {
  if (renderedNodeKey === key) return;
  renderedNodeKey = key;
  if (!activeRun.history.some((entry) => entry._key === key)) {
    const legacyKey = activeRun.injected ? legacyInjectedReadKey(activeRun) : null;
    const legacyEntry = legacyKey && activeRun.history.find((entry) =>
      entry?._key === legacyKey && entry.text === text
    );
    if (legacyEntry) legacyEntry._key = key;
    else activeRun.history.push({
      chapter: chapterData.title,
      date: chapterData.date,
      speaker,
      text,
      kind,
      _key: key
    });
    if (activeRun.history.length > 900) activeRun.history.splice(0, activeRun.history.length - 900);
  }
  if (!progress.readKeys.includes(key)) {
    progress.readKeys.push(key);
    if (progress.readKeys.length > 4000) progress.readKeys.splice(0, progress.readKeys.length - 4000);
  }
  if (!replayMode) persistProgress();
  else writeStorage(PROGRESS_KEY, progress);
}

function personalize(text) {
  return String(text).replaceAll("{{player}}", progress.playerName || "你");
}

function runOptionIndex(run) {
  if (Number.isInteger(run.injected?.optionIndex)) return run.injected.optionIndex;
  const options = STORY[run.chapterIndex]?.nodes[run.nodeIndex]?.options || [];
  return options.findIndex((option) => personalize(option.text) === run.injected?.text);
}

function runNodeReadKey(run) {
  if (!run.injected) return run.chapterIndex + "-" + run.nodeIndex;
  const resolvedIndex = runOptionIndex(run);
  const optionIndex = resolvedIndex >= 0 ? resolvedIndex : "legacy";
  return "injected-" + run.chapterIndex + "-" + run.nodeIndex + "-" + optionIndex;
}

function legacyInjectedReadKey(run) {
  return "injected-" + run.chapterIndex + "-" + run.nodeIndex;
}

function hasReadRunNode(key, node) {
  if (progress.readKeys.includes(key)) return true;
  if (!activeRun.injected || runOptionIndex(activeRun) < 0) return false;
  const legacyKey = legacyInjectedReadKey(activeRun);
  return progress.readKeys.includes(legacyKey) && activeRun.history.some((entry) =>
    entry?._key === legacyKey && entry.text === personalize(node.text)
  );
}

function showLine(node, chapterData) {
  const key = runNodeReadKey(activeRun);
  const text = personalize(node.text);
  $("speaker-name").textContent = node.speaker === "主角・內心" ? "" : node.speaker;
  $("dialog-box").dataset.speaker = node.speaker;
  $("dialog-text").textContent = "";
  recordNode(key, chapterData, node.speaker, text);
  speakLine(node, text, chapterData);
  startTypewriter(text);
  $("live-region").textContent = (node.speaker || "") + "。" + text;
}

function showMessage(node, chapterData) {
  const key = activeRun.chapterIndex + "-" + activeRun.nodeIndex;
  const text = personalize(node.text);
  $("dialog-box").classList.add("message-view");
  $("dialog-box").dataset.speaker = "LINE";
  $("speaker-name").textContent = "LINE";
  $("dialog-text").replaceChildren();
  const bubble = el("div", "message-bubble" + (node.from === "你" ? " incoming" : ""));
  bubble.textContent = text;
  $("dialog-text").append(bubble);
  recordNode(key, chapterData, node.from === "你" ? "主角的 LINE" : "星野的 LINE", text, "message");
  $("portrait-wrap").hidden = true;
  if (!activeRun.injected) {
    $("toast-message").textContent = text;
    $("toast").hidden = false;
    playNotification();
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { $("toast").hidden = true; }, 3600);
  }
  $("live-region").textContent = (node.from === "你" ? "你送出訊息：" : "收到星野的訊息：") + text;
}

function showChoice(node, chapterData) {
  $("speaker-name").textContent = "選擇回應";
  $("dialog-box").dataset.speaker = "";
  $("dialog-text").textContent = personalize(node.prompt);
  $("read-progress").textContent = chapterData.title;
  const panel = $("choice-panel");
  panel.replaceChildren();
  node.options.forEach((option, optionIndex) => {
    const button = el("button", "choice-button", option.label);
    button.type = "button";
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      chooseOption(option, optionIndex);
    });
    panel.append(button);
  });
  panel.hidden = false;
  $("portrait-wrap").hidden = true;
  $("live-region").textContent = personalize(node.prompt) + " 請選擇一個回答。";
}

function chooseOption(option, optionIndex) {
  activeRun.injected = {
    type: "line",
    speaker: option.speaker || "星野",
    text: personalize(option.text),
    expression: option.expression || "smile",
    optionIndex
  };
  playTap();
  renderGame();
  if (!replayMode) persistProgress();
}

function startTypewriter(text) {
  clearInterval(typingTimer);
  const output = $("dialog-text");
  const chars = Array.from(text);
  const speed = Math.round(32 - Number(settings.textSpeed) * 0.27);
  if (speed <= 5) {
    output.textContent = text;
    isTyping = false;
    return;
  }
  isTyping = true;
  let index = 0;
  typingTimer = window.setInterval(() => {
    index += 1;
    output.textContent = chars.slice(0, index).join("");
    if (index >= chars.length) finishTyping(text);
  }, speed);
}

function finishTyping(text) {
  clearInterval(typingTimer);
  typingTimer = null;
  isTyping = false;
  if (text !== undefined) $("dialog-text").textContent = text;
}

function stopLineVoice() {
  recordedAudio.stopVoice();
  browserSpeech.cancel("speechSynthesis" in window ? window.speechSynthesis : null);
  lastVoiceKey = "";
}

function speakLine(node, text, chapterData) {
  if (node.speaker !== "星野") {
    stopLineVoice();
    return;
  }
  const key = voiceKeyFor(chapterData, activeRun.nodeIndex, activeRun.injected, personalize);
  if (lastVoiceKey === key) return;
  stopLineVoice();
  lastVoiceKey = key;
  if (!settings.voiceEnabled || settings.voice <= 0) return;
  const browserFallback = () => {
    if (lastVoiceKey !== key || !settings.voiceEnabled || settings.voice <= 0 ||
        !("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) return;
    speakBrowserLine(text);
  };
  recordedAudio.playVoice(AUDIO_MANIFEST.voices[key], settings.voice, browserFallback);
}

function speakBrowserLine(text) {
  try {
    browserSpeech.cancel(window.speechSynthesis);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "zh-TW";
    utterance.volume = Math.max(0, Math.min(1, Number(settings.voice)));
    utterance.rate = 0.88;
    browserSpeech.speak(window.speechSynthesis, utterance);
  } catch {
    // Built-in browser voices vary by device; gameplay remains fully readable without them.
  }
}

function clearTimers() {
  clearInterval(typingTimer);
  clearAutoTimer();
  clearTimeout(toastTimer);
  typingTimer = null;
  toastTimer = null;
  isTyping = false;
  stopLineVoice();
  recordedAudio.clearVoicePreloads();
  recordedAudio.stopMusic();
  stopSynthMusic();
  audioStarted = false;
}

function advance() {
  if ($("game-screen").hidden || $("modal-host").childElementCount) return;
  beginAudio();
  const chapterData = STORY[activeRun.chapterIndex];
  if (activeRun.nodeIndex === -1) {
    activeRun.nodeIndex = 0;
    playTap();
    renderGame();
    if (!replayMode) persistProgress();
    return;
  }
  const node = activeRun.injected || chapterData.nodes[activeRun.nodeIndex];
  if (!node) {
    finishChapter();
    return;
  }
  if (node.type === "choice") return;
  if (isTyping) {
    finishTyping(personalize(node.text));
    return;
  }
  if (node.type === "message") $("toast").hidden = true;
  playTap();
  renderedNodeKey = "";
  if (activeRun.injected) {
    activeRun.injected = null;
    activeRun.nodeIndex += 1;
  } else {
    activeRun.nodeIndex += 1;
  }
  normalizeRun();
  if (!replayMode) persistProgress();
  renderGame();
}

function finishChapter() {
  clearTimers();
  const chapterData = STORY[activeRun.chapterIndex];
  if (!chapterData) {
    showHome();
    return;
  }
  if (replayMode) {
    const body = makeModal("章節重玩完成", "這次重玩沒有更動主線存檔。");
    const actions = el("div", "modal-buttons");
    actions.append(makeButton("回到章節選擇", () => {
      closeModal();
      showHome();
      openChapterMenu();
    }, "button button-quiet"));
    actions.append(makeButton("回主選單", showHome));
    body.append(actions);
    return;
  }
  if (!progress.completedChapters.includes(chapterData.id)) {
    progress.completedChapters.push(chapterData.id);
  }
  const nextIndex = activeRun.chapterIndex + 1;
  if (nextIndex < STORY.length) {
    const nextId = STORY[nextIndex].id;
    if (!progress.unlockedChapters.includes(nextId)) progress.unlockedChapters.push(nextId);
    progress.mainRun = { chapterIndex: nextIndex, nodeIndex: -1, injected: null, history: activeRun.history };
  } else {
    progress.complete = true;
    progress.unlockedChapters = STORY.map((item) => item.id);
    progress.mainRun = { chapterIndex: STORY.length - 1, nodeIndex: chapterData.nodes.length, injected: null, history: activeRun.history };
  }
  writeStorage(PROGRESS_KEY, progress);
  if (nextIndex >= STORY.length) {
    const body = makeModal("明天也一起走", "");
    body.classList.add("ending-panel");
    body.append(el("p", "", "一年四季，從春日教室到夏夜煙火，從秋日約會到冬日生日。故事在這裡告一段落，而你和星野的日常還會繼續。"));
    body.append(el("p", "", "「明天也能繼續和喜歡的人在一起。」"));
    const actions = el("div", "modal-buttons");
    actions.append(makeButton("回憶鑑賞", () => openMemoryMenu()));
    actions.append(makeButton("回到主選單", showHome, "button button-quiet"));
    body.append(actions);
    return;
  }
  if (progress.skipChapterTransitions) {
    activeRun = progress.mainRun;
    replayMode = false;
    showGame();
    beginAudio();
    return;
  }
  const nextChapter = STORY[nextIndex];
  const body = makeModal("本章完成", "「" + chapterData.title + "」已加入回憶。");
  body.append(el("p", "modal-copy", "接下來：" + nextChapter.title + " · " + nextChapter.date));
  const skipLabel = el("label", "transition-skip-option");
  const skipCheckbox = el("input");
  skipCheckbox.type = "checkbox";
  skipCheckbox.checked = false;
  skipCheckbox.addEventListener("change", () => {
    if (!skipCheckbox.checked) return;
    progress.skipChapterTransitions = true;
    writeStorage(PROGRESS_KEY, progress);
    activeRun = progress.mainRun;
    replayMode = false;
    showGame();
    beginAudio();
  });
  skipLabel.append(skipCheckbox, el("span", "", "之後不再顯示章節過渡"));
  body.append(skipLabel);
  const actions = el("div", "modal-buttons");
  actions.append(makeButton("回主選單", showHome, "button button-quiet"));
  actions.append(makeButton("繼續故事", () => {
    activeRun = progress.mainRun;
    replayMode = false;
    showGame();
    beginAudio();
  }));
  body.append(actions);
}

function openChapterMenu() {
  const body = makeModal("章節選擇", "可直接進入任一篇章檢查；重玩章節不會覆蓋主線存檔。");
  const list = el("div", "modal-list");
  STORY.forEach((chapterData, index) => {
    const row = el("div", "modal-row");
    const label = el("div");
    label.append(el("strong", "", chapterData.title));
    label.append(el("small", "", chapterData.season + " · " + chapterData.date));
    row.append(label);
    row.append(makeButton("進入篇章", () => startChapter(index, true), "secondary"));
    list.append(row);
  });
  body.append(list);
}

function openMemoryMenu() {
  const previousFocus = document.activeElement;
  const body = makeModal("回憶鑑賞", "重溫旅途中解鎖的片段與台詞。");
  mountGallery(body, { memories: MEMORIES, story: STORY, unlockedIds: progress.unlockedMemories });
  const panel = body.parentElement;
  manageGalleryDialog(panel, { backdrop: panel.parentElement, previousFocus, close: closeModal,
    fallbackFocus: () => ($("home-screen").hidden ? $("stage") : $("memory-menu")).focus() });
}

function saveSlots() {
  const keys = ["slot-1", "slot-2", "slot-3", "slot-4", "slot-5", "quick"];
  const slots = readStorage("hoshino-galgame-saves-v1", Object.fromEntries(keys.map((key) => [key, null])));
  for (const key of keys) if (!isValidSaveSlot(slots[key])) slots[key] = null;
  return slots;
}

function isValidSaveSlot(slot) {
  const run = slot?.run;
  const version = slot?.storyDataVersion ?? 1;
  if (!Number.isInteger(version) || version < 1 || version > STORY_DATA_VERSION) return false;
  const legacy = version < STORY_DATA_VERSION;
  const chapterData = Number.isInteger(run?.chapterIndex) ? STORY[run.chapterIndex] : null;
  const validChapter = legacy
    ? Number.isInteger(run?.chapterIndex) && run.chapterIndex >= 0 &&
      run.chapterIndex < LEGACY_CHAPTER_ORDER.length
    : Boolean(chapterData);
  const validNodeIndex = Number.isInteger(run?.nodeIndex) && run.nodeIndex >= -1 &&
    (legacy ? run.nodeIndex <= 700 : run.nodeIndex <= chapterData.nodes.length);
  if (!validChapter || !validNodeIndex || !Array.isArray(run.history) ||
      !run.history.every((entry) => entry && typeof entry === "object" &&
        typeof entry.speaker === "string" && typeof entry.text === "string" &&
        typeof entry.chapter === "string")) return false;
  if (run.injected && (run.injected.type !== "line" || typeof run.injected.text !== "string" ||
      typeof run.injected.speaker !== "string")) return false;
  return typeof slot.label === "string" && typeof slot.date === "string" && typeof slot.savedAt === "string";
}

function writeSaveSlot(key) {
  const chapterData = STORY[activeRun.chapterIndex];
  const slot = createSaveSlot(chapterData, activeRun,
    new Date().toLocaleString("zh-TW", { hour12: false }), replayMode);
  if (!slot) {
    const body = makeModal("章節重玩模式", "重玩期間不會修改主線存檔。");
    body.append(makeButton("知道了", closeModal));
    return;
  }
  slot.storyDataVersion = STORY_DATA_VERSION;
  const slots = saveSlots();
  slots[key] = slot;
  if (!writeStorage("hoshino-galgame-saves-v1", slots)) {
    makeModal("無法保存", "瀏覽器儲存空間目前無法使用。請檢查瀏覽器的網站儲存設定。");
    return;
  }
  makeModal("存檔完成", "已保存「" + slots[key].label + "」的進度。存檔保存在這台裝置的瀏覽器中。");
}

function loadSaveSlot(key) {
  const slots = saveSlots();
  const slot = slots[key];
  if (slot && (slot.storyDataVersion || 1) < STORY_DATA_VERSION) {
    const legacyId = LEGACY_CHAPTER_ORDER[slot.run?.chapterIndex];
    const migratedIndex = STORY.findIndex((chapterData) => chapterData.id === legacyId);
    if (migratedIndex >= 0) slot.run.chapterIndex = migratedIndex;
    slot.storyDataVersion = STORY_DATA_VERSION;
    writeStorage("hoshino-galgame-saves-v1", slots);
  }
  const restoredRun = restoreSaveSlot(progress, slot);
  if (!restoredRun) return;
  activeRun = restoredRun;
  replayMode = false;
  persistProgress();
  beginAudio();
  showGame();
}

function openSaveMenu(mode = "save") {
  const body = makeModal(mode === "save" ? "手動存檔" : "讀取存檔",
    "存檔存在本機瀏覽器，不會自動同步到其他裝置。");
  const list = el("div", "modal-list");
  const slots = saveSlots();
  const keys = ["slot-1", "slot-2", "slot-3", "slot-4", "slot-5", "quick"];
  keys.forEach((key, index) => {
    const slot = slots[key];
    const row = el("div", "modal-row");
    const label = el("div");
    label.append(el("strong", "", key === "quick" ? "快速存檔" : "存檔欄位 " + (index + 1)));
    label.append(el("small", "", slot ? slot.label + " · " + slot.savedAt : "空欄位"));
    row.append(label);
    if (mode === "save") {
      row.append(makeButton("保存", () => writeSaveSlot(key)));
    } else {
      row.append(makeButton("讀取", () => loadSaveSlot(key), "secondary", !slot));
    }
    list.append(row);
  });
  body.append(list);
}

function openHistory() {
  const body = makeModal("對話歷史", "可回顧本次主線閱讀過的對話與訊息。");
  const history = activeRun?.history || [];
  if (!history.length) {
    body.append(el("div", "empty-state", "故事開始後，讀過的台詞會排列在這裡。"));
    return;
  }
  const list = el("div", "history-list");
  history.slice(-180).reverse().forEach((entry) => {
    const item = el("article", "history-entry");
    item.append(el("strong", "", entry.speaker + " · " + entry.chapter));
    item.append(el("p", "", entry.text));
    list.append(item);
  });
  body.append(list);
}

function openPauseMenu() {
  const body = makeModal("暫停選單", "主線進度會自動保存。");
  const actions = el("div", "modal-list");
  actions.append(makeButton("繼續閱讀", closeModal, "button button-primary"));
  actions.append(makeButton("手動存檔", () => openSaveMenu("save"), "button button-quiet"));
  actions.append(makeButton("讀取存檔", () => openSaveMenu("load"), "button button-quiet"));
  actions.append(makeButton("遊戲設定", () => openSettings(), "button button-quiet"));
  actions.append(makeButton("返回主選單", () => {
    closeModal();
    showHome();
  }, "button button-quiet"));
  body.append(actions);
}

function openSettings() {
  const body = makeModal("遊戲設定", "顯示、播放與音量只保存在這台裝置的瀏覽器中。");
  const rangeInputs = {};
  const settingsList = [
    ["音樂音量", "music"],
    ["音效音量", "effects"],
    ["角色語音音量", "voice"],
    ["對話文字大小", "textSize"],
    ["文字速度", "textSpeed"],
    ["自動播放間隔", "autoDelay"]
  ];
  settingsList.forEach(([label, key]) => {
    const row = el("label", "setting-row");
    row.append(el("span", "", label));
    const input = document.createElement("input");
    input.type = "range";
    input.min = "0";
    input.max = key === "textSize" ? "2" : key === "textSpeed" ? "100" : key === "autoDelay" ? "8" : "1";
    input.step = key === "textSize" || key === "textSpeed" || key === "autoDelay" ? "1" : ".05";
    input.value = String(settings[key]);
    input.setAttribute("aria-label", label);
    const value = el("span", "setting-value", formatSettingValue(key, settings[key]));
    input.setAttribute("aria-valuetext", value.textContent);
    rangeInputs[key] = { input, value };
    input.addEventListener("input", () => {
      settings[key] = Number(input.value);
      value.textContent = formatSettingValue(key, settings[key]);
      input.setAttribute("aria-valuetext", value.textContent);
      if (key === "textSize") document.documentElement.dataset.textSize = String(normalizeTextSize(settings.textSize));
      if (key === "textSpeed" && isTyping) {
        const node = activeRun.injected || STORY[activeRun.chapterIndex].nodes[activeRun.nodeIndex];
        if (node?.text) startTypewriter(personalize(node.text));
      }
      if (key === "autoDelay" && settings.autoPlay) {
        clearAutoTimer();
        startAutoTimer();
      }
      if (key === "music" && !$("game-screen").hidden) beginAudio();
      if (key === "voice") {
        recordedAudio.setVoiceVolume(settings.voice);
        if (settings.voice <= 0) {
          stopLineVoice();
          recordedAudio.clearVoicePreloads();
        }
        else if (!recordedAudio.isVoicePlaying()) lastVoiceKey = "";
        preloadRunVoices();
      }
      persistSettings();
    });
    row.append(input, value);
    body.append(row);
  });
  const voiceRow = el("label", "setting-row");
  voiceRow.append(el("span", "", "啟用日文角色語音"));
  const voiceToggle = document.createElement("input");
  voiceToggle.type = "checkbox";
  voiceToggle.checked = Boolean(settings.voiceEnabled);
  voiceToggle.setAttribute("aria-label", "啟用日文角色語音");
  voiceToggle.addEventListener("change", () => {
    settings.voiceEnabled = voiceToggle.checked;
    if (settings.voiceEnabled) {
      if (Number(settings.voice) <= 0 && rangeInputs.voice) {
        settings.voice = 0.85;
        rangeInputs.voice.input.value = "0.85";
        rangeInputs.voice.value.textContent = formatSettingValue("voice", 0.85);
        rangeInputs.voice.input.setAttribute("aria-valuetext", rangeInputs.voice.value.textContent);
      }
      preloadRunVoices();
    } else {
      stopLineVoice();
      recordedAudio.clearVoicePreloads();
    }
    persistSettings();
  });
  voiceRow.append(voiceToggle, el("span", "setting-value", "選用"));
  body.append(voiceRow);
  const waitForVoiceRow = el("label", "setting-row");
  waitForVoiceRow.append(el("span", "", "語音播完再接下句"));
  const waitForVoiceToggle = document.createElement("input");
  waitForVoiceToggle.type = "checkbox";
  waitForVoiceToggle.checked = Boolean(settings.waitForVoice);
  waitForVoiceToggle.setAttribute("aria-label", "自動播放等待語音播完再接下句");
  const waitForVoiceValue = el("span", "setting-value", settings.waitForVoice ? "等待語音" : "不等待");
  waitForVoiceToggle.addEventListener("change", () => {
    settings.waitForVoice = waitForVoiceToggle.checked;
    waitForVoiceValue.textContent = settings.waitForVoice ? "等待語音" : "不等待";
    persistSettings();
  });
  waitForVoiceRow.append(waitForVoiceToggle, waitForVoiceValue);
  body.append(waitForVoiceRow);
  const note = el("p", "modal-copy", "角色語音由 Fish Audio AI 以日文合成；缺少音檔時使用裝置或瀏覽器語音朗讀。自動播放可選擇等語音結束再推進。");
  body.append(note);
  const controls = el("div", "modal-buttons");
  controls.append(makeButton("返回", closeModal));
  body.append(controls);
}

function clearAutoTimer() {
  clearInterval(autoTimer);
  autoTimer = null;
}

function startAutoTimer() {
  if (!settings.autoPlay || autoTimer !== null || $("game-screen").hidden ||
      $("modal-host").childElementCount) return;
  autoTimer = window.setInterval(() => {
    if (!settings.autoPlay || $("game-screen").hidden) {
      clearAutoTimer();
      return;
    }
    if (isTyping) return;
    if (shouldWaitForVoicePlayback(settings.waitForVoice, recordedAudio.isVoicePlaying(),
        browserSpeech.isActive("speechSynthesis" in window ? window.speechSynthesis : null))) return;
    const node = activeRun?.injected || STORY[activeRun?.chapterIndex]?.nodes[activeRun?.nodeIndex];
    if (!node || node.type === "choice" || $("modal-host").childElementCount) return;
    advance();
  }, Math.max(1600, Number(settings.autoDelay) * 1000));
}

function setAutoPlayback(enabled) {
  settings.autoPlay = Boolean(enabled);
  $("auto-control").setAttribute("aria-pressed", String(settings.autoPlay));
  clearAutoTimer();
  if (settings.autoPlay) startAutoTimer();
  persistSettings();
}

function toggleAuto() {
  setAutoPlayback(!settings.autoPlay);
}

function skipRead() {
  if (isTyping) {
    const node = activeRun.injected || STORY[activeRun.chapterIndex].nodes[activeRun.nodeIndex];
    finishTyping(personalize(node.text));
    return;
  }
  fastForward(false);
}

function fastForward(allowUnread) {
  clearInterval(typingTimer);
  typingTimer = null;
  isTyping = false;
  let count = 0;
  while (count < 700 && !$("modal-host").childElementCount) {
    const chapterData = STORY[activeRun.chapterIndex];
    if (!chapterData) break;
    if (activeRun.nodeIndex === -1) activeRun.nodeIndex = 0;
    if (activeRun.nodeIndex >= chapterData.nodes.length) {
      finishChapter();
      break;
    }
    const node = activeRun.injected || chapterData.nodes[activeRun.nodeIndex];
    if (!node || node.type === "choice") break;
    const key = runNodeReadKey(activeRun);
    if (!allowUnread && !hasReadRunNode(key, node)) {
      confirmModal("遇到未讀內容", "跳過功能即將略過尚未讀過的台詞。", "繼續跳過", () => {
        fastForward(true);
      });
      break;
    }
    if (node.type === "line") recordNode(key, chapterData, node.speaker, personalize(node.text));
    if (node.type === "message") recordNode(key, chapterData, node.from === "你" ? "主角的 LINE" : "星野的 LINE", personalize(node.text), "message");
    renderedNodeKey = "";
    if (activeRun.injected) {
      activeRun.injected = null;
      activeRun.nodeIndex += 1;
    } else {
      activeRun.nodeIndex += 1;
    }
    normalizeRun();
    count += 1;
  }
  if (!$("modal-host").childElementCount) renderGame();
  if (!replayMode) persistProgress();
}

function maybeSkipRead() {
  skipRead();
}

function bindUI() {
  $("new-game").addEventListener("click", startNewGame);
  $("continue-game").addEventListener("click", continueGame);
  $("chapter-menu").addEventListener("click", openChapterMenu);
  $("memory-menu").addEventListener("click", openMemoryMenu);
  $("settings-menu").addEventListener("click", openSettings);
  $("stage").addEventListener("click", advance);
  $("dialog-box").addEventListener("click", advance);
  $("choice-panel").addEventListener("click", (event) => event.stopPropagation());
  $("auto-control").addEventListener("click", toggleAuto);
  $("skip-control").addEventListener("click", maybeSkipRead);
  $("history-control").addEventListener("click", openHistory);
  $("save-control").addEventListener("click", () => openSaveMenu("save"));
  $("pause-control").addEventListener("click", openPauseMenu);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if ($("modal-host").childElementCount) closeModal();
      else if (!$("game-screen").hidden) openPauseMenu();
      return;
    }
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      advance();
    } else if (event.key.toLowerCase() === "a") {
      toggleAuto();
    } else if (event.key.toLowerCase() === "h" && !$("game-screen").hidden) {
      openHistory();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") persistProgress();
  });
}

bindUI();
$("auto-control").setAttribute("aria-pressed", String(Boolean(settings.autoPlay)));
updateContinueButton();
showHome();
