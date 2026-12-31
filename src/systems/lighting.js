// Light and darkness (FR-LGT-01..04, G-43). Plain functions on plain data, so they run in tests.
// Model, close to Minecraft's: a light level 0 to 15 per tile.
//  - Sky light fills every open column from the top down at full strength, then spreads sideways
//    and around corners into tunnels, losing one level per tile. A wide opening lights more.
//  - Lava is a light source. It spreads through open space the same way and a little way through rock.
//  - Solid tiles take light on their faces: one level below their brightest open neighbor.
//  - The pod carries a small glow and a flashlight cone that stops at the first solid tile.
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
 * Light the pod adds this frame: a small glow plus the flashlight cone (FR-LGT-03).
 * @param {{x:number, y:number}} center pod center in tiles
 * @param {{x:number, y:number}} aim unit vector the flashlight points along
 * @param {boolean} flashlight
 * @returns {Map<number, number>} tile index -> level
 */
export function podLight(world, center, aim, flashlight) {
  const { cols } = world;
  const out = new Map();
  const put = (c, r, lv) => {
    if (lv <= 0 || c < 0 || r < 0 || c >= cols || r >= world.rows) return;
    const i = r * cols + c;
    if (lv > (out.get(i) ?? 0)) out.set(i, lv);
  };
  // Glow: a small diamond through open space, with face light on the rock around it.
  const pc = Math.floor(center.x), pr = Math.floor(center.y);
  const R = LIGHT.podGlow;
  for (let dr = -R; dr <= R; dr++) for (let dc = -R; dc <= R; dc++) {
    const d = Math.abs(dc) + Math.abs(dr);
    if (d <= R && clearLine(world, center.x, center.y, pc + dc, pr + dr)) put(pc + dc, pr + dr, R - d + 1);
  }
  if (!flashlight) return out;
  const f = LIGHT.flashlight;
  const cosMax = Math.cos((f.halfAngleDeg * Math.PI) / 180);
  for (let dr = -f.range; dr <= f.range; dr++) for (let dc = -f.range; dc <= f.range; dc++) {
    const c = pc + dc, r = pr + dr;
    const vx = c + 0.5 - center.x, vy = r + 0.5 - center.y;
    const dist = Math.hypot(vx, vy);
    if (dist > f.range || dist < 0.5) continue;
    if ((vx * aim.x + vy * aim.y) / dist < cosMax) continue;
    if (!clearLine(world, center.x, center.y, c, r)) continue;
    put(c, r, Math.round(f.level - dist * f.falloff));
  }
  return out;
}
