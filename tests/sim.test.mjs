// FR-PLY, FR-DIG, FR-HAZ, FR-ECO-06/07 and NFR-PERF-02/03 checked headless at several frame rates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGameState, podStats } from '../src/systems/state.js';
import { T } from '../src/data/tiles.js';
import { POD } from '../src/data/pod.js';
import { WORLD } from '../src/config.js';
import { flatWorld, run, NO_INPUT } from './helpers.mjs';
import { advance } from '../src/systems/sim.js';

const S = WORLD.skyRows;
function standAt(state, c, row) { state.pod.x = c + 0.5 - POD.width / 2; state.pod.y = row - POD.height - 1e-4; }
function airWorld() { const w = flatWorld(T.AIR); for (let c = 0; c < 64; c++) w.set(c, 300, T.DIRT); return w; }

test('horizontal speed is 5 m/s within 5% (FR-PLY-01)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S);
  const x0 = s.pod.x; run(s, w, { ...NO_INPUT, dirX: 1 }, 2, 60);
  assert.ok(Math.abs((s.pod.x - x0) / 2 - 5) / 5 < 0.05);
});

test('same distance in 5 s at 30, 60 and 144 fps within 2% (NFR-PERF-02)', () => {
  const d = [30, 60, 144].map((fps) => {
    const w = airWorld(); const s = newGameState(1); s.pod.x = 5; s.pod.y = 20;
    run(s, w, { ...NO_INPUT, dirX: 1 }, 5, fps); return [s.pod.x, s.pod.y];
  });
  for (const [x, y] of d) {
    assert.ok(Math.abs(x - d[1][0]) / d[1][0] < 0.02);
    assert.ok(Math.abs(y - d[1][1]) / d[1][1] < 0.02);
  }
});

test('falls to terminal velocity and stays there (FR-PLY-02)', () => {
  const w = airWorld(); const s = newGameState(1); s.pod.y = 10;
  run(s, w, NO_INPUT, 1.5, 60);
  assert.equal(s.pod.vy, POD.terminalSpeed);
  run(s, w, NO_INPUT, 0.5, 60);
  assert.equal(s.pod.vy, POD.terminalSpeed);
});

test('never tunnels: stops on first solid tile at 30 and 144 fps (FR-PLY-04)', () => {
  for (const fps of [30, 144]) {
    const w = airWorld(); const s = newGameState(1); s.pod.y = 10; s.pod.hull = 1e6;
    run(s, w, NO_INPUT, 30, fps);
    assert.ok(Math.abs(s.pod.y + POD.height - 300) < 0.01, `fps ${fps}: y=${s.pod.y}`);
  }
});

test('a 10 s stall is capped to 50 ms (NFR-PERF-03)', () => {
  const w = airWorld(); const s = newGameState(1); s.pod.y = 10;
  advance(s, w, NO_INPUT, 10, () => {});
  assert.ok(s.pod.y - 10 < 0.05);
});

test('thrust uses fuel at the engine rate; no fuel, no lift (FR-PLY-03)', () => {
  const w = airWorld(); const s = newGameState(1); s.pod.y = 200;
  const f0 = s.pod.fuel; run(s, w, { ...NO_INPUT, thrust: true }, 2, 60);
  assert.ok(Math.abs(f0 - s.pod.fuel - 2 * podStats(s.upgrades).thrustFuel) < 0.05);
  assert.ok(s.pod.y < 200);
  s.pod.fuel = 0; s.pod.vy = 0; const y0 = s.pod.y;
  run(s, w, { ...NO_INPUT, thrust: true }, 1, 60);
  assert.ok(s.pod.y > y0);
});

test('dirt takes 0.6 s at base drill and becomes air (FR-DIG-01, -03)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S + 3); w.set(20, S + 2, T.AIR);
  for (let r = S; r < S + 3; r++) w.set(20, r, T.AIR);
  run(s, w, NO_INPUT, 0.2, 60);
  run(s, w, { ...NO_INPUT, down: true }, 0.55, 60);
  assert.equal(w.get(20, S + 3), T.DIRT);
  run(s, w, { ...NO_INPUT, down: true }, 0.1, 60);
  assert.equal(w.get(20, S + 3), T.AIR);
});

test('a half-dug tile keeps its progress after letting go (FR-DIG-08)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S);
  run(s, w, { ...NO_INPUT, down: true }, 0.4, 60);
  run(s, w, NO_INPUT, 0.1, 60);
  assert.ok(Math.abs(s.damage[`20,${S}`] - 0.4 / 0.6) < 0.05, `remembered ${s.damage[`20,${S}`]}`);
  run(s, w, { ...NO_INPUT, down: true }, 0.25, 60);
  assert.equal(w.get(20, S), T.AIR, 'finished in the remaining 0.2 s');
  assert.equal(s.damage[`20,${S}`], undefined, 'forgotten once dug');
});

