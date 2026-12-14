// Pod, effects, sky and base building, drawn with the canvas API at startup (D-06).

import { WORLD, BASE, TILE_PX as S } from '../config.js';

function canvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return [cv, cv.getContext('2d')];
}

/** Pod body, two tread frames so movement is visible (FR-PLY-07). */
export function drawPod(frame) {
  const [cv, g] = canvas(S, S);
  // body
  g.fillStyle = '#0b0c10'; g.fillRect(3, 5, 26, 19);
  const grd = g.createLinearGradient(0, 6, 0, 24);
  grd.addColorStop(0, '#9b85ff'); grd.addColorStop(1, '#5b3fd6');
  g.fillStyle = grd; g.fillRect(4, 6, 24, 17);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(4, 6, 24, 2);
  // cockpit window
  g.fillStyle = '#0b0c10'; g.fillRect(15, 8, 11, 8);
  g.fillStyle = '#22d3ee'; g.fillRect(16, 9, 9, 6);
  g.fillStyle = '#cffafe'; g.fillRect(17, 10, 3, 2);
  // treads
  g.fillStyle = '#0b0c10'; g.fillRect(2, 23, 28, 8);
  g.fillStyle = '#3a3d4a'; g.fillRect(3, 24, 26, 6);
  g.fillStyle = '#6b7080';
  for (let x = 4 + (frame ? 3 : 0); x < 28; x += 6) g.fillRect(x, 25, 3, 4);
  return cv;
}

export function drawDrill() {
  const [cv, g] = canvas(16, 16);
  g.fillStyle = '#0b0c10';
  g.beginPath(); g.moveTo(0, 2); g.lineTo(16, 8); g.lineTo(0, 14); g.closePath(); g.fill();
  g.fillStyle = '#d1d5db';
  g.beginPath(); g.moveTo(1, 4); g.lineTo(13, 8); g.lineTo(1, 12); g.closePath(); g.fill();
  g.fillStyle = '#6b7280'; g.fillRect(3, 6, 6, 1); g.fillRect(3, 9, 6, 1);
  return cv;
}

export function drawFlame() {
  const [cv, g] = canvas(16, 16);
  g.fillStyle = '#f97316';
  g.beginPath(); g.moveTo(2, 0); g.lineTo(14, 0); g.lineTo(8, 16); g.closePath(); g.fill();
  g.fillStyle = '#fde047';
  g.beginPath(); g.moveTo(5, 0); g.lineTo(11, 0); g.lineTo(8, 9); g.closePath(); g.fill();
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
