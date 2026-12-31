// Batch 3: dig memory, free jump, fossil spread, fuel canisters, light and darkness.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGameState, podStats } from '../src/systems/state.js';
import { serialize, parseSave } from '../src/systems/save.js';
import { generateWorld, layerIndexAt } from '../src/systems/worldgen.js';
import { staticLight, podLight, brightness, ambientAt } from '../src/systems/lighting.js';
import { SECRETS } from '../src/data/secrets.js';
import { T } from '../src/data/tiles.js';
import { POD } from '../src/data/pod.js';
import { WORLD } from '../src/config.js';
import { flatWorld, run, NO_INPUT } from './helpers.mjs';

const S = WORLD.skyRows;
function standAt(s, c, row) { s.pod.x = c + 0.5 - POD.width / 2; s.pod.y = row - POD.height - 1e-4; }
const idx = (c, r) => r * WORLD.cols + c;

test('dig memory survives a save and reload (FR-DIG-08)', () => {
  const g = generateWorld(5); const s = newGameState(5);
  s.damage = { '20,9': 0.5, 'bad': 0.3, '21,9': 7 };
  const back = parseSave(JSON.stringify(serialize(s, g.world, generateWorld(5).world)));
  assert.equal(back.status, 'ok');
  assert.deepEqual(back.state.damage, { '20,9': 0.5 });
});

test('jump: free, about 1.3 m high, only from the ground (FR-PLY-09)', () => {
  const w = flatWorld(); const s = newGameState(1); standAt(s, 20, S);
  const y0 = s.pod.y, fuel0 = s.pod.fuel;
  let top = y0;
  const events = run(s, w, { ...NO_INPUT, jump: true }, 1 / 60, 60);
  for (let i = 0; i < 30; i++) { run(s, w, NO_INPUT, 1 / 60, 60); top = Math.min(top, s.pod.y); }
  assert.ok(y0 - top > 1.2 && y0 - top < 1.5, `rose ${(y0 - top).toFixed(2)} m`);
  assert.equal(s.pod.fuel, fuel0, 'no fuel used');
  assert.ok(events.some((e) => e.name === 'jump'));
  // In the air a second press does nothing.
  standAt(s, 20, S); s.pod.vy = 0; run(s, w, { ...NO_INPUT, jump: true }, 1 / 60, 60);
  const vyAfterFirst = s.pod.vy; run(s, w, { ...NO_INPUT, jump: true }, 1 / 60, 60);
  assert.ok(s.pod.vy > vyAfterFirst, 'second jump ignored: gravity keeps pulling');
});

test('fossils are rare in Topsoil and more common with depth (FR-SCR-01)', () => {
  const per = [0, 0, 0, 0, 0, 0];
  for (let seed = 1; seed <= 10; seed++) {
    const { world } = generateWorld(seed * 131);
    for (let r = S; r < WORLD.rows; r++) for (let c = 0; c < WORLD.cols; c++) {
      if (world.get(c, r) === T.FOSSIL) per[layerIndexAt(r - S)]++;
    }
  }
  assert.ok(per[0] < per[2] && per[2] < per[5], `fossils per layer ${per}`);
  assert.deepEqual(SECRETS.fossilVeinsByLayer, [1, 2, 3, 4, 5, 6]);
});

test('a fuel canister refills 10 to 20% of the tank, the same every time (FR-FUL-01)', () => {
  const pcts = [];
  for (const c of [10, 11, 12, 13, 14, 15, 16, 17]) {
    const w = flatWorld(); w.set(c, S, T.FUEL); const s = newGameState(9); standAt(s, c, S); s.pod.fuel = 5;
    const ev = run(s, w, { ...NO_INPUT, down: true }, 1.2, 60).find((e) => e.name === 'fuel-found');
    assert.ok(ev, 'canister dug'); assert.ok(ev.data.pct >= 10 && ev.data.pct <= 20, `pct ${ev.data.pct}`);
    pcts.push(ev.data.pct);
  }
  const again = (() => { const w = flatWorld(); w.set(10, S, T.FUEL); const s = newGameState(9); standAt(s, 10, S); s.pod.fuel = 5;
    return run(s, w, { ...NO_INPUT, down: true }, 1.2, 60).find((e) => e.name === 'fuel-found').data.pct; })();
  assert.equal(again, pcts[0]);
});

