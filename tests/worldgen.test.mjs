// FR-WLD-01..05: world shape, determinism, layer densities, starter copper.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateWorld, layerIndexAt } from '../src/systems/worldgen.js';
import { T, TILE_IDS } from '../src/data/tiles.js';
import { LAYERS } from '../src/data/layers.js';
import { WORLD } from '../src/config.js';

test('out-of-bounds reads return bedrock and never throw (FR-WLD-01)', () => {
  const { world } = generateWorld(1);
  for (const [c, r] of [[-1, 0], [0, -1], [64, 10], [10, 410], [1e9, -1e9]]) assert.equal(world.get(c, r), T.BEDROCK);
  assert.equal(world.tiles.length, 64 * 410);
});

test('only defined tile types appear (FR-WLD-02)', () => {
  const { world } = generateWorld(42);
  const ok = new Set(TILE_IDS);
  for (const id of world.tiles) assert.ok(ok.has(id), `unknown tile ${id}`);
});

test('same seed gives identical bytes, different seeds differ (FR-WLD-03)', () => {
  const a = generateWorld(123).world.tiles, b = generateWorld(123).world.tiles;
  assert.deepEqual(Buffer.from(a), Buffer.from(b));
  assert.notDeepEqual(Buffer.from(a), Buffer.from(generateWorld(124).world.tiles));
});

test('layer densities within 25% of configured over 10 seeds (FR-WLD-04)', () => {
  const MIX = { copper: T.COPPER, iron: T.IRON, silver: T.SILVER, gold: T.GOLD, crystal: T.CRYSTAL, gas: T.GAS, lava: T.LAVA, fuel: T.FUEL };
  const counts = LAYERS.map(() => ({ total: 0 }));
  for (let s = 1; s <= 10; s++) {
    const { world } = generateWorld(s * 7919);
    for (let r = WORLD.skyRows + 1; r < WORLD.rows - WORLD.bedrockRows; r++) {
      const li = layerIndexAt(r - WORLD.skyRows);
      for (let c = 1; c < WORLD.cols - 1; c++) {
        const id = world.get(c, r);
        if (id === T.AIR || id === T.BEDROCK || id === T.CORE) continue;
        counts[li].total++;
        counts[li][id] = (counts[li][id] ?? 0) + 1;
      }
    }
  }
  LAYERS.forEach((layer, i) => {
    for (const [k, pct] of Object.entries(layer.mix)) {
      const got = (100 * (counts[i][MIX[k]] ?? 0)) / counts[i].total;
      if (pct === 0) { assert.ok(got < 0.2, `${layer.name} ${k} should be ~0, got ${got}`); continue; }
      assert.ok(Math.abs(got - pct) / pct <= 0.25, `${layer.name} ${k}: want ${pct}%, got ${got.toFixed(2)}%`);
    }
  });
});

test('top 20 m hold at least 20 copper, over 20 seeds (FR-WLD-05)', () => {
  for (let s = 0; s < 20; s++) {
    const { world } = generateWorld(s * 31 + 5);
    let n = 0;
    for (let r = WORLD.skyRows; r < WORLD.skyRows + 20; r++) for (let c = 0; c < WORLD.cols; c++) if (world.get(c, r) === T.COPPER) n++;
    assert.ok(n >= 20, `seed ${s}: ${n} copper`);
  }
});

test('exactly one Core Shard near the bottom, enclosed by hardrock', () => {
  for (let s = 0; s < 10; s++) {
    const { world, core } = generateWorld(s + 900);
    assert.equal(world.tiles.filter((t) => t === T.CORE).length, 1);
    assert.ok(core.r - WORLD.skyRows >= 398);
    for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1]]) assert.equal(world.get(core.c + dc, core.r + dr), T.HARDROCK);
  }
});

test('expansion features exist for every seed (FR-RLC-01, FR-SCR-01, FR-HAZ-08)', () => {
  for (let s = 0; s < 10; s++) {
    const { world, relics } = generateWorld(s * 101 + 3);
    const count = (id) => world.tiles.filter((t) => t === id).length;
    assert.equal(count(T.RELIC), 3);
    assert.equal(count(T.CHEST), 4);
    assert.ok(count(T.FOSSIL) >= 9, 'fossils');
    assert.ok(count(T.BRICK) >= 60, 'ruins');
    for (const [key, { r }] of Object.entries(relics)) {
      const want = { diamond: 2, coil: 3, burst: 4 }[key];
      assert.equal(layerIndexAt(r - WORLD.skyRows), want, key);
    }
  }
});
