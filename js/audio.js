/**
 * Procedural Web Audio API Sound Effects for Switch Network (Puzzle G0020).
 * Zero external audio dependencies; respects mute toggle.
 */

export class AudioFeedback {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, duration = 0.08, type = 'sine', volume = 0.08, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playToggle() {
    this.playTone(520, 0.09, 'triangle', 0.09, 780);
  }

  playLocked() {
    this.playTone(170, 0.14, 'sawtooth', 0.07, 120);
  }

  playWin() {
    this.playTone(523.25, 0.12, 'sine', 0.09);
    setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.09), 90);
    setTimeout(() => this.playTone(783.99, 0.22, 'sine', 0.1), 180);
  }

  playFail() {
    this.playTone(240, 0.18, 'sawtooth', 0.08, 95);
    setTimeout(() => this.playTone(140, 0.25, 'sawtooth', 0.08, 70), 140);
  }
}