test('digging 10 dirt tiles costs 6 fuel within 5% (FR-DIG-04)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S);
  const f0 = s.pod.fuel;
  let dug = 0; const emit = (n) => { if (n === 'tile-changed') dug++; };
  while (dug < 10) advance(s, w, { ...NO_INPUT, down: true }, 1 / 60, emit);
  assert.ok(Math.abs(f0 - s.pod.fuel - 6) / 6 < 0.05, `used ${f0 - s.pod.fuel}`);
});

test('stone needs drill tier 2 and says so (FR-DIG-02)', () => {
  const w = flatWorld(T.STONE); const s = newGameState(1); standAt(s, 20, S);
  const ev = run(s, w, { ...NO_INPUT, down: true }, 3, 60);
  assert.equal(w.get(20, S), T.STONE);
  assert.ok(ev.some((e) => e.name === 'notice' && e.data.key === 'drill-weak'));
  s.upgrades.drill = 2; run(s, w, { ...NO_INPUT, down: true }, 1.2, 60);
  assert.equal(w.get(20, S), T.AIR);
});

test('ore fills cargo up to capacity, then is lost with a notice (FR-DIG-05, -06)', () => {
  const w = flatWorld(T.COPPER); const s = newGameState(1); standAt(s, 20, S);
  const ev = run(s, w, { ...NO_INPUT, down: true }, 12, 60);
  assert.equal(s.pod.cargo.copper, podStats(s.upgrades).cargoMax);
  assert.ok(ev.some((e) => e.name === 'notice' && e.data.key === 'cargo-full'));
});

test('side digging works to the left after walking into the wall', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S + 1);
  for (let c = 20; c < 26; c++) w.set(c, S, T.AIR);
  w.set(18, S, T.COPPER);
  run(s, w, { ...NO_INPUT, dirX: -1 }, 1.2, 60);
  assert.equal(w.get(19, S), T.AIR);
  run(s, w, { ...NO_INPUT, dirX: -1 }, 1.2, 60);
  assert.equal(w.get(18, S), T.AIR);
  assert.equal(s.pod.cargo.copper, 1);
});

test('side digging removes the wall tile', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S + 1);
  for (let c = 15; c < 21; c++) w.set(c, S, T.AIR);
  run(s, w, { ...NO_INPUT, dirX: 1 }, 1.0, 60);
  assert.equal(w.get(21, S), T.AIR);
});

test('rescue from a sealed pocket at 80 m with no fuel (FR-ECO-06, PT-06)', () => {
  const w = flatWorld(T.HARDROCK); const s = newGameState(1); s.cash = 1000;
  const row = S + 80; w.set(20, row, T.AIR); standAt(s, 20, row + 1);
  s.pod.fuel = 0; s.pod.cargo.gold = 3;
  run(s, w, { ...NO_INPUT, rescue: true }, 3.2, 60);
  assert.ok(s.pod.y < S, 'back at the surface');
  assert.equal(s.pod.cargo.gold, 0);
  assert.equal(s.cash, 950);
});

test('lava hurts 20/s; two hits in 0.5 s are one event (FR-HAZ-01, -04)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S + 1);
  w.set(20, S, T.AIR); w.set(21, S, T.LAVA);
  const ev = run(s, w, { ...NO_INPUT, dirX: 1 }, 2, 60);
  assert.ok(Math.abs(100 - s.pod.hull - 40) <= 10, `hull ${s.pod.hull}`);
  assert.ok(ev.filter((e) => e.name === 'pod-damaged').length <= 5);
});

test('gas pocket bursts once for 30 and leaves air (FR-HAZ-02)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S); w.set(20, S, T.GAS);
  run(s, w, { ...NO_INPUT, down: true }, 0.7, 60);
  assert.equal(w.get(20, S), T.AIR);
  assert.equal(s.pod.hull, 70);
});

test('destruction: cargo lost, 10% cash once, full hull at base (FR-ECO-07)', () => {
  const w = flatWorld(); const s = newGameState(1); s.cash = 999; standAt(s, 20, S + 1);
  w.set(20, S, T.AIR); w.set(21, S, T.LAVA); s.pod.hull = 5; s.pod.cargo.iron = 2;
  const ev = run(s, w, { ...NO_INPUT, dirX: 1 }, 0.2, 60);
  assert.equal(ev.filter((e) => e.name === 'pod-destroyed').length, 1);
  assert.equal(s.cash, 900); assert.equal(s.pod.cargo.iron, 0);
  assert.equal(s.pod.hull, 100); assert.ok(Number.isInteger(s.cash));
});

test('fall from 30 m costs 20 hull (FR-PLY-06)', () => {
  const w = airWorld(); const s = newGameState(1); s.relics.coil = true; s.pod.y = 300 - 30 - POD.height;
  run(s, w, NO_INPUT, 4, 60);
  assert.equal(s.pod.hull, 80);
});
