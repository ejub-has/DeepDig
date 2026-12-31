// Lamp circle and its upgrade track (FR-LGT-03/04), and the contrast between the two themes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { podLight } from '../src/systems/lighting.js';
import { podStats, newGameState } from '../src/systems/state.js';
import { buyUpgrade } from '../src/systems/economy.js';
import { serialize, parseSave } from '../src/systems/save.js';
import { generateWorld } from '../src/systems/worldgen.js';
import { SONGS } from '../src/data/songs.js';
import { LIGHT } from '../src/data/light.js';
import { T } from '../src/data/tiles.js';
import { WORLD } from '../src/config.js';
import { flatWorld } from './helpers.mjs';

const R = WORLD.skyRows + 50;
const at = (L, c, r) => L.get(r * WORLD.cols + c) ?? 0;
const center = { x: 20.5, y: R + 0.5 };
const lampAt = (tier) => podStats({ ...newGameState(1).upgrades, lamp: tier }).lamp;

test('the lamp lights a circle around the pod, the same in every direction (FR-LGT-03)', () => {
  const w = flatWorld(T.STONE); w.set(20, R, T.AIR);
  const lamp = lampAt(1);
  const L = podLight(w, center, lamp);
  for (const d of [1, 2, 4]) {
    const v = [at(L, 20 + d, R), at(L, 20 - d, R), at(L, 20, R + d), at(L, 20, R - d)];
    assert.ok(v[0] > 0 && v.every((x) => Math.abs(x - v[0]) < 1e-9), `equal at ${d} tiles: ${v}`);
  }
  for (const i of L.keys()) {
    const c = i % WORLD.cols, r = Math.floor(i / WORLD.cols);
    assert.ok(Math.hypot(c - 20, r - R) < lamp.range, 'nothing outside the circle');
  }
  assert.ok(at(L, 20, R) > at(L, 21, R) && at(L, 21, R) > at(L, 23, R), 'fades outward');
});

test('rock in the way dims the lamp but keeps the circle (FR-LGT-03)', () => {
  const w = flatWorld(T.STONE);
  for (let c = 20; c < 30; c++) w.set(c, R, T.AIR);
  const L = podLight(w, center, lampAt(1));
  assert.ok(at(L, 17, R) > 0 && at(L, 17, R) < at(L, 23, R));
});

test('each lamp tier reaches further and shines brighter; off leaves a small glow (FR-LGT-04)', () => {
  const w = flatWorld(T.AIR);
  for (let t = 2; t <= 5; t++) {
    const a = lampAt(t - 1), b = lampAt(t);
    assert.ok(b.range > a.range && b.level > a.level && b.level <= LIGHT.max);
    assert.ok(podLight(w, center, b).size > podLight(w, center, a).size);
  }
  assert.ok(podLight(w, center, LIGHT.podGlow).size < podLight(w, center, lampAt(1)).size);
  const s = newGameState(1); s.cash = 120;
  assert.ok(buyUpgrade(s, 'lamp')); assert.equal(s.cash, 0); assert.equal(podStats(s.upgrades).lamp.range, 6.5);
});

test('the lamp tier saves, and older saves without one load at tier 1', () => {
  const { world } = generateWorld(7); const s = newGameState(7); s.upgrades.lamp = 3; s.upgrades.drill = 2;
  const data = JSON.parse(JSON.stringify(serialize(s, world, world)));
  assert.equal(parseSave(JSON.stringify(data)).state.upgrades.lamp, 3);
  delete data.upgrades.lamp;
  const old = parseSave(JSON.stringify(data));
  assert.equal(old.status, 'ok'); assert.equal(old.state.upgrades.lamp, 1); assert.equal(old.state.upgrades.drill, 2);
});

test('the two themes differ in tempo, key and every part of the band (FR-AUD-05)', () => {
  const { anthem: a, orerush: b } = SONGS;
  assert.ok(b.bpm / a.bpm > 1.4);
  assert.equal(a.bars[0][0], 'Dm'); assert.equal(b.bars[0][0], 'G');
  for (const k of ['swing', 'lead', 'double', 'bass', 'comp', 'drums']) assert.notEqual(a[k], b[k], k);
});
