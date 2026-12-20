import test from "node:test";
import assert from "node:assert/strict";
import { formatSettingValue, normalizeTextSize } from "../src/settings.js";

test("setting labels keep seconds separate from percentage controls", () => {
  assert.equal(formatSettingValue("autoDelay", 4), "4 秒");
  assert.equal(formatSettingValue("music", 0.22), "22%");
  assert.equal(formatSettingValue("textSpeed", 38), "38");
});

test("dialog text-size presets normalize, label and clamp to three readable steps", () => {
  assert.equal(normalizeTextSize(-2), 0);
  assert.equal(normalizeTextSize(1.7), 2);
  assert.equal(normalizeTextSize(Number.NaN), 1);
  assert.equal(formatSettingValue("textSize", 0), "小");
  assert.equal(formatSettingValue("textSize", 1), "標準");
  assert.equal(formatSettingValue("textSize", 2), "大");
});
