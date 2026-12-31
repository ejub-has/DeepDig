// Pod, effects, sky and base building, drawn with the canvas API at startup (D-06).

import { PAINTS, DEFAULT_PAINT } from '../data/paint.js';
import { WORLD, BASE, TILE_PX as S } from '../config.js';

function canvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return [cv, cv.getContext('2d')];
}

/**
 * Pod body; parts change with upgrade tiers (FR-VIS-01).
 * @param {number} frame tread frame 0 or 1 (FR-PLY-07)
 * @param {{hull:number, fuel:number, cargo:number, engine:number}} up tiers 1..5
 * @param {string} paint the player's color (FR-VIS-02)
 */
export function drawPod(frame, up = { hull: 1, fuel: 1, cargo: 1, engine: 1 }, paint = DEFAULT_PAINT) {
  const [cv, g] = canvas(S, S);
  const { hi, lo } = PAINTS[paint];
  // cargo box on the back (tier 2+), bigger with stripes at 4+
  if (up.cargo >= 2) {
    const big = up.cargo >= 4;
    g.fillStyle = '#0b0c10'; g.fillRect(2, big ? 0 : 2, big ? 13 : 11, big ? 7 : 5);
    g.fillStyle = '#b45309'; g.fillRect(3, big ? 1 : 3, big ? 11 : 9, big ? 5 : 3);
    if (big) { g.fillStyle = '#fbbf24'; g.fillRect(5, 1, 2, 5); g.fillRect(10, 1, 2, 5); }
  }
  // body
  g.fillStyle = '#0b0c10'; g.fillRect(3, 5, 26, 19);
  const grd = g.createLinearGradient(0, 6, 0, 24);
  grd.addColorStop(0, hi); grd.addColorStop(1, lo);
  g.fillStyle = grd; g.fillRect(4, 6, 24, 17);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(4, 6, 24, 2);
  // armor: rivets (2+), plate band (3+), gold trim (4+), gold roof and corner plates (5)
  if (up.hull >= 2) { g.fillStyle = 'rgba(11,12,16,.55)'; for (const x of [6, 11]) g.fillRect(x, 19, 2, 2); }
  if (up.hull >= 3) { g.fillStyle = 'rgba(11,12,16,.35)'; g.fillRect(4, 16, 24, 2); }
  if (up.hull >= 4) { g.fillStyle = '#fcd34d'; g.fillRect(4, 22, 24, 1); g.fillRect(4, 6, 1, 17); }
  if (up.hull >= 5) { g.fillStyle = '#fcd34d'; g.fillRect(4, 6, 24, 2); g.fillRect(26, 18, 2, 5); g.fillRect(5, 18, 2, 5); }
  // side fuel tank (2+), larger at 4+
  if (up.fuel >= 2) {
    const h = up.fuel >= 4 ? 12 : 8;
    g.fillStyle = '#0b0c10'; g.fillRect(0, 22 - h, 5, h + 1);
    g.fillStyle = up.fuel >= 4 ? '#22d3ee' : '#ef4444'; g.fillRect(1, 23 - h, 3, h - 1);
  }
  // cockpit window
  g.fillStyle = '#0b0c10'; g.fillRect(15, 8, 11, 8);
  g.fillStyle = '#22d3ee'; g.fillRect(16, 9, 9, 6);
  g.fillStyle = '#cffafe'; g.fillRect(17, 10, 3, 2);
  // thruster nozzles (engine 2+: one, 4+: two)
  if (up.engine >= 2) {
    g.fillStyle = '#6b7080';
    g.fillRect(up.engine >= 4 ? 8 : 13, 21, 6, 2);
    if (up.engine >= 4) g.fillRect(18, 21, 6, 2);
  }
  // treads
  g.fillStyle = '#0b0c10'; g.fillRect(2, 23, 28, 8);
  g.fillStyle = '#3a3d4a'; g.fillRect(3, 24, 26, 6);
  g.fillStyle = '#6b7080';
  for (let x = 4 + (frame ? 3 : 0); x < 28; x += 6) g.fillRect(x, 25, 3, 4);
  return cv;
}

/** Drill bit, bigger and brighter with each drill tier (FR-VIS-01). */
const DRILL_COLORS = ['#d1d5db', '#e5e7eb', '#fcd34d', '#67e8f9', '#e879f9'];
export function drawDrill(tier = 1) {
  const [cv, g] = canvas(16, 16);
  const len = 11 + tier;           // 12..16 px
  g.fillStyle = '#0b0c10';
  g.beginPath(); g.moveTo(0, 2); g.lineTo(len, 8); g.lineTo(0, 14); g.closePath(); g.fill();
  g.fillStyle = DRILL_COLORS[tier - 1];
  g.beginPath(); g.moveTo(1, 4); g.lineTo(len - 3, 8); g.lineTo(1, 12); g.closePath(); g.fill();
  g.fillStyle = 'rgba(11,12,16,.5)'; g.fillRect(3, 6, 6, 1); g.fillRect(3, 9, 6, 1);
  return cv;
}

