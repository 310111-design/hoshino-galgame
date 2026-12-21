import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateRuntimeAssets } from "../scripts/validate-runtime-assets.mjs";

test("all packaged and referenced runtime images have matching provenance and files", async () => {
  assert.deepEqual(await validateRuntimeAssets(), []);
});

test("runtime asset check detects altered dimensions, hashes, duplicate ids and missing records", async () => {
  const manifest = JSON.parse(await readFile(new URL("../assets/runtime_manifest.json", import.meta.url), "utf8"));
  const changed = structuredClone(manifest);
  changed.assets[0].output_dimensions.width += 1;
  changed.assets[0].output_sha256 = "0".repeat(64);
  changed.assets[1].id = changed.assets[0].id;
  const removed = changed.assets.pop();
  const errors = await validateRuntimeAssets({ manifest: changed });
  assert.ok(errors.some((error) => error.includes("output dimensions do not match")));
  assert.ok(errors.some((error) => error.includes("output hash does not match")));
  assert.ok(errors.some((error) => error.includes("duplicate id")));
  assert.ok(errors.some((error) => error.includes(`packaged file missing from runtime manifest: ${removed.path}`)));
  assert.ok(errors.some((error) => error.includes(`image reference missing from runtime manifest: ${removed.path}`)));
});
