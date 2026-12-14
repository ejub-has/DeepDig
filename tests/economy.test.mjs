// FR-ECO-02..05, -08 and the PT-06 free-fuel guard.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGameState, podStats } from '../src/systems/state.js';
import { sellAll, buyFuel, buyRepair, buyUpgrade, upgradeOffer, grantFreeFuel, unitCost } from '../src/systems/economy.js';
import { TRACKS, UPGRADES } from '../src/data/upgrades.js';

test('selling 3 copper and 1 iron adds 55 (FR-ECO-02)', () => {
  const s = newGameState(1); s.pod.cargo.copper = 3; s.pod.cargo.iron = 1;
  const sale = sellAll(s);
  assert.equal(sale.total, 55); assert.equal(s.cash, 55); assert.equal(s.pod.cargo.copper, 0);
  assert.equal(sale.lines.length, 2);
});

test('refuel is limited by capacity and by cash, rounded up (FR-ECO-03)', () => {
  const s = newGameState(1); s.pod.fuel = 10; s.cash = 1000;
  const p = buyFuel(s); assert.equal(s.pod.fuel, 40); assert.equal(p.cost, 15); assert.equal(s.cash, 985);
  s.pod.fuel = 0; s.cash = 7; buyFuel(s);
  assert.equal(s.pod.fuel, 14); assert.equal(s.cash, 0);
  s.pod.fuel = 39.3; s.cash = 5; buyFuel(s); assert.equal(s.cash, 4); // 0.7 units -> 0.35 -> 1 coin
});

test('repair has the same limits (FR-ECO-04)', () => {
  const s = newGameState(1); s.pod.hull = 50; s.cash = 10;
  buyRepair(s); assert.equal(s.pod.hull, 70); assert.equal(s.cash, 0);
  s.cash = 100; buyRepair(s, 10); assert.equal(s.pod.hull, 80); assert.equal(s.cash, 95);
});

test('every track can be bought through all tiers (FR-ECO-05)', () => {
  const s = newGameState(1); s.cash = 100000;
  for (const t of TRACKS) {
    for (let tier = 2; tier <= 5; tier++) assert.ok(buyUpgrade(s, t));
    assert.equal(s.upgrades[t], 5);
    assert.ok(upgradeOffer(s, t).maxed); assert.equal(buyUpgrade(s, t), false);
  }
  const spent = TRACKS.reduce((n, t) => n + UPGRADES[t].tiers.reduce((m, x) => m + x.cost, 0), 0);
  assert.equal(s.cash, 100000 - spent);
  assert.equal(podStats(s.upgrades).cargoMax, 50);
});

test('unaffordable upgrade is refused and cash unchanged', () => {
  const s = newGameState(1); s.cash = 100;
  assert.equal(upgradeOffer(s, 'drill').affordable, false);
  assert.equal(buyUpgrade(s, 'drill'), false); assert.equal(s.cash, 100);
});

test('cash stays a whole number >= 0 (FR-ECO-08)', () => {
  const s = newGameState(1);
  for (let i = 0; i < 200; i++) {
    s.cash = Math.floor(Math.random() * 50); s.pod.fuel = Math.random() * 40; s.pod.hull = Math.random() * 100;
    buyFuel(s, Math.random() * 30); buyRepair(s, Math.random() * 30);
    assert.ok(Number.isInteger(s.cash) && s.cash >= 0);
  }
  assert.equal(unitCost(3, 0.5), 2);
});

test('broke at base with an empty tank gets free fuel (PT-06)', () => {
  const s = newGameState(1); s.cash = 0; s.pod.fuel = 0;
  assert.equal(grantFreeFuel(s), 10); assert.equal(s.pod.fuel, 10);
  const r = newGameState(1); r.cash = 500; r.pod.fuel = 0;
  assert.equal(grantFreeFuel(r), 0);
});
