// Original pixel art drawn with the canvas API at startup (D-06): no image files to license.
// Ores and hazards carry shapes and patterns, not only colors (NFR-ACC-02).

import { T } from '../data/tiles.js';
import { ORES, ORE_KEYS } from '../data/ores.js';
import { LAYERS } from '../data/layers.js';
import { WORLD, BASE, TILE_PX as S } from '../config.js';
import { mulberry32 } from '../systems/rng.js';
import { layerIndexAt } from '../systems/worldgen.js';

/** Frame indices in the tileset strip. */
export const F = { TUNNEL: 0, DIRT: 1, STONE: 2, HARD: 3, BEDROCK: 4, PAD: 5, LAVA: 6, CORE: 7,
  ORE0: 8, GAS0: 23, GRASS: 26, CLAY: 27 };
const BASES = ['dirt', 'stone', 'hard'];
const COUNT = 28;

const PAL = {
  dirt: ['#6b4a2f', '#5a3d26', '#7d5838'], clay: ['#7a4b3a', '#683e30', '#8a5a47'],
  stone: ['#5b616e', '#4d525d', '#6b7280'], hard: ['#3a3d4a', '#30323d', '#474a59'],
  bedrock: ['#16171d', '#1d1f27', '#101116'], tunnel: '#0e0f14',
};

function speckle(g, x, y, colors, seed) {
  const rnd = mulberry32(seed);
  g.fillStyle = colors[0]; g.fillRect(x, y, S, S);
  for (let i = 0; i < 26; i++) {
    g.fillStyle = colors[1 + (i % 2)];
    g.fillRect(x + Math.floor(rnd() * 30), y + Math.floor(rnd() * 30), 2 + Math.floor(rnd() * 2), 2);
  }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + S - 2, S, 2); g.fillRect(x + S - 2, y, 2, S);
  g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, y, S, 1);
}

/** Draw an ore marker shape centered in the tile: dark outline, bright fill. */
export function marker(g, cx, cy, shape, color, r = 8) {
  g.beginPath();
  if (shape === 'square') g.rect(cx - r * 0.8, cy - r * 0.8, r * 1.6, r * 1.6);
  else if (shape === 'diamond') { g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r, cy); }
  else if (shape === 'triangle') { g.moveTo(cx, cy - r); g.lineTo(cx + r, cy + r * 0.8); g.lineTo(cx - r, cy + r * 0.8); }
  else if (shape === 'circle') g.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
  else if (shape === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r * 1.1;
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
  }
  g.closePath();
  g.fillStyle = color; g.fill();
  g.lineWidth = 2; g.strokeStyle = '#0b0c10'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(cx - 3, cy - 4, 2, 2);
}

function baseColors(b) { return b === 'dirt' ? PAL.dirt : b === 'stone' ? PAL.stone : PAL.hard; }

/** Build the tileset strip canvas. */
export function drawTileset() {
  const cv = document.createElement('canvas');
  cv.width = COUNT * S; cv.height = S;
  const g = cv.getContext('2d');
  const at = (f) => f * S;
  g.fillStyle = PAL.tunnel; g.fillRect(at(F.TUNNEL), 0, S, S);
  g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(at(F.TUNNEL), 0, S, 1);
  speckle(g, at(F.DIRT), 0, PAL.dirt, 1);
  speckle(g, at(F.CLAY), 0, PAL.clay, 9);
  speckle(g, at(F.STONE), 0, PAL.stone, 2);
  speckle(g, at(F.HARD), 0, PAL.hard, 3);
  speckle(g, at(F.BEDROCK), 0, PAL.bedrock, 4);
  // Bedrock gets a cross-hatch so "never diggable" reads at a glance.
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
  for (let i = -S; i < S; i += 8) { g.beginPath(); g.moveTo(at(F.BEDROCK) + i, 0); g.lineTo(at(F.BEDROCK) + i + S, S); g.stroke(); }
  // Landing pad: concrete with hazard stripes on top.
  g.fillStyle = '#3b3f4c'; g.fillRect(at(F.PAD), 0, S, S);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fbbf24' : '#1b1d24'; g.fillRect(at(F.PAD) + i * 8, 0, 8, 5); }
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(at(F.PAD), S - 2, S, 2);
  // Grass top for the first ground row.
  speckle(g, at(F.GRASS), 0, PAL.dirt, 5);
  g.fillStyle = '#3f9d5a'; g.fillRect(at(F.GRASS), 0, S, 6);
  g.fillStyle = '#56c174'; for (let i = 0; i < S; i += 4) g.fillRect(at(F.GRASS) + i, 0, 2, 3 + (i % 8 ? 0 : 3));
  drawLava(g, at(F.LAVA));
  drawCore(g, at(F.CORE));
  BASES.forEach((b, bi) => {
    ORE_KEYS.forEach((k, oi) => {
      const x = at(F.ORE0 + bi * 5 + oi);
      speckle(g, x, 0, baseColors(b), 20 + bi * 5 + oi);
      marker(g, x + S / 2, S / 2, ORES[k].marker, ORES[k].color);
    });
    drawGas(g, at(F.GAS0 + bi), baseColors(b), 40 + bi);
  });
  return cv;
}

