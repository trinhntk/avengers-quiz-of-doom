// ============================================================================
// audio.js — all sound generated with the Web Audio API (no external files)
// ============================================================================

class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicTempo = 520; // ms per step, lower = faster (boss phase 2)
    this.unlocked = false;
  }

  // Browsers require a user gesture before audio can start.
  unlock() {
    if (this.unlocked) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.8;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.22;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.55;
    this.sfxGain.connect(this.masterGain);

    this.unlocked = true;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : 0.8;
    }
    return this.muted;
  }

  _osc(type, freq, start, dur, gainNode, vol = 1, slideTo = null) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(slideTo, 1), start + dur);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(gainNode);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  _noise(start, dur, gainNode, vol = 0.5) {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * dur;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(gain);
    gain.connect(gainNode);
    src.start(start);
  }

  // ---- SFX ----------------------------------------------------------
  playClick() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._osc("square", 440, t, 0.06, this.sfxGain, 0.3);
  }

  playCorrect() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._osc("triangle", 523.25, t, 0.12, this.sfxGain, 0.4);
    this._osc("triangle", 659.25, t + 0.08, 0.12, this.sfxGain, 0.4);
    this._osc("triangle", 783.99, t + 0.16, 0.18, this.sfxGain, 0.45);
  }

  playWrong() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._osc("sawtooth", 180, t, 0.3, this.sfxGain, 0.35, 70);
  }

  playAttack(heroType) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    switch (heroType) {
      case "thor":
        this._noise(t, 0.35, this.sfxGain, 0.5);
        this._osc("sawtooth", 90, t, 0.4, this.sfxGain, 0.5, 30);
        break;
      case "ironman":
        this._osc("sawtooth", 1200, t, 0.25, this.sfxGain, 0.3, 300);
        break;
      case "captain":
        this._osc("square", 300, t, 0.2, this.sfxGain, 0.3, 500);
        break;
      default:
        this._osc("sine", 600, t, 0.2, this.sfxGain, 0.3, 900);
    }
  }

  playHit() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.15, this.sfxGain, 0.4);
    this._osc("square", 110, t, 0.15, this.sfxGain, 0.3, 50);
  }

  playVillainDown() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._osc("sawtooth", 300, t, 0.6, this.sfxGain, 0.4, 40);
    this._noise(t + 0.1, 0.5, this.sfxGain, 0.3);
  }

  playVictory() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => this._osc("triangle", f, t + i * 0.16, 0.3, this.sfxGain, 0.4));
  }

  playDefeat() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [392, 349.23, 293.66, 261.63];
    notes.forEach((f, i) => this._osc("sawtooth", f, t + i * 0.18, 0.3, this.sfxGain, 0.35));
  }

  // ---- Background music loop ----------------------------------------
  startMusic(fast = false) {
    if (!this.ctx) return;
    this.stopMusic();
    this.musicTempo = fast ? 300 : 520;
    this.musicStep = 0;
    const bassPattern = [55, 55, 82.5, 55, 65.4, 65.4, 82.5, 55];
    const tick = () => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const step = this.musicStep % bassPattern.length;
      this._osc("triangle", bassPattern[step], t, this.musicTempo / 1000 * 0.9, this.musicGain, 0.5);
      // simple synthesized "kick" every other step
      if (step % 2 === 0) this._noise(t, 0.05, this.musicGain, 0.25);
      this.musicStep++;
      this.musicTimer = setTimeout(tick, this.musicTempo);
    };
    tick();
  }

  setMusicFast(fast) {
    const newTempo = fast ? 300 : 520;
    if (newTempo !== this.musicTempo) {
      this.startMusic(fast);
    }
  }

  stopMusic() {
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audio = new AudioManager();
