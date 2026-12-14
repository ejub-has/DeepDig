// Shared test helpers: a fake storage, a flat test world, and a frame-rate driver.

import { World } from '../src/systems/world.js';
import { T } from '../src/data/tiles.js';
import { WORLD } from '../src/config.js';
import { advance } from '../src/systems/sim.js';

export function memoryStore() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k), map: m };
}

/** Sky on top, dirt below the surface line, bedrock border. */
export function flatWorld(fill = T.DIRT) {
  const w = new World();
  for (let r = WORLD.skyRows; r < WORLD.rows; r++) for (let c = 0; c < WORLD.cols; c++) {
    const edge = c === 0 || c === WORLD.cols - 1 || r >= WORLD.rows - WORLD.bedrockRows;
    w.set(c, r, edge ? T.BEDROCK : fill);
  }
  return w;
}

export const NO_INPUT = Object.freeze({ dirX: 0, thrust: false, down: false, rescue: false });

/** Run the sim for `seconds` at a given frame rate; returns collected events. */
export function run(state, world, input, seconds, fps = 60) {
  const events = [];
  const emit = (name, data) => events.push({ name, data });
  const frames = Math.round(seconds * fps);
  for (let i = 0; i < frames; i++) advance(state, world, input, 1 / fps, emit);
  return events;
}
