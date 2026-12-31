// Original pixel art drawn with the canvas API at startup (D-06): no image files to license.
// Ores and hazards carry shapes and patterns, not only colors (NFR-ACC-02).

import { T, TILES } from '../data/tiles.js';
import { ORES, ORE_KEYS } from '../data/ores.js';
import { LAYERS } from '../data/layers.js';
import { WORLD, BASE, TILE_PX as S } from '../config.js';
import { mulberry32 } from '../systems/rng.js';
import { layerIndexAt } from '../systems/worldgen.js';

/** Frame indices in the tileset strip, assigned in order. */
const NAMES = ['TUNNEL0', 'T1', 'T2', 'T3', 'T4', 'T5', 'DIRT', 'CLAY', 'STONE', 'STONE2', 'HARD', 'HARD5', 'HARD6',
  'BEDROCK', 'PAD', 'LAVA', 'CORE', 'GRASS', 'RELIC', 'CHEST', 'BRICK', 'GAS0', 'G1', 'G2', 'FUEL0', 'FU1', 'FU2', 'ORE0'];
export const F = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const BASES = ['dirt', 'stone', 'hard'];
const ORE_FRAMES = BASES.length * ORE_KEYS.length;
const COUNT = F.ORE0 + ORE_FRAMES;
/** Tunnel color per layer (FR-BIO-01): depth reads at a glance even in dug-out space. */
const TUNNELS = ['#14100d', '#170d0c', '#0d1118', '#0b1014', '#1d0b06', '#100b1f'];

const PAL = {
  dirt: ['#6b4a2f', '#5a3d26', '#7d5838'], clay: ['#7a4b3a', '#683e30', '#8a5a47'],
  stone: ['#5b616e', '#4d525d', '#6b7280'], hard: ['#3a3d4a', '#30323d', '#474a59'],
  stone2: ['#4b5a63', '#3f4c54', '#5b6c76'], hard5: ['#4a2a22', '#3a1f19', '#5e352a'], hard6: ['#2c2448', '#231c3b', '#3a3060'],
  brick: ['#7a6a55', '#5f5242', '#8b7a63'],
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
  else if (shape === 'cross') {
    // a bone: bar with two knobs at each end (fossil)
    g.rect(cx - r, cy - r * 0.3, r * 2, r * 0.6);
    for (const [kx, ky] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) g.moveTo(cx + kx * r + r * 0.35, cy + ky * r * 0.4), g.arc(cx + kx * r, cy + ky * r * 0.4, r * 0.35, 0, Math.PI * 2);
  } else if (shape === 'cog') {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8, rr = i % 2 ? r * 0.75 : r * 1.05;
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
  } else if (shape === 'star') {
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
  TUNNELS.forEach((col, i) => {
    const x = at(F.TUNNEL0 + i);
    g.fillStyle = col; g.fillRect(x, 0, S, S);
    g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(x, 0, S, 1);
    if (i === 5) { g.fillStyle = 'rgba(232,121,249,.35)'; g.fillRect(x + 7, 9, 2, 2); g.fillRect(x + 22, 20, 2, 2); }
    if (i === 4) { g.fillStyle = 'rgba(251,146,60,.25)'; g.fillRect(x, S - 3, S, 3); }
  });
  speckle(g, at(F.DIRT), 0, PAL.dirt, 1);
  speckle(g, at(F.STONE2), 0, PAL.stone2, 11);
  speckle(g, at(F.HARD5), 0, PAL.hard5, 12);
  speckle(g, at(F.HARD6), 0, PAL.hard6, 13);
  drawBrick(g, at(F.BRICK));
  drawChest(g, at(F.CHEST));
  speckle(g, at(F.RELIC), 0, PAL.hard, 14);
  marker(g, at(F.RELIC) + S / 2, S / 2, 'cog', '#5eead4', 11);
  g.fillStyle = '#0b0c10'; g.beginPath(); g.arc(at(F.RELIC) + S / 2, S / 2, 3, 0, Math.PI * 2); g.fill();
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
      const x = at(F.ORE0 + bi * ORE_KEYS.length + oi);
      speckle(g, x, 0, baseColors(b), 20 + bi * ORE_KEYS.length + oi);
      marker(g, x + S / 2, S / 2, ORES[k].marker, ORES[k].color);
    });
    drawGas(g, at(F.GAS0 + bi), baseColors(b), 40 + bi);
    drawFuelCan(g, at(F.FUEL0 + bi), baseColors(b), 50 + bi);
  });
  return cv;
}

