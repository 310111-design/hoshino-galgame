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
