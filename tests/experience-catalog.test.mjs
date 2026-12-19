import test from "node:test";
import assert from "node:assert/strict";
import { validateExperienceCatalog } from "../scripts/validate-experience.mjs";

test("every indexed experience card has required fields, a unique id and reusable scope", async () => {
  assert.deepEqual(await validateExperienceCatalog(), []);
});
