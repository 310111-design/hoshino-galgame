const volumeValue = (value) => Math.max(0, Math.min(1, Number(value) || 0));

function setTrackVolume(track, value) {
  const target = volumeValue(value);
  try {
    track.volume = target;
    return Number.isFinite(track.volume) && Math.abs(track.volume - target) < 0.01;
  } catch {
    return false;
  }
}

export function shouldWaitForVoicePlayback(waitEnabled, recordedActive, browserSpeechActive) {
  return Boolean(waitEnabled && (recordedActive || browserSpeechActive));
}

export function createSpeechTracker() {
  let generation = 0;
  let queued = false;
  return {
    speak(speechSynthesis, utterance) {
      const currentGeneration = ++generation;
      queued = true;
      const finish = () => {
        if (generation === currentGeneration) queued = false;
      };
      utterance.onstart = () => {
        if (generation === currentGeneration) queued = true;
      };
      utterance.onend = finish;
      utterance.onerror = finish;
      try {
        speechSynthesis.speak(utterance);
      } catch (error) {
        finish();
        throw error;
      }
    },
    cancel(speechSynthesis) {
      generation += 1;
      queued = false;
      speechSynthesis?.cancel?.();
    },
    isActive(speechSynthesis) {
      return queued || Boolean(speechSynthesis?.pending || speechSynthesis?.speaking);
    }
  };
}

export function voiceKeyFor(chapter, nodeIndex, injected, personalize = (text) => text) {
  let key = `${chapter.id}:${nodeIndex}`;
  if (injected) {
    const options = chapter.nodes[nodeIndex]?.options || [];
    const index = Number.isInteger(injected.optionIndex) ? injected.optionIndex :
      options.findIndex((option) => personalize(option.text) === injected.text);
    key += `:${index}`;
  }
  return key;
}

