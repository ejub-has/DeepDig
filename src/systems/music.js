// Background music player (FR-AUD-05): plays the themes in data/songs.js with Web Audio
// oscillators, so there are no audio files to load or license (D-11). Bars are scheduled a
// little ahead of time; each start gets its own output bus so a stop can fade out cleanly.

import { SONGS, SONG_ORDER } from '../data/songs.js';

const LOOKAHEAD = 1.5;     // seconds of music kept scheduled ahead
const TICK_MS = 120;
const PASSES = 2;          // times a theme plays through before "both" switches to the other
const MIX = { lead: 0.07, low: 0.035, bass: 0.10, roll: 0.03, chuck: 0.02, power: 0.016, kick: 0.18, snare: 0.06, hat: 0.016, anvil: 0.05, bus: 0.9 };

const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY = {
  maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10],
  m6: [0, 3, 7, 9], 6: [0, 4, 7, 9], dim7: [0, 3, 6, 9],
  '': [0, 4, 7, 12], m: [0, 3, 7, 12], sus4: [0, 5, 7, 12],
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
  const tones = m && Object.hasOwn(QUALITY, m[3]) ? QUALITY[m[3]] : null;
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
  if (SONG_ORDER.includes(choice)) return choice;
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
    if (!this.waves) this.waves = { pulse25: makePulse(ctx, 0.25), pulse12: makePulse(ctx, 0.125) };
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
      if (n.midi === null) continue;
      const end = at(n.start + n.len) - 0.02;
      this.voice(song.lead, hz(n.midi), at(n.start), end, MIX.lead * (song.pluck ? 1.25 : 1), song.pluck);
      if (song.double) this.voice('triangle', hz(n.midi - 12), at(n.start), end, MIX.low);
    }
    const chords = chordText.split(' ').map(parseChord);
    const span = 8 / chords.length;
    chords.forEach((c, i) => {
      const e0 = i * span;
      if (song.bass === 'drive') {
        // Pumping eighth-note bass with octave jumps: the engine of a mining anthem.
        const pump = [0, 0, 12, 0, 7, 0, 12, 0];
        for (let e = 0; e < span; e++) this.voice('triangle', hz(c.root + 12 + pump[e]), at(e0 + e), at(e0 + e + 1) - 0.02, MIX.bass);
      } else {
        // Boom-chuck bass: the root, then the fifth below it, on the two main beats.
        for (let e = e0; e < e0 + span; e += 4) this.voice('triangle', hz(c.root + (e > e0 ? 7 : 12)), at(e), at(e + 2), MIX.bass * 1.2);
      }
      if (song.comp === 'power') {
        // Held power chord (root, fifth, octave) under the whole chord.
        for (const st of [0, 7, 12]) this.voice('square', hz(c.root + 24 + st), at(e0), at(e0 + span) - 0.05, MIX.power);
      } else {
        // Banjo-style roll: chord tones picked one per eighth note, with a short chord on the "chuck".
        const roll = [0, 2, 3, 1, 2, 3, 0, 2];
        for (let e = e0; e < e0 + span; e++) {
          this.voice('pulse12', hz(c.root + 24 + c.tones[roll[e]]), at(e), at(e + 1), MIX.roll, true);
          if (e % 4 === 2) for (const st of c.tones.slice(0, 3)) this.voice('square', hz(c.root + 24 + st), at(e), at(e) + 0.05, MIX.chuck, true);
        }
      }
    });
    for (let e = 0; e < 8; e++) {
      if (song.drums === 'stomp') {
        if (e % 2 === 0) this.kick(at(e));
        if (e % 4 === 2) this.hit(at(e), 0.14, 1800, MIX.snare, 'bandpass');
        this.hit(at(e), 0.03, 7000, MIX.hat * (e % 2 ? 0.7 : 1), 'highpass');
        if (e % 4 === 3) this.anvil(at(e));   // pickaxe on rock
      } else {
        // Train beat: brushed snare on every eighth, accented on the "chuck", like wheels on rails.
        if (e % 4 === 0) this.kick(at(e), 0.6);
        this.hit(at(e), e % 4 === 2 ? 0.09 : 0.04, 3200, MIX.snare * (e % 4 === 2 ? 0.9 : 0.35), 'bandpass');
      }
    }
    return beat * 4;
  }

  /** One note. A plucked note dies away at once; a held one settles and sustains. */
  voice(type, freq, start, end, gain, pluck = false) {
    const { ctx } = this.sound;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    if (this.waves[type]) osc.setPeriodicWave(this.waves[type]); else osc.type = type;
    osc.frequency.value = freq;
    const len = Math.max(0.04, end - start);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + (pluck ? 0.004 : 0.01));
    g.gain.setTargetAtTime(pluck ? 0 : gain * 0.6, start + (pluck ? 0.01 : 0.03), 0.12);
    g.gain.setTargetAtTime(0, start + len, 0.03);
    osc.connect(g).connect(this.bus);
    osc.start(start);
    osc.stop(start + len + 0.2);
  }

  kick(t, level = 1) {
    const { ctx } = this.sound;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(MIX.kick * level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g).connect(this.bus);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  /** A short metallic clink: two inharmonic sine partials that ring briefly. */
  anvil(t) {
    const { ctx } = this.sound;
    for (const [f, g0] of [[2637, 1], [3950, 0.6]]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = f;
      g.gain.setValueAtTime(MIX.anvil * g0, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(g).connect(this.bus);
      osc.start(t);
      osc.stop(t + 0.2);
    }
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
