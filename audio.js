(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var STORAGE_KEY = 'jogos_natal_audio_prefs_v1';
  var ctx = null;
  var soundEnabled = true;
  var voiceEnabled = true;

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (typeof parsed.soundEnabled === 'boolean') soundEnabled = parsed.soundEnabled;
        if (typeof parsed.voiceEnabled === 'boolean') voiceEnabled = parsed.voiceEnabled;
      }
    } catch (e) {
      // ignore storage errors
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ soundEnabled: soundEnabled, voiceEnabled: voiceEnabled })
      );
    } catch (e) {
      // ignore storage errors
    }
  }

  function ensureContext() {
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch (e) {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      try {
        ctx.resume();
      } catch (e) {
        // ignore
      }
    }
    return ctx;
  }

  function playTone(freq, startOffset, duration, type, volume, endFreq) {
    var audioCtx = ensureContext();
    if (!audioCtx || !soundEnabled) return;
    try {
      var now = audioCtx.currentTime + (startOffset || 0);
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {
      // ignore Web Audio glitches
    }
  }

  function playTick(progress) {
    if (!soundEnabled) return;
    var p = Math.max(0, Math.min(1, Number(progress) || 0));
    var freq = 340 + p * 260;
    playTone(freq, 0, 0.055, 'triangle', 0.075, freq * 1.08);
  }

  function playDraw() {
    if (!soundEnabled) return;
    // Celebratory warm ascending bell chord on reveal
    playTone(392.0, 0.0, 0.20, 'triangle', 0.14);
    playTone(523.25, 0.05, 0.28, 'triangle', 0.16);
    playTone(659.25, 0.11, 0.36, 'sine', 0.15);
    playTone(783.99, 0.17, 0.52, 'sine', 0.17);
    playTone(1046.5, 0.22, 0.62, 'sine', 0.12);
  }

  function playSelect() {
    if (!soundEnabled) return;
    playTone(520, 0, 0.07, 'sine', 0.08, 600);
  }

  function playCorrect() {
    if (!soundEnabled) return;
    // Cheerful upward C major arpeggio
    playTone(523.25, 0, 0.18, 'triangle', 0.15);
    playTone(659.25, 0.09, 0.20, 'triangle', 0.15);
    playTone(783.99, 0.18, 0.24, 'triangle', 0.16);
    playTone(1046.5, 0.28, 0.42, 'sine', 0.18);
  }

  function playWrong() {
    if (!soundEnabled) return;
    // Gentle low muted tone (never harsh)
    playTone(261.63, 0, 0.18, 'triangle', 0.12, 233.08);
    playTone(207.65, 0.14, 0.28, 'sine', 0.10, 185.0);
  }

  function playFanfare() {
    if (!soundEnabled) return;
    // Festive celebratory melody
    playTone(523.25, 0.0, 0.16, 'triangle', 0.15);
    playTone(523.25, 0.15, 0.12, 'triangle', 0.14);
    playTone(659.25, 0.26, 0.16, 'triangle', 0.15);
    playTone(783.99, 0.40, 0.24, 'triangle', 0.16);
    playTone(659.25, 0.62, 0.14, 'triangle', 0.14);
    playTone(1046.5, 0.74, 0.75, 'triangle', 0.18);
    playTone(783.99, 0.74, 0.75, 'sine', 0.11);
    playTone(523.25, 0.74, 0.75, 'sine', 0.10);
  }

  function getPtBrVoice() {
    try {
      if (!window.speechSynthesis || !window.speechSynthesis.getVoices) return null;
      var voices = window.speechSynthesis.getVoices();
      if (!voices || !voices.length) return null;
      var exact = null;
      var partial = null;
      for (var i = 0; i < voices.length; i++) {
        var lang = (voices[i].lang || '').toLowerCase();
        if (lang === 'pt-br' || lang === 'pt_br') {
          exact = voices[i];
          break;
        }
        if (!partial && lang.indexOf('pt') === 0) {
          partial = voices[i];
        }
      }
      return exact || partial || null;
    } catch (e) {
      return null;
    }
  }

  function stopSpeech() {
    try {
      if (window.speechSynthesis && window.speechSynthesis.cancel) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {
      // ignore
    }
  }

  function speak(text, options) {
    if (!voiceEnabled && !(options && options.force)) return;
    if (!text) return;
    try {
      if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
        return;
      }
      window.speechSynthesis.cancel();
      var utter = new window.SpeechSynthesisUtterance(String(text));
      utter.lang = 'pt-BR';
      utter.rate = (options && options.rate) || 0.96;
      utter.pitch = (options && options.pitch) || 1.0;
      var voice = getPtBrVoice();
      if (voice) utter.voice = voice;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      // fail silently if speech synthesis unavailable
    }
  }

  function isSoundEnabled() {
    return soundEnabled;
  }

  function setSoundEnabled(value) {
    soundEnabled = Boolean(value);
    savePrefs();
    return soundEnabled;
  }

  function toggleSound() {
    setSoundEnabled(!soundEnabled);
    if (soundEnabled) playSelect();
    return soundEnabled;
  }

  function isVoiceEnabled() {
    return voiceEnabled;
  }

  function setVoiceEnabled(value) {
    voiceEnabled = Boolean(value);
    if (!voiceEnabled) stopSpeech();
    savePrefs();
    return voiceEnabled;
  }

  function toggleVoice() {
    setVoiceEnabled(!voiceEnabled);
    return voiceEnabled;
  }

  loadPrefs();

  // Warm up voices list in browsers that load voices asynchronously
  try {
    if (window.speechSynthesis && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = function () {
        getPtBrVoice();
      };
    }
  } catch (e) {
    // ignore
  }

  window.JogosNatal.Audio = {
    playTick: playTick,
    playDraw: playDraw,
    playSelect: playSelect,
    playCorrect: playCorrect,
    playWrong: playWrong,
    playFanfare: playFanfare,
    speak: speak,
    stopSpeech: stopSpeech,
    isSoundEnabled: isSoundEnabled,
    setSoundEnabled: setSoundEnabled,
    toggleSound: toggleSound,
    isVoiceEnabled: isVoiceEnabled,
    setVoiceEnabled: setVoiceEnabled,
    toggleVoice: toggleVoice
  };
})();
