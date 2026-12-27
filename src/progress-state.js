function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function mergeStoredValue(fallback, saved, key = "") {
  if (key === "injected") {
    return isRecord(saved) && saved.type === "line" &&
      typeof saved.text === "string" && typeof saved.speaker === "string"
      ? structuredClone(saved)
      : null;
  }
  if (Array.isArray(fallback)) {
    if (!Array.isArray(saved)) return structuredClone(fallback);
    if (key === "history") {
      return saved.filter((entry) => isRecord(entry) &&
        typeof entry.text === "string" && typeof entry.speaker === "string" &&
        typeof entry.chapter === "string");
    }
    return saved.filter((entry) => typeof entry === "string");
  }
  if (isRecord(fallback)) {
    if (!isRecord(saved)) return structuredClone(fallback);
    const keys = Object.keys(fallback);
    if (!keys.length) return structuredClone(saved);
    return Object.fromEntries(keys.map((field) => [
      field,
      Object.prototype.hasOwnProperty.call(saved, field)
        ? mergeStoredValue(fallback[field], saved[field], field)
        : structuredClone(fallback[field])
    ]));
  }
  if (fallback === null) return saved === null || isRecord(saved) ? structuredClone(saved) : null;
  if (key === "chapterIndex") return Number.isInteger(saved) && saved >= 0 ? saved : fallback;
  if (key === "nodeIndex") return Number.isInteger(saved) && saved >= -1 ? saved : fallback;
  if (typeof fallback === "number") return Number.isFinite(saved) ? saved : fallback;
  return typeof saved === typeof fallback ? saved : structuredClone(fallback);
}

export function readStoredState(getStorage, key, fallback) {
  try {
    const raw = getStorage().getItem(key);
    return {
      ok: true,
      value: raw ? mergeStoredValue(fallback, JSON.parse(raw)) : structuredClone(fallback)
    };
  } catch {
    return { ok: false, value: structuredClone(fallback) };
  }
}

export function writeStoredState(getStorage, key, value) {
  try {
    getStorage().setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function persistMainRun(progress, activeRun, replayMode, writeProgress) {
  if (replayMode) return false;
  progress.mainRun = activeRun;
  return writeProgress(progress);
}

export function createSaveSlot(chapter, activeRun, savedAt, replayMode) {
  if (replayMode) return null;
  return {
    label: chapter.title,
    date: chapter.date,
    savedAt,
    run: structuredClone(activeRun)
  };
}

export function restoreSaveSlot(progress, slot) {
  if (!isRecord(slot?.run) || !Number.isInteger(slot.run.chapterIndex) || slot.run.chapterIndex < 0 ||
      !Number.isInteger(slot.run.nodeIndex) || slot.run.nodeIndex < -1 || !Array.isArray(slot.run.history)) return null;
  progress.mainRun = structuredClone(slot.run);
  return progress.mainRun;
}
