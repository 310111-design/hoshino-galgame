import test from "node:test";
import assert from "node:assert/strict";
import { formatSettingValue } from "../src/settings.js";

test("setting labels keep seconds separate from percentage controls", () => {
  assert.equal(formatSettingValue("autoDelay", 4), "4 秒");
  assert.equal(formatSettingValue("music", 0.22), "22%");
  assert.equal(formatSettingValue("textSpeed", 38), "38");
});
