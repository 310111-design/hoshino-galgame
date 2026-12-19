import test from "node:test";
import assert from "node:assert/strict";
import { imageDimensions, validateAssetManifest } from "../scripts/import-assets.mjs";

test("PNG dimensions are read from the header used by the art intake gate", () => {
  const png = Buffer.alloc(24);
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).copy(png, 0);
  png.writeUInt32BE(1920, 16);
  png.writeUInt32BE(1080, 20);
  assert.deepEqual(imageDimensions(png, ".png"), { width: 1920, height: 1080 });
});

test("art manifest paths, ids, statuses and import constraints are valid", async () => {
  const { errors, manifest } = await validateAssetManifest();
  assert.deepEqual(errors, []);
  assert.equal(manifest.assets.length, 4);
  assert.ok(manifest.assets.every((asset) => asset.status === "external_pending"));
});
