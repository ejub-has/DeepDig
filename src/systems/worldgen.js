// Seeded world generation (FR-WLD-03/04/05/07). Pure function: same seed, same bytes.

import { T } from '../data/tiles.js';
import { LAYERS, GEN } from '../data/layers.js';
import { WORLD, BASE } from '../config.js';
import { World } from './world.js';
import { mulberry32, hash2 } from './rng.js';
import { growLavaVeins, placeRuins, placeFossils, placeRelics, LAVA_VEIN_MEAN } from './worldgen-extras.js';

const MIX_TILE = { copper: T.COPPER, iron: T.IRON, silver: T.SILVER, gold: T.GOLD,
  crystal: T.CRYSTAL, gas: T.GAS, lava: T.LAVA, fuel: T.FUEL };
const MAIN_TILE = { dirt: T.DIRT, stone: T.STONE, hardrock: T.HARDROCK };

/** Layer index (0-based) for a depth in meters, or -1 above ground. */
export function layerIndexAt(depth) {
  if (depth < 0) return -1;
  for (let i = 0; i < LAYERS.length; i++) if (depth < LAYERS[i].to) return i;
  return LAYERS.length - 1;
}

/** The main tile of a layer at a depth; "stone+hardrock" shifts toward hardrock with depth. */
function mainTileFor(layer, depth, rnd) {
  if (layer.main !== 'stone+hardrock') return MAIN_TILE[layer.main];
  const share = (depth - layer.from) / (layer.to - layer.from);
  return rnd() < share ? T.HARDROCK : T.STONE;
}

/** Smooth value noise in [0, 1) used to carve caves. */
function valueNoise(x, y, scale, seed) {
  const gx = x / scale, gy = y / scale;
  const x0 = Math.floor(gx), y0 = Math.floor(gy);
  const fx = gx - x0, fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0, seed), b = hash2(x0 + 1, y0, seed);
  const c = hash2(x0, y0 + 1, seed), d = hash2(x0 + 1, y0 + 1, seed);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}

/**
 * Generate the full world for a seed.
 * @param {number} seed
 * @returns {{ world: World, core: {c:number, r:number}, relics: object }}
 */
export function generateWorld(seed) {
  const rnd = mulberry32(seed);
  const { cols, rows, skyRows, bedrockRows } = WORLD;
  const world = new World(cols, rows);
  const lastDigRow = rows - bedrockRows - 1;

  for (let r = skyRows; r < rows; r++) {
    const depth = r - skyRows;
    const layer = LAYERS[layerIndexAt(depth)];
    for (let c = 0; c < cols; c++) {
      if (r > lastDigRow || (GEN.edgeBedrock && (c === 0 || c === cols - 1))) {
        world.set(c, r, T.BEDROCK);
        continue;
      }
      // One draw for the main tile, one for the ore/hazard roll: stable per tile order.
      let tile = mainTileFor(layer, depth, rnd);
      let roll = rnd() * 100;
      for (const key in layer.mix) {
        roll -= key === 'lava' ? layer.mix[key] / LAVA_VEIN_MEAN : layer.mix[key];
        if (roll < 0) { tile = MIX_TILE[key]; break; }
      }
      world.set(c, r, tile);
    }
  }

  growLavaVeins(world, rnd);
  carveCaves(world, seed);
  placeFossils(world, mulberry32((seed ^ 0x0f055115) >>> 0));   // own stream: ruins and relics keep their places
  placeRuins(world, rnd);
  const relics = placeRelics(world, rnd);
  placeBase(world);
  guaranteeStarterCopper(world, rnd);
  const core = placeCore(world, rnd);
  return { world, core, relics };
}

/** FR-WLD-07: air pockets from noise. Air never blocks the way down, so no path check is needed. */
function carveCaves(world, seed) {
  const { skyRows, rows, bedrockRows, cols } = WORLD;
  const startRow = skyRows + GEN.caveStartDepth;
  for (let r = startRow; r < rows - bedrockRows; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (valueNoise(c, r, GEN.caveScale, seed) > GEN.caveThreshold) world.set(c, r, T.AIR);
    }
  }
}

/** The landing pad at the base is undiggable so the shop always has a floor. */
function placeBase(world) {
  for (let c = BASE.padFrom; c <= BASE.padTo; c++) world.set(c, WORLD.skyRows, T.BEDROCK);
}

/** FR-WLD-05: at least N copper tiles in the top band, reachable with the starting drill. */
function guaranteeStarterCopper(world, rnd) {
  const top = WORLD.skyRows;
  const bottom = top + GEN.starterCopperDepth;
  let count = 0;
  for (let r = top; r < bottom; r++) for (let c = 0; c < world.cols; c++) {
    if (world.get(c, r) === T.COPPER) count++;
  }
  let guard = 0;
  while (count < GEN.starterCopperMin && guard++ < 100000) {
    const c = 1 + Math.floor(rnd() * (world.cols - 2));
    const r = top + 1 + Math.floor(rnd() * (GEN.starterCopperDepth - 1));
    if (world.get(c, r) === T.DIRT) { world.set(c, r, T.COPPER); count++; }
  }
}

/** One Core Shard near the bottom, enclosed by hardrock. */
function placeCore(world, rnd) {
  const r = WORLD.skyRows + GEN.coreDepthMin + Math.floor(rnd() * (GEN.coreDepthMax - GEN.coreDepthMin + 1));
  const c = 3 + Math.floor(rnd() * (world.cols - 6));
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (world.get(c + dc, r + dr) !== T.BEDROCK) world.set(c + dc, r + dr, T.HARDROCK);
  }
  world.set(c, r, T.CORE);
  return { c, r };
}
