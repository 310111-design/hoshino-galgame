export function readStoredState(getStorage, key, fallback) {
  try {
    const raw = getStorage().getItem(key);
    return {
      ok: true,
      value: raw ? { ...structuredClone(fallback), ...JSON.parse(raw) } : structuredClone(fallback)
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
  if (!slot?.run) return null;
  progress.mainRun = structuredClone(slot.run);
  return progress.mainRun;
}
