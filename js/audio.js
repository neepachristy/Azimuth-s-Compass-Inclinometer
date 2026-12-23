(() => {
  "use strict";

  const AUDIO_STORAGE_KEY = "azimuth_inclinometer_audio_v1";

  /**
   * Per-level procedural nautical music themes (5 distinct scales, tempos, & basslines).
   */
  const LEVEL_THEMES = [
    // Level 1: Calm Harbor (D Dorian, gentle 84 BPM)
    {
      bpm: 84,
      wave: "sine",
      bassWave: "triangle",
      rootHz: 146.83, // D3
      intervals: [0, 3, 7, 10, 14, 10, 7, 3],
      bassPattern: [0, 0, -5, -5, -2, -2, 0, -5],
    },
    // Level 2: Divided Currents (E Minor, flowing 96 BPM)
    {
      bpm: 96,
      wave: "triangle",
      bassWave: "triangle",
      rootHz: 164.81, // E3
      intervals: [0, 3, 7, 12, 10, 7, 5, 3],
      bassPattern: [0, -5, 0, 2, -2, -5, 0, -7],
    },
    // Level 3: Narrow Passages (C Phrygian, tense 106 BPM)
    {
      bpm: 106,
      wave: "triangle",
      bassWave: "sawtooth",
      rootHz: 130.81, // C3
      intervals: [0, 1, 7, 8, 12, 8, 7, 1],
      bassPattern: [0, 0, 1, 0, -2, -2, 1, -4],
    },
    // Level 4: Forked Tides (A Harmonic Minor, driving 116 BPM)
    {
      bpm: 116,
      wave: "sawtooth",
      bassWave: "triangle",
      rootHz: 110.0, // A2
      intervals: [0, 3, 7, 11, 12, 11, 7, 3],
      bassPattern: [0, 7, 3, 7, -4, 3, -5, 2],
    },
    // Level 5: Chart 05: Tempest Crown (G Diminished/Minor, urgent 128 BPM)
    {
      bpm: 128,
      wave: "sawtooth",
      bassWave: "sawtooth",
      rootHz: 98.0, // G2
      intervals: [0, 3, 6, 10, 12, 10, 6, 3],
      bassPattern: [0, 0, 6, 0, -2, 5, -5, 3],
    },
  ];

  function midiOffsetToHz(rootHz, semitones) {
    return rootHz * Math.pow(2, semitones / 12);
  }

  class NauticalAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.duckGain = null;
      this.sfxGain = null;

      this.settings = this._loadSettings();
      this.started = false;
      this.currentLevelIndex = 0;
      this.stepIndex = 0;
      this._schedulerTimer = null;
      this._isDucked = false;
    }

    _loadSettings() {
      const defaults = {
        musicEnabled: true,
        sfxEnabled: true,
        musicVolume: 0.45,
        sfxVolume: 0.65,
        muted: false,
      };
      try {
        const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          musicEnabled: parsed.musicEnabled !== false,
          sfxEnabled: parsed.sfxEnabled !== false,
          musicVolume:
            typeof parsed.musicVolume === "number"
              ? Math.max(0, Math.min(1, parsed.musicVolume))
              : defaults.musicVolume,
          sfxVolume:
            typeof parsed.sfxVolume === "number"
              ? Math.max(0, Math.min(1, parsed.sfxVolume))
              : defaults.sfxVolume,
          muted: Boolean(parsed.muted),
        };
      } catch (_) {
        return defaults;
      }
    }

    _saveSettings() {
      try {
        window.localStorage.setItem(
          AUDIO_STORAGE_KEY,
          JSON.stringify(this.settings)
        );
      } catch (_) {
        // Ignore storage errors
      }
    }

    unlock() {
      if (this.started) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.duckGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.duckGain);
      this.duckGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.started = true;
      this._applyVolumes();
      this._startMusicLoop();
    }

    _applyVolumes() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const masterVal = this.settings.muted ? 0 : 1;
      const musicVal = this.settings.musicEnabled ? this.settings.musicVolume : 0;
      const sfxVal = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;
      const duckVal = this._isDucked ? 0.28 : 1.0;

      this.masterGain.gain.setTargetAtTime(masterVal, now, 0.03);
      this.musicGain.gain.setTargetAtTime(musicVal, now, 0.05);
      this.duckGain.gain.setTargetAtTime(duckVal, now, 0.14);
      this.sfxGain.gain.setTargetAtTime(sfxVal, now, 0.03);
    }

    setMusicEnabled(enabled) {
      this.settings.musicEnabled = Boolean(enabled);
      this._saveSettings();
      this._applyVolumes();
    }

    setSfxEnabled(enabled) {
      this.settings.sfxEnabled = Boolean(enabled);
      this._saveSettings();
      this._applyVolumes();
    }

    setMusicVolume(vol) {
      this.settings.musicVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      this._saveSettings();
      this._applyVolumes();
    }

    setSfxVolume(vol) {
      this.settings.sfxVolume = Math.max(0, Math.min(1, Number(vol) || 0));
      this._saveSettings();
      this._applyVolumes();
    }

    setMuted(muted) {
      this.settings.muted = Boolean(muted);
      this._saveSettings();
      this._applyVolumes();
    }

    setLevel(levelIndex) {
      const idx = Math.max(0, Math.min(LEVEL_THEMES.length - 1, levelIndex));
      if (this.currentLevelIndex !== idx) {
        this.currentLevelIndex = idx;
        this.stepIndex = 0;
        if (this._schedulerTimer) {
          clearInterval(this._schedulerTimer);
          this._schedulerTimer = null;
          if (this.started) this._startMusicLoop();
        }
      }
    }

    setTempestEyeDucking(active) {
      const next = Boolean(active);
      if (this._isDucked !== next) {
        this._isDucked = next;
        this._applyVolumes();
      }
    }

    _startMusicLoop() {
      if (this._schedulerTimer) clearInterval(this._schedulerTimer);
      const theme = LEVEL_THEMES[this.currentLevelIndex] || LEVEL_THEMES[0];
      const stepMs = (60 / theme.bpm / 2) * 1000;

      this._schedulerTimer = setInterval(() => {
        if (!this.ctx || this.ctx.state !== "running") return;
        if (this.settings.muted || !this.settings.musicEnabled) return;
        this._playMusicStep(theme);
      }, stepMs);
    }

    _playMusicStep(theme) {
      const now = this.ctx.currentTime;
      const step = this.stepIndex % theme.intervals.length;
      this.stepIndex += 1;

      // Melody arpeggio note
      const leadFreq = midiOffsetToHz(theme.rootHz * 2, theme.intervals[step]);
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = theme.wave;
      osc.frequency.setValueAtTime(leadFreq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(this._isDucked ? 520 : 1250, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.11, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 0.30);

      // Bass pulse on even steps
      if (step % 2 === 0) {
        const bassFreq = midiOffsetToHz(theme.rootHz, theme.bassPattern[step]);
        const bassOsc = this.ctx.createOscillator();
        const bassEnv = this.ctx.createGain();
        bassOsc.type = theme.bassWave;
        bassOsc.frequency.setValueAtTime(bassFreq, now);

        bassEnv.gain.setValueAtTime(0.0001, now);
        bassEnv.gain.linearRampToValueAtTime(0.16, now + 0.015);
        bassEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

        bassOsc.connect(bassEnv);
        bassEnv.connect(this.musicGain);
        bassOsc.start(now);
        bassOsc.stop(now + 0.45);
      }
    }

    _playTone({ freq, endFreq, duration = 0.14, type = "sine", gain = 0.22 }) {
      if (!this.ctx || !this.settings.sfxEnabled || this.settings.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(env);
      env.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playBranchSelect() {
      this._playTone({ freq: 420, endFreq: 560, duration: 0.09, type: "triangle", gain: 0.18 });
    }

    playTargetCollect() {
      this._playTone({ freq: 523.25, endFreq: 783.99, duration: 0.18, type: "sine", gain: 0.25 });
    }

    playCollision() {
      this._playTone({ freq: 150, endFreq: 48, duration: 0.26, type: "sawtooth", gain: 0.30 });
    }

    playWarning() {
      this._playTone({ freq: 660, endFreq: 440, duration: 0.16, type: "square", gain: 0.14 });
    }

    playCapsize() {
      this._playTone({ freq: 220, endFreq: 55, duration: 0.45, type: "sawtooth", gain: 0.32 });
    }

    playRecover() {
      this._playTone({ freq: 280, endFreq: 520, duration: 0.24, type: "triangle", gain: 0.22 });
    }

    playComplete() {
      this._playTone({ freq: 392, endFreq: 523.25, duration: 0.22, type: "triangle", gain: 0.24 });
      setTimeout(() => {
        this._playTone({ freq: 523.25, endFreq: 783.99, duration: 0.32, type: "triangle", gain: 0.26 });
      }, 140);
    }
  }

  window.nauticalAudio = new NauticalAudioEngine();
})();