// Paths are supplied by the local build manifest, never by an API key at runtime.
export function createRecordedAudio({ createAudio = (src) => new Audio(src), onMusicUnavailable = () => {} } = {}) {
  const MUSIC_CROSSFADE_MS = 420;
  let music = null;
  let musicSource = "";
  let musicFailed = false;
  let musicGeneration = 0;
  const musicTracks = new Set();
  const musicFadeTimers = new Map();
  let voice = null;
  let voiceSource = "";
  let voiceGeneration = 0;
  let voicePlaying = false;
  const voicePreloads = new Map();

  function releasePreload(audio) {
    audio.pause?.();
    if (typeof audio.removeAttribute === "function") {
      audio.removeAttribute("src");
      audio.load?.();
    }
  }

  function preloadVoice(source) {
    const requested = typeof source === "string" ? source : "";
    if (!requested || (voice && requested === voiceSource) || voicePreloads.has(requested)) return false;
    try {
      const audio = createAudio(requested);
      audio.preload = "auto";
      audio.load?.();
      voicePreloads.set(requested, audio);
      while (voicePreloads.size > 3) {
        const [oldestSource, oldestAudio] = voicePreloads.entries().next().value;
        voicePreloads.delete(oldestSource);
        releasePreload(oldestAudio);
      }
      return true;
    } catch {
      return false;
    }
  }

  function clearVoicePreloads() {
    for (const audio of voicePreloads.values()) releasePreload(audio);
    voicePreloads.clear();
  }

  function stopMusic() {
    musicGeneration += 1;
    for (const timer of musicFadeTimers.values()) clearInterval(timer);
    musicFadeTimers.clear();
    for (const track of musicTracks) track.pause();
    musicTracks.clear();
    music = null;
    musicSource = "";
    musicFailed = false;
  }

  function fadeMusic(track, targetVolume, duration, onComplete = () => {}) {
    const existing = musicFadeTimers.get(track);
    if (existing) clearInterval(existing);
    musicFadeTimers.delete(track);
    const startVolume = volumeValue(track.volume);
    const target = volumeValue(targetVolume);
    if (duration <= 0 || startVolume === target) {
      setTrackVolume(track, target);
      onComplete();
      return;
    }
    const startedAt = Date.now();
    const timer = setInterval(() => {
      if (musicFadeTimers.get(track) !== timer) return;
      const progress = Math.min(1, (Date.now() - startedAt) / duration);
      if (!setTrackVolume(track, startVolume + (target - startVolume) * progress)) {
        clearInterval(timer);
        musicFadeTimers.delete(track);
        onComplete();
        return;
      }
      if (progress >= 1) {
        clearInterval(timer);
        musicFadeTimers.delete(track);
        onComplete();
      }
    }, 32);
    musicFadeTimers.set(track, timer);
  }

  function setMusic(source, volume) {
    const requested = typeof source === "string" ? source : "";
    if (!requested) {
      stopMusic();
      return false;
    }
    if (requested !== musicSource) {
      const previousTracks = [...musicTracks];
      musicGeneration += 1;
      musicSource = requested;
      musicFailed = false;
      const generation = musicGeneration;
      music = null;
      try {
        const audio = createAudio(requested);
        music = audio;
        musicTracks.add(audio);
        audio.loop = true;
        const targetVolume = volumeValue(volume);
        const hasAudiblePrevious = previousTracks.some((track) => !track.paused && volumeValue(track.volume) > 0);
        const newTrackSupportsFade = targetVolume > 0 && setTrackVolume(audio, 0);
        const oldTracksSupportFade = previousTracks.every((track) =>
          volumeValue(track.volume) === 0 || setTrackVolume(track, track.volume)
        );
        const crossfade = targetVolume > 0 && hasAudiblePrevious && newTrackSupportsFade && oldTracksSupportFade;
        if (!crossfade) setTrackVolume(audio, targetVolume);
        let failed = false;
        const fail = () => {
          if (failed || generation !== musicGeneration || music !== audio) return;
          failed = true;
          musicFailed = true;
          const timer = musicFadeTimers.get(audio);
          if (timer) clearInterval(timer);
          musicFadeTimers.delete(audio);
          musicTracks.delete(audio);
          audio.pause();
          onMusicUnavailable(requested);
        };
        audio.onerror = fail;
        if (targetVolume > 0) {
          Promise.resolve(audio.play()).catch(fail);
          if (!crossfade) {
          setTrackVolume(audio, targetVolume);
          } else {
            fadeMusic(audio, targetVolume, MUSIC_CROSSFADE_MS);
          }
        }
        previousTracks.forEach((track) => {
          if (!crossfade) {
            const timer = musicFadeTimers.get(track);
            if (timer) clearInterval(timer);
            musicFadeTimers.delete(track);
            track.pause();
            musicTracks.delete(track);
            return;
          }
          fadeMusic(track, 0, MUSIC_CROSSFADE_MS, () => {
            track.pause();
            musicTracks.delete(track);
          });
        });
      } catch {
        musicFailed = true;
        const failedTrack = music;
        if (failedTrack) {
          const timer = musicFadeTimers.get(failedTrack);
          if (timer) clearInterval(timer);
          musicFadeTimers.delete(failedTrack);
          failedTrack.pause();
          musicTracks.delete(failedTrack);
          music = null;
        }
        for (const track of previousTracks) {
          const timer = musicFadeTimers.get(track);
          if (timer) clearInterval(timer);
          musicFadeTimers.delete(track);
          track.pause();
          musicTracks.delete(track);
        }
        onMusicUnavailable(requested);
      }
    } else if (music) {
      const previousVolume = music.volume;
      const targetVolume = volumeValue(volume);
      const currentFade = musicFadeTimers.get(music);
      if (currentFade) clearInterval(currentFade);
      musicFadeTimers.delete(music);
      setTrackVolume(music, targetVolume);
      if (targetVolume === 0) music.pause();
      else if ((previousVolume === 0 || music.paused) && !musicFailed) {
        const audio = music;
        const generation = musicGeneration;
        try {
          setTrackVolume(audio, 0);
          Promise.resolve(audio.play()).catch(() => {
            if (generation !== musicGeneration || music !== audio) return;
            musicFailed = true;
            onMusicUnavailable(requested);
          });
          fadeMusic(audio, targetVolume, MUSIC_CROSSFADE_MS);
        } catch {
          musicFailed = true;
          onMusicUnavailable(requested);
        }
      }
    }
    return !musicFailed;
  }

  function stopVoice() {
    voiceGeneration += 1;
    voice?.pause();
    voice = null;
    voiceSource = "";
    voicePlaying = false;
  }

  function playVoice(source, volume, onUnavailable = () => {}) {
    stopVoice();
    if (!source) {
      onUnavailable();
      return;
    }
    const generation = voiceGeneration;
    try {
      const audio = voicePreloads.get(source) || createAudio(source);
      voicePreloads.delete(source);
      audio.preload = "auto";
      voice = audio;
      voiceSource = source;
      voicePlaying = true;
      audio.volume = volumeValue(volume);
      let failed = false;
      const fail = () => {
        if (failed || generation !== voiceGeneration || voice !== audio) return;
        failed = true;
        voicePlaying = false;
        audio.pause();
        onUnavailable();
      };
      audio.onerror = fail;
      audio.onended = () => {
        if (generation === voiceGeneration && voice === audio) voicePlaying = false;
      };
      Promise.resolve(audio.play()).catch(fail);
    } catch {
      if (generation === voiceGeneration) {
        voicePlaying = false;
        onUnavailable();
      }
    }
  }

  function setVoiceVolume(volume) {
    if (voice) voice.volume = volumeValue(volume);
  }

  return {
    setMusic,
    stopMusic,
    playVoice,
    stopVoice,
    preloadVoice,
    clearVoicePreloads,
    setVoiceVolume,
    isVoicePlaying: () => voicePlaying
  };
}