function drawBrick(g, x) {
  g.fillStyle = PAL.brick[1]; g.fillRect(x, 0, S, S);
  g.fillStyle = PAL.brick[0];
  for (let row = 0; row < 4; row++) for (let k = -1; k < 3; k++) {
    g.fillRect(x + k * 16 + (row % 2) * 8 + 1, row * 8 + 1, 14, 6);
  }
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x, 0, S, 1);
}

function drawChest(g, x) {
  speckle(g, x, 0, PAL.stone, 15);
  g.fillStyle = '#0b0c10'; g.fillRect(x + 4, 9, 24, 18);
  g.fillStyle = '#9a5b22'; g.fillRect(x + 5, 10, 22, 16);
  g.fillStyle = '#c47a33'; g.fillRect(x + 5, 10, 22, 6);
  g.fillStyle = '#fcd34d'; g.fillRect(x + 5, 16, 22, 2); g.fillRect(x + 14, 14, 4, 6);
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

/** A buried red jerry can with a yellow stripe and a drop: reads as "fuel" without color too. */
function drawFuelCan(g, x, colors, seed) {
  speckle(g, x, 0, colors, seed);
  g.fillStyle = '#0b0c10'; g.fillRect(x + 8, 6, 16, 22); g.fillRect(x + 11, 3, 8, 5);
  g.fillStyle = '#dc2626'; g.fillRect(x + 9, 7, 14, 20);
  g.fillStyle = '#ef4444'; g.fillRect(x + 9, 7, 14, 4);
  g.fillStyle = '#0b0c10'; g.fillRect(x + 12, 4, 6, 3);
  g.fillStyle = '#fcd34d'; g.fillRect(x + 9, 15, 14, 3);
  g.fillStyle = '#fef3c7'; g.beginPath(); g.moveTo(x + 16, 19); g.lineTo(x + 19, 24); g.lineTo(x + 13, 24); g.closePath(); g.fill();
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
  const li = Math.max(0, layerIndexAt(row - WORLD.skyRows));
  if (id === T.AIR) return sky ? -1 : F.TUNNEL0 + li;
  const main = LAYERS[li].main;
  const base = main === 'dirt' ? 0 : main === 'hardrock' ? 2 : 1;
  switch (id) {
    case T.DIRT: return row === WORLD.skyRows ? F.GRASS : li === 1 ? F.CLAY : F.DIRT;
    case T.STONE: return li === 3 ? F.STONE2 : F.STONE;
    case T.HARDROCK: return li === 4 ? F.HARD5 : li === 5 ? F.HARD6 : F.HARD;
    case T.RELIC: return F.RELIC;
    case T.CHEST: return F.CHEST;
    case T.BRICK: return F.BRICK;
    case T.BEDROCK: return row === WORLD.skyRows && col >= BASE.padFrom && col <= BASE.padTo ? F.PAD : F.BEDROCK;
    case T.LAVA: return F.LAVA;
    case T.CORE: return F.CORE;
    case T.GAS: return F.GAS0 + base;
    case T.FUEL: return F.FUEL0 + base;
    case T.BOULDER: return F.HARD;
    default: {
      const oi = ORE_KEYS.indexOf(TILES[id]?.ore);
      return oi < 0 ? F.HARD : F.ORE0 + base * ORE_KEYS.length + oi;
    }
  }
}
