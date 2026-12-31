// Sound effects synthesized with the Web Audio API: original, tiny, no files to license (D-11).
// The audio context starts only after the first user input (FR-AUD-02).

const SFX = {
  dig: { type: 'square', f0: 90, f1: 60, dur: 0.07, gain: 0.10, noise: 0.5 },
  collect: { type: 'triangle', f0: 660, f1: 990, dur: 0.12, gain: 0.18 },
  sell: { type: 'triangle', f0: 880, f1: 1320, dur: 0.25, gain: 0.18, arp: [1, 1.25, 1.5] },
  buy: { type: 'sine', f0: 520, f1: 780, dur: 0.18, gain: 0.2, arp: [1, 1.5] },
  hurt: { type: 'sawtooth', f0: 220, f1: 70, dur: 0.25, gain: 0.2, noise: 0.4 },
  alarm: { type: 'square', f0: 880, f1: 660, dur: 0.35, gain: 0.12, arp: [1, 0.75, 1, 0.75] },
  layer: { type: 'sine', f0: 330, f1: 495, dur: 0.6, gain: 0.15, arp: [1, 1.26, 1.5] },
  jump: { type: 'square', f0: 260, f1: 520, dur: 0.12, gain: 0.08 },
  click: { type: 'sine', f0: 700, f1: 600, dur: 0.05, gain: 0.08 },
  deny: { type: 'square', f0: 160, f1: 120, dur: 0.15, gain: 0.1 },
  win: { type: 'triangle', f0: 523, f1: 1046, dur: 1.2, gain: 0.2, arp: [1, 1.25, 1.5, 2] },
};

export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.volume = 0.7;
    this.muted = false;
    this.thrust = null;
  }

  /** Call from a user-input handler; safe to call many times. */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.apply();
  }

  setVolume(v, muted) {
    this.volume = v;
    this.muted = muted;
    this.apply();
  }

  apply() {
    if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
  }

  /** Play a named effect; silently does nothing before unlock. */
  play(name) {
    const s = SFX[name];
    if (!s || !this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const steps = s.arp ?? [1];
    const stepDur = s.dur / steps.length;
    steps.forEach((mul, i) => this.tone(s, t0 + i * stepDur, stepDur, mul));
  }

  tone(s, start, dur, mul) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = s.type;
    osc.frequency.setValueAtTime(s.f0 * mul, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, s.f1 * mul), start + dur);
    g.gain.setValueAtTime(s.gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g).connect(this.master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
    if (s.noise) this.noise(start, dur, s.gain * s.noise);
  }

  noise(start, dur, gain) {
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.buffer = buf;
    src.connect(g).connect(this.master);
    src.start(start);
  }

  /** Continuous engine rumble while thrusting. */
  setThrust(on) {
    if (!this.ctx) return;
    if (on && !this.thrust) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 55;
      g.gain.value = 0;
      g.gain.setTargetAtTime(0.06, this.ctx.currentTime, 0.05);
      osc.connect(g).connect(this.master);
      osc.start();
      this.thrust = { osc, g };
    } else if (!on && this.thrust) {
      const { osc, g } = this.thrust;
      g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      osc.stop(this.ctx.currentTime + 0.3);
      this.thrust = null;
    }
  }
}
