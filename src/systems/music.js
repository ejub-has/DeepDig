// Background music player (FR-AUD-05): plays the themes in data/songs.js with Web Audio
// oscillators, so there are no audio files to load or license (D-11). Bars are scheduled a
// little ahead of time; each start gets its own output bus so a stop can fade out cleanly.

import { SONGS, SONG_ORDER } from '../data/songs.js';

const LOOKAHEAD = 1.5;     // seconds of music kept scheduled ahead
const TICK_MS = 120;
const PASSES = 2;          // times a theme plays through before "both" switches to the other
const MIX = { lead: 0.07, bass: 0.10, comp: 0.022, kick: 0.16, snare: 0.05, hat: 0.018, bus: 0.55 };

const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY = {
  maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10],
  m6: [0, 3, 7, 9], 6: [0, 4, 7, 9], dim7: [0, 3, 6, 9],
};
const accidental = (a) => (a === '#' ? 1 : a === 'b' ? -1 : 0);

/** "F#5" → MIDI number. */
export function noteToMidi(name) {
  const m = /^([A-G])(#|b)?(\d)$/.exec(name);
  if (!m) throw new Error(`Bad note ${name}`);
  return 12 * (Number(m[3]) + 1) + PITCH[m[1]] + accidental(m[2]);
}

/** "Bbm6" → { root: MIDI note in octave 2, tones: semitones above the root }. */
export function parseChord(sym) {
  const m = /^([A-G])(#|b)?(.*)$/.exec(sym);
  const tones = m && QUALITY[m[3]];
  if (!tones) throw new Error(`Bad chord ${sym}`);
  return { root: 36 + ((PITCH[m[1]] + accidental(m[2]) + 12) % 12), tones };
}

/** A bar's melody as [{ midi | null, start, len }], in eighth notes. */
export function parseMelody(text) {
  let t = 0;
  return text.trim().split(/\s+/).map((tok) => {
    const [n, d] = tok.split(':');
    const ev = { midi: n === 'r' ? null : noteToMidi(n), start: t, len: Number(d) };
    t += ev.len;
    return ev;
  });
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** Which song follows: one theme on repeat, or both in turn. */
export function nextSong(choice, current) {
  if (choice === 'main' || choice === 'lamplight') return choice;
  const i = SONG_ORDER.indexOf(current);
  return SONG_ORDER[(i + 1) % SONG_ORDER.length];
}

export class Music {
  /** @param {import('./audio.js').Sound} sound shares its context and master volume */
  constructor(sound) {
    this.sound = sound;
    this.choice = 'off';
    this.volume = 0.5;
    this.bus = null;
    this.timer = null;
  }

  /** Apply the music settings; safe to call before audio is unlocked and as often as needed. */
  configure(choice, volume) {
    const changed = choice !== this.choice;
    this.choice = choice;
    this.volume = volume;
    if (this.bus) this.bus.gain.setTargetAtTime(volume * MIX.bus, this.sound.ctx.currentTime, 0.05);
    if (changed || !this.timer) this.restart();
  }

  restart() {
    this.stop();
    const { ctx } = this.sound;
    if (!ctx || this.choice === 'off') return;
    this.bus = ctx.createGain();
    this.bus.gain.value = this.volume * MIX.bus;
    this.bus.connect(this.sound.master);
    if (!this.pulse) this.pulse = makePulse(ctx, 0.25);
    if (!this.noiseBuf) this.noiseBuf = makeNoise(ctx);
    this.song = this.choice === 'both' ? SONG_ORDER[0] : this.choice;
    this.bar = 0;
    this.pass = 0;
    this.nextBar = ctx.currentTime + 0.15;
    this.timer = setInterval(() => this.tick(), TICK_MS);
    this.tick();
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.bus) {
      const old = this.bus;
      const now = this.sound.ctx.currentTime;
      old.gain.cancelScheduledValues(now);
      old.gain.setTargetAtTime(0, now, 0.08);
      setTimeout(() => old.disconnect(), 600);
      this.bus = null;
    }
  }

  tick() {
    const { ctx } = this.sound;
    if (!ctx || !this.bus) return;
    if (this.nextBar < ctx.currentTime) this.nextBar = ctx.currentTime + 0.05;  // fell behind (tab hidden)
    while (this.nextBar < ctx.currentTime + LOOKAHEAD) {
      const song = SONGS[this.song];
      this.nextBar += this.playBar(song, song.bars[this.bar], this.nextBar);
      this.bar += 1;
      if (this.bar >= song.bars.length) {
        this.bar = 0;
        this.pass += 1;
        if (this.pass >= PASSES) { this.pass = 0; this.song = nextSong(this.choice, this.song); }
      }
    }
  }

  /** Schedule one bar at time t0. @returns {number} the bar's length in seconds */
  playBar(song, [chordText, melodyText], t0) {
    const beat = 60 / song.bpm;
    const at = (e) => t0 + Math.floor(e / 2) * beat + (e % 2 ? beat * song.swing : 0);

    for (const n of parseMelody(melodyText)) {
      if (n.midi !== null) this.voice(song.lead, hz(n.midi), at(n.start), at(n.start + n.len) - 0.02, MIX.lead);
    }
    const chords = chordText.split(' ').map(parseChord);
    const span = 8 / chords.length;
    chords.forEach((c, i) => {
      // Walking bass: root, third, fifth, seventh on the beats (root and fifth for a half bar).
      const walk = span === 8 ? [0, c.tones[1], 7, c.tones[3]] : [0, 7];
      walk.forEach((st, b) => { const e = i * span + b * 2; this.voice('triangle', hz(c.root + 12 + st), at(e), at(e + 2) - 0.03, MIX.bass); });
      // Off-beat chord stabs, the bounce of town music.
      for (const e of span === 8 ? [3, 7] : [3]) {
        for (const st of c.tones) this.voice('square', hz(c.root + 24 + st), at(i * span + e), at(i * span + e) + 0.11, MIX.comp);
      }
    });
    for (let e = 0; e < 8; e++) {
      if (e % 4 === 0) this.kick(at(e));
      if (e % 4 === 2) this.hit(at(e), 0.09, 1800, MIX.snare, 'bandpass');
      this.hit(at(e), 0.03, 7000, MIX.hat * (e % 2 ? 0.7 : 1), 'highpass');
    }
    return beat * 4;
  }

  voice(type, freq, start, end, gain) {
    const { ctx } = this.sound;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    if (type === 'pulse25') osc.setPeriodicWave(this.pulse); else osc.type = type;
    osc.frequency.value = freq;
    const len = Math.max(0.04, end - start);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.01);
    g.gain.setTargetAtTime(gain * 0.6, start + 0.03, 0.12);
    g.gain.setTargetAtTime(0, start + len, 0.03);
    osc.connect(g).connect(this.bus);
    osc.start(start);
    osc.stop(start + len + 0.2);
  }

  kick(t) {
    const { ctx } = this.sound;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(MIX.kick, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g).connect(this.bus);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  hit(t, dur, freq, gain, type) {
    const { ctx } = this.sound;
    const src = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.buffer = this.noiseBuf;
    f.type = type;
    f.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.bus);
    src.start(t);
    src.stop(t + dur + 0.02);
  }
}

/** A 25% pulse wave, the classic handheld-console lead. */
function makePulse(ctx, duty) {
  const n = 32;
  const real = new Float32Array(n), imag = new Float32Array(n);
  for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
  return ctx.createPeriodicWave(real, imag);
}

function makeNoise(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
