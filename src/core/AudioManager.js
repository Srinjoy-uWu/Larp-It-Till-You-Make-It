/**
 * Offline-safe procedural Web Audio SFX manager.
 * Synthesizes crisp UI, cinematic Prologue, and retro RPG sounds without
 * external audio dependencies or risk of broken asset URLs on Render.
 *
 * Persists mute & volume preferences in LocalStorage.
 */
const AUDIO_PREFS_KEY = 'larp_it_audio_prefs_v1';

export class AudioManager {
  constructor(eventBus = null) {
    this.events = eventBus;
    this.ctx = null;
    this.muted = false;
    this.volume = 0.55;
    this.loadPreferences();
  }

  loadPreferences() {
    try {
      const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
      if (!raw) return;
      const prefs = JSON.parse(raw);
      if (typeof prefs.muted === 'boolean') this.muted = prefs.muted;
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
        JSON.stringify({ muted: this.muted, volume: this.volume })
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
    this.savePreferences();
    this.events?.emit('audio:changed', { muted: this.muted, volume: this.volume });
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setVolume(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    this.volume = Math.max(0, Math.min(1, num));
    this.savePreferences();
    this.events?.emit('audio:changed', { muted: this.muted, volume: this.volume });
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
    g.gain.linearRampToValueAtTime(peak, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playUiClick() {
    this.playTone({ freq: 520, endFreq: 380, duration: 0.05, type: 'triangle', gain: 0.14 });
  }

  playNotification() {
    this.playTone({ freq: 523.25, duration: 0.12, type: 'triangle', gain: 0.18, delay: 0 });
    this.playTone({ freq: 783.99, duration: 0.18, type: 'triangle', gain: 0.16, delay: 0.08 });
  }

  playDialogue() {
    this.playTone({ freq: 392, endFreq: 440, duration: 0.055, type: 'square', gain: 0.06 });
  }

  playTyping(role = 'ai') {
    const base = role === 'player' ? 620 : 410;
    this.playTone({ freq: base, duration: 0.035, type: 'triangle', gain: 0.08 });
  }

  playDoor() {
    this.playTone({ freq: 180, endFreq: 110, duration: 0.11, type: 'triangle', gain: 0.18 });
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
