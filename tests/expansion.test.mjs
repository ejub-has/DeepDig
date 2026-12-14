// Expansion v1.1 rules: perks, quotas, relics, heat, gas explosions, secrets, gadgets, elevators.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGameState } from '../src/systems/state.js';
import { perkPoints, buyPerk, perkBlocker } from '../src/systems/progression.js';
import { sellAll } from '../src/systems/economy.js';
import { buyItem, useItem, useBurst, buildStation, ride, stationHere } from '../src/systems/gadgets.js';
import { chestCoins } from '../src/systems/harvest.js';
import { T } from '../src/data/tiles.js';
import { POD } from '../src/data/pod.js';
import { WORLD } from '../src/config.js';
import { flatWorld, run, NO_INPUT } from './helpers.mjs';

const S = WORLD.skyRows;
const noop = () => {};
function standAt(s, c, row) { s.pod.x = c + 0.5 - POD.width / 2; s.pod.y = row - POD.height - 1e-4; }
const down = { ...NO_INPUT, down: true };

test('perk points follow lifetime blocks; branches need their first perk (FR-PRK-01/02)', () => {
  const s = newGameState(1);
  assert.equal(perkPoints(s), 0);
  s.stats.blocksMined = 130;
  assert.equal(perkPoints(s), 2);
  assert.equal(perkBlocker(s, 'wide'), 'needs Sharp Bit');
  assert.ok(buyPerk(s, 'sharp')); assert.ok(buyPerk(s, 'wide'));
  assert.equal(perkPoints(s), 0); assert.equal(buyPerk(s, 'lean'), false);
});

test('Sharp Bit digs dirt in 0.51 s; Lean Mix cuts fuel (FR-PRK-03)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S); s.perks = { sharp: true, lean: true };
  run(s, w, down, 0.48, 240); assert.equal(w.get(20, S), T.DIRT);
  run(s, w, down, 0.06, 240); assert.equal(w.get(20, S), T.AIR);
  assert.ok(Math.abs(40 - s.pod.fuel - 0.51 * 0.85) < 0.03, `fuel ${s.pod.fuel}`);
});

test('Wide Bit clears plain rock beside the dug tile, counts blocks', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S); s.perks = { sharp: true, wide: true };
  run(s, w, down, 0.6, 60);
  assert.equal(w.get(19, S), T.AIR); assert.equal(w.get(21, S), T.AIR);
  assert.equal(s.stats.blocksMined, 3);
});

test('double ore is seeded per tile, never random (FR-PRK-03, TC-12)', () => {
  const totals = [0, 1].map(() => {
    const w = flatWorld(T.COPPER); const s = newGameState(99); s.perks = { prospector: true, lucky: true }; s.upgrades.cargo = 5;
    standAt(s, 20, S); run(s, w, down, 12, 60); return s.pod.cargo.copper;
  });
  assert.equal(totals[0], totals[1]);
});

test('ore quota raises the sale price (FR-ACH-01)', () => {
  const s = newGameState(1); s.stats.ore.copper = 60; s.pod.cargo.copper = 10;
  assert.equal(sellAll(s).total, 110);
});

test('Diamond Tip lets a tier 1 drill cut stone (FR-RLC-02)', () => {
  const w = flatWorld(T.STONE); const s = newGameState(1); standAt(s, 20, S); s.relics.diamond = true;
  run(s, w, down, 1.5, 60); assert.equal(w.get(20, S), T.AIR);
});

test('heat drains hull below 260 m; Heat Sink halves; Cooling Coil stops it (FR-HAZ-06)', () => {
  const at = (setup) => { const w = flatWorld(T.HARDROCK); const s = newGameState(1); s.upgrades.hull = 5; s.pod.hull = 450; setup(s);
    const row = S + 300; w.set(20, row - 1, T.AIR); standAt(s, 20, row); run(s, w, NO_INPUT, 2, 60); return 450 - s.pod.hull; };
  assert.ok(Math.abs(at(() => {}) - 4) < 0.1);
  assert.ok(Math.abs(at((s) => { s.perks = { lean: true, heatsink: true }; }) - 2) < 0.1);
  assert.equal(at((s) => { s.relics.coil = true; }), 0);
});

