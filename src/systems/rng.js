// Seeded randomness for world generation (TC-12). Never use Math.random for gameplay.

/**
 * mulberry32: tiny, fast, good enough for level generation.
 * @param {number} seed 32-bit integer seed
 * @returns {() => number} function returning floats in [0, 1)
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic hash of integer coordinates and a seed into [0, 1).
 * Used for noise lattices, where order-independent values are needed.
 */
export function hash2(x, y, seed) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Turn any input (URL text, number) into a valid unsigned 32-bit seed. */
export function normalizeSeed(value) {
  const n = Number(value);
  if (Number.isFinite(n)) return Math.abs(Math.floor(n)) >>> 0;
  return 0;
}

/** A fresh seed for a new game. Non-gameplay randomness is fine here. */
export function randomSeed() {
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}
