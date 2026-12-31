// Pod color (FR-VIS-02) and the music choices without "Both" (FR-AUD-05).
import test from 'node:test';
import assert from 'node:assert/strict';
import { newGameState } from '../src/systems/state.js';
import { buyPaint } from '../src/systems/economy.js';
import { serialize, parseSave } from '../src/systems/save.js';
import { generateWorld } from '../src/systems/worldgen.js';
import { loadSettings, MUSIC_CHOICES, DEFAULT_SETTINGS } from '../src/systems/settings.js';
import { SONGS } from '../src/data/songs.js';
import { STORAGE } from '../src/config.js';
import { memoryStore } from './helpers.mjs';

test('a new game starts in the chosen color; an unknown one falls back to purple', () => {
  assert.equal(newGameState(1, 'red').paint, 'red');
  assert.equal(newGameState(1).paint, 'purple');
  assert.equal(newGameState(1, 'constructor').paint, 'purple');
});

test('repainting costs 1,000 and needs a different color and enough cash', () => {
  const s = newGameState(1, 'red'); s.cash = 999;
  assert.equal(buyPaint(s, 'blue'), false); assert.deepEqual([s.cash, s.paint], [999, 'red']);
  s.cash = 1500;
  assert.equal(buyPaint(s, 'red'), false); assert.equal(buyPaint(s, 'plaid'), false); assert.equal(s.cash, 1500);
  assert.equal(buyPaint(s, 'blue'), true); assert.deepEqual([s.cash, s.paint], [500, 'blue']);
});

test('the color saves; older or odd saves load in purple', () => {
  const { world } = generateWorld(7);
  const data = JSON.parse(JSON.stringify(serialize(newGameState(7, 'green'), world, world)));
  const load = (d) => parseSave(JSON.stringify(d));
  assert.equal(load(data).state.paint, 'green');
  for (const paint of [undefined, 5, 'nope', '__proto__']) {
    const r = load({ ...data, paint }); assert.equal(r.status, 'ok'); assert.equal(r.state.paint, 'purple');
  }
});

test('music offers each theme or off; a stored "both" becomes the default theme', () => {
  assert.deepEqual([...MUSIC_CHOICES], [...Object.keys(SONGS), 'off']);
  const store = memoryStore(); store.setItem(STORAGE.settings, JSON.stringify({ music: 'both', volume: 0.3 }));
  const s = loadSettings(store);
  assert.equal(s.music, DEFAULT_SETTINGS.music); assert.ok(s.music in SONGS); assert.equal(s.volume, 0.3);
});