test('fuel canisters get more common deeper (FR-FUL-01)', () => {
  const per = [0, 0, 0, 0, 0, 0], tiles = [0, 0, 0, 0, 0, 0];
  for (let seed = 1; seed <= 6; seed++) {
    const { world } = generateWorld(seed * 977);
    for (let r = S; r < WORLD.rows - 2; r++) for (let c = 1; c < WORLD.cols - 1; c++) {
      const li = layerIndexAt(r - S); tiles[li]++; if (world.get(c, r) === T.FUEL) per[li]++;
    }
  }
  const rate = per.map((n, i) => n / tiles[i]);
  assert.ok(rate[0] < rate[3] && rate[3] < rate[5], `rates ${rate.map((x) => (x * 100).toFixed(2))}`);
});

test('sky light funnels down an open shaft and fades into side tunnels (FR-LGT-02)', () => {
  const w = flatWorld(T.STONE);
  for (let r = S; r < S + 40; r++) w.set(30, r, T.AIR);          // 1-wide shaft 40 m deep
  for (let c = 31; c < 45; c++) w.set(c, S + 30, T.AIR);          // side tunnel at 30 m
  const L = staticLight(w);
  assert.equal(L[idx(30, S + 39)], 15, 'full light at the bottom of an open shaft');
  assert.equal(L[idx(31, S + 30)], 14); assert.equal(L[idx(35, S + 30)], 10);
  assert.equal(L[idx(44, S + 30)], 1, 'fades out along the tunnel');
  assert.equal(L[idx(29, S + 20)], 14, 'shaft walls lit on their faces');
  assert.equal(L[idx(27, S + 20)], 0, 'rock behind the wall stays dark');
});

test('lava glows: a little through rock, further through open space (FR-LGT-02)', () => {
  const w = flatWorld(T.STONE);
  w.set(20, S + 100, T.LAVA);
  for (let c = 21; c < 30; c++) w.set(c, S + 100, T.AIR);
  const L = staticLight(w);
  assert.ok(L[idx(19, S + 100)] > 0 && L[idx(17, S + 100)] === 0, 'two or three tiles into rock');
  assert.ok(L[idx(25, S + 100)] >= 5, 'brighter along the open tunnel');
});

test('darkness deepens with depth; the flashlight stops at rock (FR-LGT-01/03)', () => {
  assert.ok(ambientAt(0) > ambientAt(100) && ambientAt(100) > ambientAt(390));
  assert.equal(brightness(0, 2), 1, 'sky is always bright');
  const w = flatWorld(T.STONE);
  for (let c = 10; c < 30; c++) w.set(c, S + 50, T.AIR);           // tunnel
  w.set(16, S + 50, T.STONE);                                        // a wall in it
  const lit = podLight(w, { x: 12.5, y: S + 50.5 }, { x: 1, y: 0 }, true);
  assert.ok((lit.get(idx(15, S + 50)) ?? 0) > 8, 'beam lights the tunnel ahead');
  assert.ok((lit.get(idx(16, S + 50)) ?? 0) > 0, 'the wall it hits is lit');
  assert.equal(lit.get(idx(18, S + 50)) ?? 0, 0, 'nothing behind the wall');
  const off = podLight(w, { x: 12.5, y: S + 50.5 }, { x: 1, y: 0 }, false);
  assert.ok((off.get(idx(15, S + 50)) ?? 0) < (lit.get(idx(15, S + 50)) ?? 0), 'off: only the small glow');
});
