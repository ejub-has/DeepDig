// M0 learning exercise: a square moving at a per-second speed with no framework.
// Proves NFR-PERF-02/03: distance depends on elapsed time, never on frame count.

const SPEED_PX_PER_S = 200;   // per second, so 30, 60 and 144 fps all agree
const MAX_DT = 0.05;          // cap: a stalled tab cannot teleport the square

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
let x = 0;
let last = performance.now();

function frame(now) {
  // Update reads time and changes state; render only draws. They never mix.
  const dt = Math.min((now - last) / 1000, MAX_DT);
  last = now;
  x = (x + SPEED_PX_PER_S * dt) % canvas.width;

  ctx.fillStyle = '#0a0b0f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#7c5cff';
  ctx.fillRect(x, 250, 40, 40);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
