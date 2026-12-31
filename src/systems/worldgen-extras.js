// Expansion world features (FR-HAZ-08, FR-SCR-01, FR-RLC-01): lava veins, ruins with chests,
// fossil veins and relics. Called by worldgen.js with the same seeded generator, so the
// whole world stays a pure function of the seed (FR-WLD-03).

import { T } from '../data/tiles.js';
import { LAYERS } from '../data/layers.js';
import { HAZARDS } from '../data/prices.js';
import { SECRETS } from '../data/secrets.js';
import { RELICS, RELIC_KEYS } from '../data/relics.js';
import { WORLD } from '../config.js';

const MAIN = new Set([T.DIRT, T.STONE, T.HARDROCK]);

/** Mean vein length; the generator divides the lava chance by it so density holds. */
export const LAVA_VEIN_MEAN = (1 + HAZARDS.lavaVeinMax) / 2;

/** Rows of a layer that are safely inside it (away from the borders and the bottom). */
function layerRows(li, margin) {
  const L = LAYERS[li];
  const top = WORLD.skyRows + L.from + margin;
  const bottom = Math.min(WORLD.skyRows + L.to - margin, WORLD.rows - WORLD.bedrockRows - 4);
  return [top, Math.max(top, bottom)];
}

const pick = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));

/** Extend each lava seed tile downward into plain rock (1..max tiles in total). */
export function growLavaVeins(world, rnd) {
  const seeds = [];
  for (let i = 0; i < world.tiles.length; i++) if (world.tiles[i] === T.LAVA) seeds.push(i);
  for (const i of seeds) {
    const c = i % world.cols, r = Math.floor(i / world.cols);
    const len = pick(rnd, 1, HAZARDS.lavaVeinMax);
    for (let k = 1; k < len; k++) {
      if (!MAIN.has(world.get(c, r + k))) break;
      world.set(c, r + k, T.LAVA);
    }
  }
}

/** Brick rooms with a chest inside, one per listed layer. */
export function placeRuins(world, rnd) {
  const { ruinW: w, ruinH: h } = SECRETS;
  for (const li of SECRETS.ruinLayers) {
    const [top, bottom] = layerRows(li, 3);
    const c0 = pick(rnd, 2, world.cols - w - 2);
    const r0 = pick(rnd, top, Math.max(top, bottom - h));
    for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) {
      const edge = r === r0 || r === r0 + h - 1 || c === c0 || c === c0 + w - 1;
      world.set(c, r, edge ? T.BRICK : T.AIR);
    }
    world.set(c0 + Math.floor(w / 2), r0 + h - 2, T.CHEST);
  }
}

/** Diagonal fossil lines in the upper layers. */
export function placeFossils(world, rnd) {
  for (const [li, veins] of SECRETS.fossilVeinsByLayer.entries()) {
    const [top, bottom] = layerRows(li, 2);
    for (let v = 0; v < veins; v++) {
      let c = pick(rnd, 3, world.cols - 4);
      let r = pick(rnd, top, bottom);
      const dx = rnd() < 0.5 ? -1 : 1;
      const len = pick(rnd, SECRETS.fossilVeinMin, SECRETS.fossilVeinMax);
      for (let k = 0; k < len; k++, c += dx, r += 1) if (MAIN.has(world.get(c, r))) world.set(c, r, T.FOSSIL);
    }
  }
}

/** One relic per relic type, inside its layer, with solid rock around it. */
export function placeRelics(world, rnd) {
  const spots = {};
  for (const key of RELIC_KEYS) {
    const [top, bottom] = layerRows(RELICS[key].layer, 4);
    const c = pick(rnd, 3, world.cols - 4);
    const r = pick(rnd, top, bottom);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const id = world.get(c + dc, r + dr);
      if (id === T.LAVA || id === T.GAS || id === T.AIR) world.set(c + dc, r + dr, T.HARDROCK);
    }
    world.set(c, r, T.RELIC);
    spots[key] = { c, r };
  }
  return spots;
}
