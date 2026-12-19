// Sound: every effect is synthesised with WebAudio, so the game
// ships no audio files and makes no network request. Silent until
// the first key press or click (browsers demand a gesture).

export class Sound {
  constructor() {
    this.ctx = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 55;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);
      this.engineOsc.start();
    } catch {
      this.ctx = null;
    }
  }

  setEngine(throttle, speed) {
    if (!this.ctx || !this.engineOsc || this.muted) return;
    const target = 0.02 + (throttle / 100) * 0.05;
    this.engineGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.2);
    this.engineOsc.frequency.setTargetAtTime(
      46 + throttle * 0.55 + speed * 0.06,
      this.ctx.currentTime,
      0.2,
    );
  }

  blip(freq, dur = 0.12, type = 'sine', vol = 0.18) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + dur);
  }

  ring() {
    this.blip(880, 0.14);
    setTimeout(() => this.blip(1318, 0.2), 90);
  }

  checkpoint() {
    this.blip(660, 0.1);
    setTimeout(() => this.blip(990, 0.16), 80);
  }

  warning() {
    this.blip(220, 0.18, 'square', 0.12);
  }

  thud() {
    this.blip(90, 0.25, 'sine', 0.3);
    setTimeout(() => this.blip(60, 0.3, 'sine', 0.25), 120);
  }

  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.blip(f, 0.22), i * 130);
    });
  }
}