export function drawFlame(blue = false) {
  const [cv, g] = canvas(16, 16);
  g.fillStyle = blue ? '#3b82f6' : '#f97316';
  g.beginPath(); g.moveTo(2, 0); g.lineTo(14, 0); g.lineTo(8, 16); g.closePath(); g.fill();
  g.fillStyle = blue ? '#bae6fd' : '#fde047';
  g.beginPath(); g.moveTo(5, 0); g.lineTo(11, 0); g.lineTo(8, 9); g.closePath(); g.fill();
  return cv;
}

/** Elevator station frame (FR-ELV-01). */
export function drawElevator() {
  const [cv, g] = canvas(S + 8, S + 16);
  g.fillStyle = '#0b0c10'; g.fillRect(0, 0, S + 8, 6); g.fillRect(0, 0, 4, S + 16); g.fillRect(S + 4, 0, 4, S + 16);
  g.fillStyle = '#fbbf24'; g.fillRect(1, 1, S + 6, 4);
  g.fillStyle = '#6b7080'; g.fillRect(1, 6, 2, S + 10); g.fillRect(S + 5, 6, 2, S + 10);
  g.fillStyle = 'rgba(251,191,36,.7)'; g.fillRect(S / 2 + 2, 6, 2, 10);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fbbf24' : '#0b0c10'; g.fillRect(4 + i * 8, S + 12, 8, 4); }
  return cv;
}

/** Crack overlay frames for dig progress (FR-DIG-07). */
export function drawCracks() {
  const [cv, g] = canvas(S * 3, S);
  const lines = [
    [[16, 16, 8, 6], [16, 16, 26, 12]],
    [[16, 16, 4, 20], [16, 16, 24, 28], [8, 6, 4, 2]],
    [[26, 12, 30, 4], [24, 28, 30, 30], [4, 20, 2, 30], [16, 16, 18, 2]],
  ];
  for (let f = 0; f < 3; f++) {
    g.strokeStyle = 'rgba(10,11,15,.85)'; g.lineWidth = 2;
    for (let k = 0; k <= f; k++) for (const [x0, y0, x1, y1] of lines[k]) {
      g.beginPath(); g.moveTo(f * S + x0, y0); g.lineTo(f * S + x1, y1); g.stroke();
    }
  }
  return cv;
}

/** Sky gradient with a few stars, covering the sky rows. */
export function drawSky() {
  const w = WORLD.cols * S, h = WORLD.skyRows * S;
  const [cv, g] = canvas(w, h);
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, '#0b0c1a'); grd.addColorStop(0.6, '#1b1640'); grd.addColorStop(1, '#3b2a6b');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = 'rgba(255,255,255,.7)';
  for (let i = 0; i < 90; i++) g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h * 0.7), 2, 2);
  // distant ridge
  g.fillStyle = '#231d45';
  g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 32) g.lineTo(x, h - 40 - Math.sin(x / 170) * 24 - Math.sin(x / 53) * 10);
  g.lineTo(w, h); g.closePath(); g.fill();
  return cv;
}

/** The shop building that sits on the pad. */
export function drawBase() {
  const w = (BASE.shopTo - BASE.shopFrom + 1) * S, h = 3 * S;
  const [cv, g] = canvas(w, h);
  g.fillStyle = '#0b0c10'; g.fillRect(4, 18, w - 8, h - 18);
  g.fillStyle = '#2a2d36'; g.fillRect(6, 20, w - 12, h - 20);
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(6, 20, w - 12, 3);
  // sign
  const grd = g.createLinearGradient(0, 0, w, 0);
  grd.addColorStop(0, '#7c5cff'); grd.addColorStop(1, '#22d3ee');
  g.fillStyle = '#0b0c10'; g.fillRect(w / 2 - 46, 0, 92, 24);
  g.fillStyle = grd; g.fillRect(w / 2 - 44, 2, 88, 20);
  g.fillStyle = '#0b0c10'; g.font = 'bold 14px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('SHOP', w / 2, 13);
  // windows and door
  g.fillStyle = '#22d3ee'; g.globalAlpha = 0.75;
  g.fillRect(18, 34, 28, 18); g.fillRect(w - 46, 34, 28, 18);
  g.globalAlpha = 1;
  g.fillStyle = '#111318'; g.fillRect(w / 2 - 14, h - 40, 28, 40);
  g.fillStyle = '#fbbf24'; g.fillRect(w / 2 + 8, h - 22, 3, 3);
  return cv;
}

export function drawPixel() {
  const [cv, g] = canvas(4, 4);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 4, 4);
  return cv;
}
