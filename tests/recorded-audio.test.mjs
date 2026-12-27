import test from "node:test";
import assert from "node:assert/strict";
import {
  createRecordedAudio,
  createSpeechTracker,
  shouldWaitForVoicePlayback,
  voiceKeyFor
} from "../src/recorded-audio.js";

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
        end() { this.onended?.(); },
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
  assert.equal(fake.tracks[0].paused, false);
  await new Promise((resolve) => setTimeout(resolve, 460));
  assert.equal(fake.tracks[0].paused, true);
  assert.equal(fake.tracks[1].volume, 0.4);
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

test("recorded voice remains active until its ended event", () => {
  const fake = fakeAudioFactory();
  const player = createRecordedAudio({ createAudio: fake.createAudio });
  player.playVoice("line.mp3", 0.5);
  assert.equal(player.isVoicePlaying(), true);
  fake.tracks[0].end();
  assert.equal(player.isVoicePlaying(), false);
});

test("browser speech stays active while queued and clears only on end or error", () => {
  const tracker = createSpeechTracker();
  const synthesis = {
    pending: false,
    speaking: false,
    speak(utterance) { this.utterance = utterance; },
    cancel() {}
  };
  const first = {};
  tracker.speak(synthesis, first);
  assert.equal(tracker.isActive(synthesis), true);
  synthesis.pending = true;
  assert.equal(tracker.isActive(synthesis), true);
  synthesis.pending = false;
  synthesis.speaking = true;
  first.onstart();
  assert.equal(tracker.isActive(synthesis), true);
  first.onend();
  synthesis.speaking = false;
  assert.equal(tracker.isActive(synthesis), false);

  const second = {};
  tracker.speak(synthesis, second);
  second.onerror();
  assert.equal(tracker.isActive(synthesis), false);
});

test("stale browser speech events cannot end a newer utterance", () => {
  const tracker = createSpeechTracker();
  const synthesis = { speak(utterance) { this.utterance = utterance; }, cancel() {} };
  const oldUtterance = {};
  const currentUtterance = {};
  tracker.speak(synthesis, oldUtterance);
  tracker.speak(synthesis, currentUtterance);
  oldUtterance.onend();
  assert.equal(tracker.isActive(synthesis), true);
  currentUtterance.onend();
  assert.equal(tracker.isActive(synthesis), false);
});

test("autoplay waits for recorded and browser speech until voice waiting is disabled", () => {
  assert.equal(shouldWaitForVoicePlayback(true, true, false), true);
  assert.equal(shouldWaitForVoicePlayback(true, false, true), true);
  assert.equal(shouldWaitForVoicePlayback(true, false, false), false);
  assert.equal(shouldWaitForVoicePlayback(false, true, true), false);
});

test("voice keys distinguish choice replies and recover option indices from older saves", () => {
  const chapter = { id: "prologue", nodes: [{ options: [{ text: "甲" }, { text: "乙" }] }] };
  assert.equal(voiceKeyFor(chapter, 3, null), "prologue:3");
  assert.equal(voiceKeyFor(chapter, 0, { optionIndex: 1, text: "乙" }), "prologue:0:1");
  assert.equal(voiceKeyFor(chapter, 0, { text: "乙" }), "prologue:0:1");
});