test('gas explodes and clears the 3x3 of plain rock (FR-HAZ-07)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S); w.set(20, S, T.GAS);
  run(s, w, down, 0.7, 60);
  for (const [c, r] of [[19, S], [21, S], [19, S + 1], [20, S + 1], [21, S + 1]]) assert.equal(w.get(c, r), T.AIR);
});

test('chests pay by depth; relics unlock by layer (FR-SCR-02, FR-RLC-01)', () => {
  const w = flatWorld(T.HARDROCK); const s = newGameState(1); s.upgrades.drill = 5;
  const row = S + 150; w.set(20, row - 1, T.AIR); w.set(20, row, T.CHEST); w.set(20, row + 1, T.RELIC); standAt(s, 20, row);
  run(s, w, down, 1.5, 60);
  assert.equal(s.cash, chestCoins(row)); assert.equal(s.cash, 750);
  assert.equal(s.relics.diamond, true);
});

test('items: limits, repair, fuel, teleport, dynamite (FR-ITM-01)', () => {
  const w = flatWorld(T.HARDROCK); const s = newGameState(1); s.cash = 10000;
  for (let i = 0; i < 6; i++) buyItem(s, 'dynamite');
  assert.equal(s.items.dynamite, 5);
  buyItem(s, 'repair'); buyItem(s, 'fuelcan'); buyItem(s, 'teleport');
  const row = S + 50; w.set(20, row - 1, T.AIR); standAt(s, 20, row);
  s.pod.hull = 10; s.pod.fuel = 1;
  assert.equal(useItem(s, w, 'repair', noop), null); assert.equal(s.pod.hull, 60);
  assert.equal(useItem(s, w, 'fuelcan', noop), null); assert.equal(s.pod.fuel, 26);
  assert.equal(useItem(s, w, 'dynamite', noop), null);
  assert.equal(w.get(19, row), T.AIR); assert.equal(w.get(21, row - 2), T.AIR);
  s.pod.cargo.gold = 2;
  assert.equal(useItem(s, w, 'teleport', noop), null);
  assert.ok(s.pod.y < S); assert.equal(s.pod.cargo.gold, 2);
  assert.equal(useItem(s, w, 'teleport', noop), 'none-left');
});

test('Burst Drill needs the relic, respects tier, has a cooldown', () => {
  const w = flatWorld(T.HARDROCK); const s = newGameState(1);
  const row = S + 50; w.set(20, row - 1, T.AIR); standAt(s, 20, row);
  assert.equal(useBurst(s, w, noop), 'locked');
  s.relics.burst = true;
  assert.equal(useBurst(s, w, noop), null); assert.equal(w.get(20, row), T.HARDROCK);   // tier 1 cannot cut hardrock
  assert.equal(useBurst(s, w, noop), 'cooldown');
  s.upgrades.drill = 3; s.rt.burstCd = 0;
  assert.equal(useBurst(s, w, noop), null); assert.equal(w.get(20, row), T.AIR);
});

test('elevators: build once per layer from layer 3, ride both ways (FR-ELV-01/02)', () => {
  const w = flatWorld(T.STONE); const s = newGameState(1); s.cash = 700;
  const row = S + 120; w.set(20, row - 1, T.AIR); standAt(s, 20, row); run(s, w, NO_INPUT, 0.1, 60);
  assert.ok(buildStation(s)); assert.equal(s.cash, 100); assert.equal(buildStation(s), false);
  assert.equal(stationHere(s), 2);
  assert.ok(ride(s, 'surface')); assert.ok(s.pod.y < S);
  assert.ok(ride(s, 2)); assert.equal(stationHere(s), 2);
});
