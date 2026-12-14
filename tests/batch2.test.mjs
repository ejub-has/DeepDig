// Batch 2: Wide Bit side digging, first-visit layer banners, settings, music data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGameState } from '../src/systems/state.js';
import { loadSettings, DEFAULT_SETTINGS } from '../src/systems/settings.js';
import { STORAGE } from '../src/config.js';
import { SONGS, SONG_ORDER } from '../src/data/songs.js';
import { parseMelody, parseChord, noteToMidi, nextSong } from '../src/systems/music.js';
import { T } from '../src/data/tiles.js';
import { POD } from '../src/data/pod.js';
import { WORLD } from '../src/config.js';
import { flatWorld, run, memoryStore, NO_INPUT } from './helpers.mjs';

const S = WORLD.skyRows;
const right = { ...NO_INPUT, dirX: 1 };
const down = { ...NO_INPUT, down: true };

test('Wide Bit digging sideways clears the block above, never the one below (G-30)', () => {
  const w = flatWorld(); const s = newGameState(1); s.perks = { sharp: true, wide: true };
  const row = S + 2;
  for (const r of [S, S + 1, row]) w.set(20, r, T.AIR);
  s.pod.x = 20.5 - POD.width / 2; s.pod.y = row + 1 - POD.height - 1e-4;
  run(s, w, right, 0.8, 60);
  assert.equal(w.get(21, row), T.AIR, 'target dug');
  assert.equal(w.get(21, row - 1), T.AIR, 'block above cleared');
  assert.equal(w.get(21, row + 1), T.DIRT, 'block below kept');
});

test('layer banner fires only the first time a layer is reached (G-31)', () => {
  const w = flatWorld(); const s = newGameState(1);
  s.pod.x = 20.5 - POD.width / 2; s.pod.y = S - POD.height - 1e-4;
  const firsts = () => run(s, w, down, 1.2, 60).filter((e) => e.name === 'layer-entered').map((e) => e.data.first);
  assert.deepEqual(firsts(), [true]);
  // Back to the surface and down again: the layer is announced to the HUD but not as new.
  s.rt.layer = -1;
  assert.deepEqual(run(s, w, NO_INPUT, 0.05, 60).filter((e) => e.name === 'layer-entered').map((e) => e.data.first), [false]);
});

test('settings validate interface size and music fields (FR-UI-11, FR-AUD-05)', () => {
  const store = memoryStore();
  assert.equal(loadSettings(store).uiScale, DEFAULT_SETTINGS.uiScale);
  store.setItem(STORAGE.settings, JSON.stringify({ uiScale: 'large', music: 'orerush', musicVolume: 0.3 }));
  assert.deepEqual([loadSettings(store).uiScale, loadSettings(store).music, loadSettings(store).musicVolume], ['large', 'orerush', 0.3]);
  store.setItem(STORAGE.settings, JSON.stringify({ uiScale: 'huge', music: 'loud', musicVolume: 4 }));
  const bad = loadSettings(store);
  assert.deepEqual([bad.uiScale, bad.music, bad.musicVolume], ['medium', 'both', 0.5]);
});

test('every music bar adds up to 8 eighths and every chord parses (FR-AUD-05)', () => {
  for (const key of SONG_ORDER) {
    for (const [i, [chords, melody]] of SONGS[key].bars.entries()) {
      const total = parseMelody(melody).reduce((a, n) => a + n.len, 0);
      assert.equal(total, 8, `${key} bar ${i + 1}`);
      for (const c of chords.split(' ')) assert.ok(parseChord(c).tones.length === 4);
    }
  }
  assert.equal(noteToMidi('A4'), 69); assert.equal(noteToMidi('Bb4'), 70);
  assert.equal(nextSong('both', 'anthem'), 'orerush'); assert.equal(nextSong('both', 'orerush'), 'anthem');
  assert.equal(nextSong('anthem', 'anthem'), 'anthem');
  assert.equal(parseChord('Esus4').tones[1], 5); assert.equal(parseChord('A').root, 45);
});
