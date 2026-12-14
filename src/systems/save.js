// Save and load (FR-SAV-01..05, NFR-SEC-04, NFR-REL-02/03). Storage data is untrusted:
// every field is checked before it reaches the game, and storage failures never crash it.

import { T } from '../data/tiles.js';
import { ORE_KEYS } from '../data/ores.js';
import { TRACKS, MAX_TIER } from '../data/upgrades.js';
import { POD } from '../data/pod.js';
import { STORAGE, WORLD } from '../config.js';
import { generateWorld } from './worldgen.js';
import { podStats, newRuntime } from './state.js';

export const SAVE_VERSION = 1;
const MAX_RAW = 64 * 1024;          // refuse absurdly large values
const MAX_CASH = 1e12;
const TILE_COUNT = WORLD.cols * WORLD.rows;
const MASK_BYTES = Math.ceil(TILE_COUNT / 8);

/** Older formats are upgraded here, one version at a time (NFR-REL-03). None exist yet. */
const MIGRATIONS = {};

// ---- storage wrapper (TC-14) -------------------------------------------------

/** Read a key; returns null when storage is missing, blocked or throws. */
export function storageGet(key, store = globalThis.localStorage) {
  try { return store ? store.getItem(key) : null; } catch { return null; }
}

/** Write a key; returns false instead of throwing (full, blocked, private mode). */
export function storageSet(key, value, store = globalThis.localStorage) {
  try { if (!store) return false; store.setItem(key, value); return true; } catch { return false; }
}

export function storageRemove(key, store = globalThis.localStorage) {
  try { store?.removeItem(key); } catch { /* storage unavailable: nothing to remove */ }
}

// ---- world changes as a bitset -------------------------------------------------

/** Tiles that are air now but were not in the generated world, as base64 bits (~4.4 KB). */
export function encodeChanges(world, generated) {
  const bytes = new Uint8Array(MASK_BYTES);
  for (let i = 0; i < TILE_COUNT; i++) {
    if (world.tiles[i] === T.AIR && generated.tiles[i] !== T.AIR) bytes[i >> 3] |= 1 << (i & 7);
  }
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

/** Apply a change mask to a freshly generated world. Throws on malformed input. */
export function applyChanges(world, encoded) {
  const bin = atob(encoded);
  if (bin.length !== MASK_BYTES) throw new Error('change mask has the wrong size');
  for (let i = 0; i < TILE_COUNT; i++) {
    if (bin.charCodeAt(i >> 3) & (1 << (i & 7))) world.tiles[i] = T.AIR;
  }
}

// ---- serialize / validate ------------------------------------------------------

/** Build the JSON-ready save object (05 section 3). */
export function serialize(state, world, generated) {
  const { pod } = state;
  return {
    version: SAVE_VERSION,
    savedAt: Date.now(),
    seed: state.seed,
    changes: encodeChanges(world, generated),
    pod: { x: pod.x, y: pod.y, fuel: pod.fuel, hull: pod.hull, cargo: { ...pod.cargo } },
    cash: state.cash,
    upgrades: { ...state.upgrades },
    stats: { ...state.stats, ore: { ...state.stats.ore } },
    flags: { ...state.flags, hints: { ...state.flags.hints } },
  };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/**
 * Check every field and range (05 section 3 validation rules).
 * @returns {string|null} a reason when invalid, null when valid
 */
export function validateSave(s) {
  if (!isObj(s)) return 'not an object';
  if (s.version !== SAVE_VERSION) return 'unsupported version';
  if (!isInt(s.seed, 0, 0xffffffff)) return 'bad seed';
  if (typeof s.changes !== 'string' || s.changes.length > MAX_RAW) return 'bad changes';
  if (!isInt(s.cash, 0, MAX_CASH)) return 'bad cash';
  if (!isObj(s.upgrades) || !TRACKS.every((k) => isInt(s.upgrades[k], 1, MAX_TIER))) return 'bad upgrades';
  const stats = podStats(s.upgrades);
  const p = s.pod;
  if (!isObj(p)) return 'bad pod';
  if (!isNum(p.x, 0, WORLD.cols - POD.width) || !isNum(p.y, 0, WORLD.rows - POD.height)) return 'pod outside world';
  if (!isNum(p.fuel, 0, stats.fuelMax) || !isNum(p.hull, 0, stats.hullMax)) return 'bad fuel or hull';
  if (!isObj(p.cargo) || !ORE_KEYS.every((k) => isInt(p.cargo[k], 0, stats.cargoMax))) return 'bad cargo';
  if (ORE_KEYS.reduce((n, k) => n + p.cargo[k], 0) > stats.cargoMax) return 'cargo over capacity';
  const st = s.stats;
  if (!isObj(st) || !['maxDepth', 'cashEarned', 'timePlayed', 'rescues', 'destructions']
    .every((k) => isNum(st[k], 0, 1e12))) return 'bad stats';
  if (!isObj(st.ore) || !ORE_KEYS.every((k) => isInt(st.ore[k], 0, 1e9))) return 'bad ore stats';
  const f = s.flags;
  if (!isObj(f) || !isObj(f.hints) || typeof f.endingReached !== 'boolean'
    || typeof f.coreRecovered !== 'boolean'
    || !['dig', 'sell', 'fuel'].every((k) => typeof f.hints[k] === 'boolean')) return 'bad flags';
  return null;
}

/** Copy only known fields into a fresh state, so nothing unexpected rides along. */
function toState(s) {
  const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));
  return {
    seed: s.seed,
    pod: { x: s.pod.x, y: s.pod.y, vx: 0, vy: 0, fuel: s.pod.fuel, hull: s.pod.hull, cargo: pick(s.pod.cargo, ORE_KEYS) },
    cash: s.cash,
    upgrades: pick(s.upgrades, TRACKS),
    stats: { ...pick(s.stats, ['maxDepth', 'cashEarned', 'timePlayed', 'rescues', 'destructions']), ore: pick(s.stats.ore, ORE_KEYS) },
    flags: { hints: pick(s.flags.hints, ['dig', 'sell', 'fuel']), endingReached: s.flags.endingReached, coreRecovered: s.flags.coreRecovered },
    rt: newRuntime(),
  };
}

