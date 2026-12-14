// FR-SAV-03/04, NFR-SEC-04, NFR-REL-02: round trip, corruption, blocked storage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld } from '../src/systems/worldgen.js';
import { newGameState } from '../src/systems/state.js';
import { saveGame, loadGame, parseSave, serialize, storageSet } from '../src/systems/save.js';
import { loadSettings, saveSettings } from '../src/systems/settings.js';
import { STORAGE } from '../src/config.js';
import { T } from '../src/data/tiles.js';
import { memoryStore } from './helpers.mjs';

function game() {
  const { world: generated } = generateWorld(777);
  const world = generated.clone();
  const s = newGameState(777);
  world.set(20, 30, T.AIR); world.set(21, 31, T.AIR);
  Object.assign(s, { cash: 1234 }); s.pod.fuel = 12.5; s.pod.cargo.iron = 3; s.upgrades.drill = 3;
  s.stats.rescues = 2; s.flags.hints.dig = true;
  return { s, world, generated };
}

test('round trip restores the full state and the dug tiles (FR-SAV-03)', () => {
  const store = memoryStore(); const { s, world, generated } = game();
  const res = saveGame(s, world, generated, store);
  assert.ok(res.ok);
  const raw = store.getItem(STORAGE.save);
  assert.ok(raw.length < 8000, `save is ${raw.length} bytes`);
  const back = loadGame(store);
  assert.equal(back.status, 'ok');
  assert.deepEqual(Buffer.from(back.world.tiles), Buffer.from(world.tiles));
  const { rt: _a, ...a } = back.state; const { rt: _b, ...b } = s;
  assert.deepEqual({ ...a, pod: { ...a.pod, vx: 0, vy: 0 } }, { ...b, pod: { ...b.pod, vx: 0, vy: 0 } });
});

test('corrupt data never throws, keeps a backup (FR-SAV-04)', () => {
  for (const bad of ['{nope', '[]', '"x"', '{"version":1}', 'null1', '9'.repeat(70000)]) {
    const store = memoryStore(); store.setItem(STORAGE.save, bad);
    const res = loadGame(store);
    assert.equal(res.status, 'invalid', bad.slice(0, 20));
    assert.ok(store.getItem(STORAGE.backup) !== null);
  }
});

test('hand-edited values out of range are rejected (NFR-SEC-04)', () => {
  const { s, world, generated } = game();
  const base = serialize(s, world, generated);
  const cases = [
    (d) => { d.cash = -5; }, (d) => { d.cash = 1.5; }, (d) => { d.upgrades.drill = 6; },
    (d) => { d.pod.x = 999; }, (d) => { d.pod.fuel = 1e6; }, (d) => { d.pod.cargo.gold = 99; },
    (d) => { d.version = 2; }, (d) => { d.seed = 'x'; }, (d) => { d.changes = 'AAAA'; },
    (d) => { d.flags.hints = null; }, (d) => { d.stats.ore = {}; },
  ];
  for (const mutate of cases) {
    const d = structuredClone(base); mutate(d);
    assert.equal(parseSave(JSON.stringify(d)).status, 'invalid', mutate.toString());
  }
});

test('blocked storage: save reports failure, load reports none, no throw (NFR-REL-02)', () => {
  const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } };
  const { s, world, generated } = game();
  assert.equal(saveGame(s, world, generated, blocked).ok, false);
  assert.equal(loadGame(blocked).status, 'none');
  assert.equal(storageSet('k', 'v', undefined), false);
});

test('settings fall back to defaults field by field', () => {
  const store = memoryStore();
  store.setItem(STORAGE.settings, '{"volume":7,"muted":true,"shake":"no"}');
  const st = loadSettings(store);
  assert.equal(st.volume, 0.7); assert.equal(st.muted, true); assert.equal(st.shake, true);
  assert.ok(saveSettings(st, store));
});
