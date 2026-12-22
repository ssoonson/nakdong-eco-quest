class ChiptuneSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.bgmMode = null;
    this.step = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopBgm();
    } else if (this.bgmMode) {
      const mode = this.bgmMode;
      this.bgmMode = null;
      this.playBgm(mode);
    }
  }

  tone(freq, duration = 0.1, type = 'square', volume = 0.08, delay = 0) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {}
  }

  playSfx(name) {
    this.unlock();
    if (this.muted || !this.ctx) return;
    switch (name) {
      case 'blip':
        this.tone(660, 0.06, 'square', 0.06);
        break;
      case 'confirm':
        this.tone(587, 0.07, 'square', 0.07, 0);
        this.tone(880, 0.1, 'square', 0.07, 0.06);
        break;
      case 'cancel':
        this.tone(330, 0.09, 'triangle', 0.08, 0);
        this.tone(220, 0.11, 'triangle', 0.08, 0.06);
        break;
      case 'care':
        this.tone(523, 0.08, 'triangle', 0.09, 0);
        this.tone(659, 0.08, 'triangle', 0.09, 0.08);
        this.tone(784, 0.14, 'triangle', 0.09, 0.16);
        break;
      case 'lure':
        this.tone(440, 0.07, 'square', 0.07, 0);
        this.tone(554, 0.09, 'square', 0.07, 0.07);
        break;
      case 'hurt':
        this.tone(220, 0.1, 'sawtooth', 0.08, 0);
        this.tone(155, 0.16, 'sawtooth', 0.08, 0.08);
        break;
      case 'shutter':
        this.tone(1200, 0.035, 'square', 0.08, 0);
        this.tone(780, 0.045, 'triangle', 0.09, 0.04);
        this.tone(1046, 0.12, 'triangle', 0.08, 0.11);
        break;
      case 'quiz_ok':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.11, 'square', 0.075, i * 0.07));
        break;
      case 'quiz_no':
        this.tone(260, 0.12, 'sawtooth', 0.07, 0);
        this.tone(195, 0.18, 'sawtooth', 0.07, 0.1);
        break;
      case 'fanfare':
        [523, 659, 784, 1046, 784, 1046].forEach((f, i) =>
          this.tone(f, i === 5 ? 0.35 : 0.12, 'square', 0.08, i * 0.11)
        );
        break;
      case 'success':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'square', 0.075, i * 0.09));
        break;
      case 'purify':
        [440, 554, 659, 880, 1108].forEach((f, i) => this.tone(f, 0.13, 'triangle', 0.09, i * 0.07));
        break;
      case 'warp':
        this.tone(392, 0.08, 'triangle', 0.07, 0);
        this.tone(523, 0.12, 'triangle', 0.07, 0.07);
        break;
      default:
        this.tone(520, 0.07, 'square', 0.06);
    }
  }

  playBgm(mode) {
    if (this.bgmMode === mode && this.bgmTimer) return;
    this.stopBgm();
    this.bgmMode = mode;
    if (this.muted) return;

    const melodies = {
      field: [523, 587, 659, 784, 659, 587, 523, 392, 440, 523, 587, 523, 440, 392, 440, 0],
      night: [392, 440, 494, 587, 494, 440, 392, 330, 349, 392, 440, 392, 330, 294, 330, 0],
      encounter: [330, 392, 440, 392, 494, 440, 392, 330, 349, 440, 523, 440, 494, 440, 392, 0],
      champion: [523, 523, 659, 784, 880, 784, 659, 587, 659, 784, 880, 1046, 880, 784, 659, 0]
    };
    const notes = melodies[mode] || melodies.field;
    const tempo = mode === 'encounter' || mode === 'champion' ? 230 : 340;
    this.step = 0;

    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const freq = notes[this.step % notes.length];
      if (freq > 0) {
        this.tone(freq, tempo / 1150, mode === 'encounter' || mode === 'champion' ? 'square' : 'triangle', 0.025);
      }
      this.step += 1;
    }, tempo);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const synth = new ChiptuneSynth();
