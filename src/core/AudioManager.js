/**
 * Offline-safe procedural Web Audio SFX & Music manager.
 * Synthesizes crisp UI/RPG sounds AND a cozy looping Christmas music-box
 * melody with zero external MP3 dependencies (works offline & on Render).
 *
 * Persists mute, musicMute, and volume preferences in LocalStorage.
 */
const AUDIO_PREFS_KEY = 'larp_it_audio_prefs_v1';

// Cozy "Jingle Bells" chorus in C major (music-box celesta style)
const JINGLE_MELODY = [
  [659.25, 0.28], [659.25, 0.28], [659.25, 0.56],
  [659.25, 0.28], [659.25, 0.28], [659.25, 0.56],
  [659.25, 0.28], [783.99, 0.28], [523.25, 0.36], [587.33, 0.20], [659.25, 0.85],
  [0, 0.20],
  [698.46, 0.28], [698.46, 0.28], [698.46, 0.36], [698.46, 0.20],
  [698.46, 0.28], [659.25, 0.28], [659.25, 0.28], [659.25, 0.14], [659.25, 0.14],
  [659.25, 0.28], [587.33, 0.28], [587.33, 0.28], [659.25, 0.28], [587.33, 0.52], [783.99, 0.56],
  [0, 0.35]
];

export class AudioManager {
  constructor(eventBus = null) {
    this.events = eventBus;
    this.ctx = null;
    this.muted = false;
    this.musicMuted = false;
    this.volume = 0.55;
    this.musicTimer = null;
    this.musicIndex = 0;
    this.musicStarted = false;
    this.lastStepAt = 0;
    this.loadPreferences();
  }

  loadPreferences() {
    try {
      const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
      if (!raw) return;
      const prefs = JSON.parse(raw);
      if (typeof prefs.muted === 'boolean') this.muted = prefs.muted;
      if (typeof prefs.musicMuted === 'boolean') this.musicMuted = prefs.musicMuted;
      if (typeof prefs.volume === 'number') {
        this.volume = Math.max(0, Math.min(1, prefs.volume));
      }
    } catch {
      // Ignore storage errors
    }
  }

  savePreferences() {
    try {
      window.localStorage.setItem(
        AUDIO_PREFS_KEY,
        JSON.stringify({
          muted: this.muted,
          musicMuted: this.musicMuted,
          volume: this.volume
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  ensureContext() {
    if (this.muted || this.volume <= 0) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) this.stopMusic();
    else if (!this.musicMuted && this.musicStarted) this.startMusic();
    this.savePreferences();
    this.events?.emit('audio:changed', {
      muted: this.muted,
      musicMuted: this.musicMuted,
      volume: this.volume
    });
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setMusicMuted(musicMuted) {
    this.musicMuted = Boolean(musicMuted);
    if (this.musicMuted) this.stopMusic();
    else this.startMusic();
    this.savePreferences();
    this.events?.emit('audio:changed', {
      muted: this.muted,
      musicMuted: this.musicMuted,
      volume: this.volume
    });
  }

  toggleMusic() {
    this.setMusicMuted(!this.musicMuted);
    return this.musicMuted;
  }

  setVolume(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    this.volume = Math.max(0, Math.min(1, num));
    this.savePreferences();
    this.events?.emit('audio:changed', {
      muted: this.muted,
      musicMuted: this.musicMuted,
      volume: this.volume
    });
  }

  startMusic() {
    this.musicStarted = true;
    if (this.muted || this.musicMuted || this.musicTimer) return;

    const tick = () => {
      if (this.muted || this.musicMuted) {
        this.musicTimer = null;
        return;
      }
      const [freq, dur] = JINGLE_MELODY[this.musicIndex % JINGLE_MELODY.length];
      this.musicIndex += 1;

      if (freq > 0) {
        // Gentle music-box sparkle note + subtle octave shimmer
        this.playTone({ freq, duration: dur * 1.15, type: 'sine', gain: 0.055 });
        this.playTone({ freq: freq * 2, duration: dur * 0.65, type: 'triangle', gain: 0.018 });
      }

      this.musicTimer = window.setTimeout(tick, Math.round(dur * 1000));
    };

    tick();
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playTone({ freq = 440, endFreq = null, duration = 0.08, type = 'sine', gain = 0.2, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    const peak = Math.max(0.0001, gain * this.volume);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playUiClick() {
    this.playTone({ freq: 540, endFreq: 390, duration: 0.045, type: 'triangle', gain: 0.14 });
  }

  playPanelOpen() {
    this.playTone({ freq: 380, endFreq: 610, duration: 0.08, type: 'triangle', gain: 0.12 });
  }

  playStep() {
    const now = performance.now();
    if (now - this.lastStepAt < 280) return;
    this.lastStepAt = now;
    // Soft crisp winter snow crunch step
    this.playTone({ freq: 150 + Math.random() * 40, endFreq: 90, duration: 0.04, type: 'triangle', gain: 0.045 });
  }

  playNotification() {
    this.playTone({ freq: 523.25, duration: 0.12, type: 'triangle', gain: 0.16, delay: 0 });
    this.playTone({ freq: 783.99, duration: 0.18, type: 'triangle', gain: 0.15, delay: 0.08 });
  }

  playReward() {
    this.playTone({ freq: 523.25, duration: 0.11, type: 'triangle', gain: 0.16, delay: 0 });
    this.playTone({ freq: 659.25, duration: 0.11, type: 'triangle', gain: 0.16, delay: 0.07 });
    this.playTone({ freq: 783.99, duration: 0.14, type: 'triangle', gain: 0.16, delay: 0.14 });
    this.playTone({ freq: 1046.5, duration: 0.28, type: 'sine', gain: 0.18, delay: 0.21 });
  }

  playError() {
    this.playTone({ freq: 240, endFreq: 165, duration: 0.14, type: 'square', gain: 0.07 });
  }

  playDialogue() {
    this.playTone({ freq: 392, endFreq: 440, duration: 0.055, type: 'square', gain: 0.055 });
  }

  playTyping(role = 'ai') {
    const base = role === 'player' ? 620 : 410;
    this.playTone({ freq: base, duration: 0.035, type: 'triangle', gain: 0.08 });
  }

  playDoor() {
    this.playTone({ freq: 185, endFreq: 115, duration: 0.11, type: 'triangle', gain: 0.16 });
  }

  playInitSurge() {
    this.playTone({ freq: 120, endFreq: 540, duration: 0.85, type: 'sawtooth', gain: 0.08 });
    this.playTone({ freq: 240, endFreq: 720, duration: 0.85, type: 'triangle', gain: 0.1 });
  }

  playGlitch() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const duration = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 600 < 240 ? 1 : 0.25);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;

    const gain = ctx.createGain();
    gain.gain.value = 0.12 * this.volume;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + duration);
  }
}
