import test from "node:test";
import assert from "node:assert/strict";
import { createRecordedAudio, voiceKeyFor } from "../src/recorded-audio.js";

function fakeAudioFactory() {
  const tracks = [];
  return {
    tracks,
    createAudio(source) {
      let reject;
      const track = {
        source, volume: 1, paused: false,
        play() { return new Promise((resolve, rejectPlay) => { reject = rejectPlay; }); },
        pause() { this.paused = true; },
        reject() { reject(new Error("audio unavailable")); }
      };
      tracks.push(track);
      return track;
    }
  };
}

test("background music switches without stale failures replacing the current track", async () => {
  const fake = fakeAudioFactory();
  const failed = [];
  const player = createRecordedAudio({ createAudio: fake.createAudio, onMusicUnavailable: (source) => failed.push(source) });
  assert.equal(player.setMusic(undefined, 0.3), false);
  assert.equal(fake.tracks.length, 0);
  assert.equal(player.setMusic("road.mp3", 0.3), true);
  assert.equal(player.setMusic("road.mp3", 0.6), true);
  assert.equal(fake.tracks.length, 1);
  assert.equal(fake.tracks[0].volume, 0.6);
  player.setMusic("sea.mp3", 0.4);
  assert.equal(fake.tracks[0].paused, true);
  fake.tracks[0].reject();
  await Promise.resolve();
  assert.deepEqual(failed, []);
  fake.tracks[1].reject();
  await Promise.resolve();
  assert.deepEqual(failed, ["sea.mp3"]);
  assert.equal(player.setMusic("sea.mp3", 0.4), false);
});

test("voice playback stops on a new line and falls back only for the current line", async () => {
  const fake = fakeAudioFactory();
  let fallbacks = 0;
  const player = createRecordedAudio({ createAudio: fake.createAudio });
  player.playVoice("first.mp3", 0.5, () => fallbacks++);
  assert.equal(player.isVoicePlaying(), true);
  player.playVoice("second.mp3", 0.8, () => fallbacks++);
  assert.equal(fake.tracks[0].paused, true);
  fake.tracks[0].reject();
  await Promise.resolve();
  assert.equal(fallbacks, 0);
  player.setVoiceVolume(0.3);
  assert.equal(fake.tracks[1].volume, 0.3);
  fake.tracks[1].reject();
  await Promise.resolve();
  assert.equal(fallbacks, 1);
  assert.equal(player.isVoicePlaying(), false);
  player.playVoice(null, 0.5, () => fallbacks++);
  assert.equal(fallbacks, 2);
});

test("voice keys distinguish choice replies and recover option indices from older saves", () => {
  const chapter = { id: "prologue", nodes: [{ options: [{ text: "甲" }, { text: "乙" }] }] };
  assert.equal(voiceKeyFor(chapter, 3, null), "prologue:3");
  assert.equal(voiceKeyFor(chapter, 0, { optionIndex: 1, text: "乙" }), "prologue:0:1");
  assert.equal(voiceKeyFor(chapter, 0, { text: "乙" }), "prologue:0:1");
});
