const volumeValue = (value) => Math.max(0, Math.min(1, Number(value) || 0));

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
  let music = null;
  let musicSource = "";
  let musicFailed = false;
  let musicGeneration = 0;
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
    music?.pause();
    music = null;
    musicSource = "";
    musicFailed = false;
  }

  function setMusic(source, volume) {
    const requested = typeof source === "string" ? source : "";
    if (!requested) {
      stopMusic();
      return false;
    }
    if (requested !== musicSource) {
      stopMusic();
      musicSource = requested;
      const generation = musicGeneration;
      try {
        const audio = createAudio(requested);
        music = audio;
        audio.loop = true;
        audio.volume = volumeValue(volume);
        let failed = false;
        const fail = () => {
          if (failed || generation !== musicGeneration || music !== audio) return;
          failed = true;
          musicFailed = true;
          audio.pause();
          onMusicUnavailable(requested);
        };
        audio.onerror = fail;
        if (audio.volume > 0) Promise.resolve(audio.play()).catch(fail);
      } catch {
        musicFailed = true;
        onMusicUnavailable(requested);
      }
    } else if (music) {
      const previousVolume = music.volume;
      music.volume = volumeValue(volume);
      if (music.volume === 0) music.pause();
      else if (previousVolume === 0 && !musicFailed) {
        const audio = music;
        const generation = musicGeneration;
        try {
          Promise.resolve(audio.play()).catch(() => {
            if (generation !== musicGeneration || music !== audio) return;
            musicFailed = true;
            onMusicUnavailable(requested);
          });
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
