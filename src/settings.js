export function formatSettingValue(key, value) {
  if (key === "textSpeed") return String(value);
  if (key === "autoDelay") return `${Number(value)} 秒`;
  return `${Math.round(Number(value) * 100)}%`;
}
