import test from "node:test";
import assert from "node:assert/strict";
import { detectAudioFormat, validateVoiceImport } from "../scripts/import-voice.mjs";
import { validateVoiceManifest } from "../scripts/validate-voice-manifest.mjs";

test("voice manifest has unique ids and explicitly pending licensing metadata", async () => {
  assert.deepEqual(await validateVoiceManifest(), []);
  const { errors, manifest } = await validateVoiceImport();
  assert.deepEqual(errors, []);
  assert.equal(manifest.entries.length, 15);
  assert.ok(manifest.entries.every((entry) => entry.status === "planned"));
});

test("audio intake recognizes a WAV container signature", () => {
  const wav = Buffer.alloc(12);
  wav.write("RIFF", 0, "ascii");
  wav.write("WAVE", 8, "ascii");
  assert.equal(detectAudioFormat(wav), "wav");
});