/**
 * Parse and validate raw stored text into a playable game.
 * @returns {{status:'ok', state, world, generated} | {status:'none'} | {status:'invalid', reason:string}}
 */
export function parseSave(raw) {
  if (raw == null) return { status: 'none' };
  try {
    if (typeof raw !== 'string' || raw.length > MAX_RAW) return { status: 'invalid', reason: 'too large' };
    let data = JSON.parse(raw);
    while (isObj(data) && MIGRATIONS[data.version]) data = MIGRATIONS[data.version](data);
    const reason = validateSave(data);
    if (reason) return { status: 'invalid', reason };
    const { world: generated } = generateWorld(data.seed);
    const world = generated.clone();
    applyChanges(world, data.changes);
    return { status: 'ok', state: toState(data), world, generated };
  } catch (err) {
    return { status: 'invalid', reason: String(err?.message ?? err) };
  }
}

/**
 * Load the stored game. On invalid data, keep a raw backup (FR-SAV-04).
 * @returns same as parseSave
 */
export function loadGame(store) {
  const raw = storageGet(STORAGE.save, store);
  const res = parseSave(raw);
  if (res.status === 'invalid') storageSet(STORAGE.backup, String(raw).slice(0, MAX_RAW), store);
  return res;
}

/** Write the game. @returns {{ok:boolean, ms:number}} */
export function saveGame(state, world, generated, store) {
  const t0 = globalThis.performance?.now?.() ?? Date.now();
  const ok = storageSet(STORAGE.save, JSON.stringify(serialize(state, world, generated)), store);
  const t1 = globalThis.performance?.now?.() ?? Date.now();
  return { ok, ms: t1 - t0 };
}

export function deleteSave(store) {
  storageRemove(STORAGE.save, store);
}
