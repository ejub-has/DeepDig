// Light and darkness (FR-LGT-01..04, G-43). Plain functions on plain data, so they run in tests.
// Model, close to Minecraft's: a light level 0 to 15 per tile.
//  - Sky light fills every open column from the top down at full strength, then spreads sideways
//    and around corners into tunnels, losing one level per tile. A wide opening lights more.
//  - Lava is a light source. It spreads through open space the same way and a little way through rock.
//  - Solid tiles take light on their faces: one level below their brightest open neighbor.
//  - The pod's lamp lights a circle around it. Rock in the way dims the light but doesn't stop it,
//    so the circle stays round even in a one-block tunnel.
// A depth-based ambient floor keeps the top layers dim rather than pitch black.

import { LIGHT } from '../data/light.js';
import { T } from '../data/tiles.js';
import { WORLD } from '../config.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * Spread light from seeded tiles. Through open tiles it loses 1 per step. Solid tiles get face light
 * (level - 1) and, when solidCost is finite, pass it on at that extra cost.
 */
function spread(world, L, queue, n, solidCost) {
  const { cols, rows } = world;
  for (let qi = 0; qi < n; qi++) {
    const i = queue[qi];
    const c = i % cols, r = (i / cols) | 0;
    const lv = L[i];
    if (lv <= 1) continue;
    for (const [dc, dr] of DIRS) {
      const nc = c + dc, nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const j = nr * cols + nc;
      if (world.isSolid(nc, nr) && !Number.isFinite(solidCost)) {
        if (lv - 1 > L[j]) L[j] = lv - 1;          // face light only: rock shows, light stops
        continue;
      }
      const next = lv - (world.isSolid(nc, nr) ? solidCost : 1);
      if (next > L[j]) { L[j] = next; queue[n++] = j; }
    }
  }
  return n;
}

/**
 * Light from the sky and from lava for the whole world.
 * @returns {Uint8Array} level per tile, index r * cols + c
 */
export function staticLight(world) {
  const { cols, rows } = world;
  const size = cols * rows;
  const sky = new Uint8Array(size);
  const queue = new Int32Array(size * 4);
  let n = 0;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows && !world.isSolid(c, r); r++) { sky[r * cols + c] = LIGHT.sky; queue[n++] = r * cols + c; }
  }
  spread(world, sky, queue, n, Infinity);

  const lava = new Uint8Array(size);
  n = 0;
  for (let i = 0; i < size; i++) if (world.tiles[i] === T.LAVA) { lava[i] = LIGHT.lava; queue[n++] = i; }
  spread(world, lava, queue, n, LIGHT.lavaThroughRock);

  for (let i = 0; i < size; i++) if (lava[i] > sky[i]) sky[i] = lava[i];
  return sky;
}

/** The ambient floor for a depth in meters, from the table in data/light.js. */
export function ambientAt(depth) {
  const t = LIGHT.ambient;
  if (depth <= t[0][0]) return t[0][1];
  for (let k = 1; k < t.length; k++) {
    const [d1, a1] = t[k], [d0, a0] = t[k - 1];
    if (depth <= d1) return a0 + ((a1 - a0) * (depth - d0)) / (d1 - d0);
  }
  return t[t.length - 1][1];
}

/** Brightness 0..1 of a tile from its light level and depth. Above ground is always fully lit. */
export function brightness(level, row) {
  if (row < WORLD.skyRows) return 1;
  const lit = (level / LIGHT.max) ** LIGHT.curve;
  return Math.max(ambientAt(row - WORLD.skyRows), lit);
}

/** Can light travel in a straight line from (x0,y0) into tile (tc,tr)? Solid tiles before it block. */
function clearLine(world, x0, y0, tc, tr) {
  const x1 = tc + 0.5, y1 = tr + 0.5;
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 3);
  for (let k = 1; k < steps; k++) {
    const c = Math.floor(x0 + ((x1 - x0) * k) / steps), r = Math.floor(y0 + ((y1 - y0) * k) / steps);
    if (c === tc && r === tr) return true;
    if (world.isSolid(c, r)) return false;
  }
  return true;
}

/**
 * Light the pod adds this frame: a circle around it (FR-LGT-03). Levels are fractions, not whole
 * steps, so the circle glides with the pod instead of jumping from tile to tile.
 * @param {{x:number, y:number}} center pod center in tiles
 * @param {{range:number, level:number}} lamp reach in tiles and level at the pod
 * @returns {Map<number, number>} tile index -> level
 */
export function podLight(world, center, { range, level }) {
  const { cols, rows } = world;
  const out = new Map();
  const c0 = Math.max(0, Math.floor(center.x - range)), c1 = Math.min(cols - 1, Math.floor(center.x + range));
  const r0 = Math.max(0, Math.floor(center.y - range)), r1 = Math.min(rows - 1, Math.floor(center.y + range));
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const dist = Math.hypot(c + 0.5 - center.x, r + 0.5 - center.y);
    if (dist >= range) continue;
    const lv = level * (1 - (dist / range) ** 3);
    out.set(r * cols + c, clearLine(world, center.x, center.y, c, r) ? lv : lv * LIGHT.lampBehindRock);
  }
  return out;
}