function drawLava(g, x) {
  g.fillStyle = '#c2410c'; g.fillRect(x, 0, S, S);
  // Diagonal hazard hatch: lava reads as lava even in grayscale (FR-HAZ-05).
  g.save(); g.beginPath(); g.rect(x, 0, S, S); g.clip();
  g.strokeStyle = '#fb923c'; g.lineWidth = 4;
  for (let i = -S; i < S * 2; i += 10) { g.beginPath(); g.moveTo(x + i, 0); g.lineTo(x + i - S, S); g.stroke(); }
  g.fillStyle = '#fde047'; g.fillRect(x + 6, 8, 4, 4); g.fillRect(x + 20, 20, 4, 4);
  g.restore();
  g.strokeStyle = '#1a0a00'; g.lineWidth = 2; g.strokeRect(x + 1, 1, S - 2, S - 2);
}

function drawGas(g, x, colors, seed) {
  speckle(g, x, 0, colors, seed);
  // Hollow bubble rings: the visible hint before digging (FR-HAZ-02).
  g.strokeStyle = '#a3e635'; g.lineWidth = 2;
  for (const [cx, cy, r] of [[10, 12, 5], [22, 20, 4], [20, 8, 3]]) { g.beginPath(); g.arc(x + cx, cy, r, 0, Math.PI * 2); g.stroke(); }
}

function drawCore(g, x) {
  speckle(g, x, 0, PAL.hard, 7);
  const grd = g.createRadialGradient(x + 16, 16, 2, x + 16, 16, 16);
  grd.addColorStop(0, 'rgba(255,255,255,.9)'); grd.addColorStop(0.4, 'rgba(124,92,255,.7)'); grd.addColorStop(1, 'rgba(34,211,238,0)');
  g.fillStyle = grd; g.fillRect(x, 0, S, S);
  marker(g, x + 16, 16, 'star', '#e0f2fe', 12);
}

/** Which tileset frame shows a tile at a row (-1 = nothing, sky shows through). */
export function frameFor(id, row, col) {
  const sky = row < WORLD.skyRows;
  if (id === T.AIR) return sky ? -1 : F.TUNNEL;
  const li = Math.max(0, layerIndexAt(row - WORLD.skyRows));
  const main = LAYERS[li].main;
  const base = main === 'dirt' ? 0 : main === 'hardrock' ? 2 : 1;
  switch (id) {
    case T.DIRT: return row === WORLD.skyRows ? F.GRASS : li === 1 ? F.CLAY : F.DIRT;
    case T.STONE: return F.STONE;
    case T.HARDROCK: return F.HARD;
    case T.BEDROCK: return row === WORLD.skyRows && col >= BASE.padFrom && col <= BASE.padTo ? F.PAD : F.BEDROCK;
    case T.LAVA: return F.LAVA;
    case T.CORE: return F.CORE;
    case T.GAS: return F.GAS0 + base;
    case T.BOULDER: return F.HARD;
    default: return F.ORE0 + base * 5 + (id - T.COPPER);
  }
}
