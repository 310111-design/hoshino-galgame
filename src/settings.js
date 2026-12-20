export function normalizeTextSize(value) {
  const size = Number(value);
  if (!Number.isFinite(size)) return 1;
  return Math.max(0, Math.min(2, Math.round(size)));
}

export function formatSettingValue(key, value) {
  if (key === "textSize") return ["小", "標準", "大"][normalizeTextSize(value)];
  if (key === "textSpeed") return String(value);
  if (key === "autoDelay") return `${Number(value)} 秒`;
  return `${Math.round(Number(value) * 100)}%`;
}
