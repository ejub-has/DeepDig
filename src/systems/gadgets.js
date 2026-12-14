// Consumables, the Burst Drill and elevator stations (FR-ITM-01, FR-RLC-02, FR-ELV-01/02).

import { ITEMS, ELEVATORS } from '../data/items.js';
import { RELICS } from '../data/relics.js';
import { POD } from '../data/pod.js';
import { podStats, spawnPosition } from './state.js';
import { mods } from './progression.js';
import { clearArea, report } from './harvest.js';
import { isUnderground, podDepth } from './sim.js';
import { layerIndexAt } from './worldgen.js';

const podTile = (pod) => [Math.floor(pod.x + POD.width / 2), Math.floor(pod.y + POD.height / 2)];

/** Shop: buy one consumable. @returns {boolean} */
export function buyItem(state, key) {
  const it = ITEMS[key];
  if (!it || state.items[key] >= it.max || state.cash < it.price) return false;
  state.cash -= it.price;
  state.items[key] += 1;
  return true;
}

function blast(state, world, opts, emit) {
  const stats = podStats(state.upgrades);
  const md = mods(state);
  const [c, r] = podTile(state.pod);
  const before = state.stats.blocksMined;
  const results = clearArea(world, state, c, r, { radius: 1, ...opts }, stats.cargoMax, md);
  report(world, state, results, before, stats.cargoMax, md, emit);
  return results.length;
}

/**
 * Use a consumable by key (keys 1 to 4).
 * @returns {string|null} why it could not be used, or null on success
 */
export function useItem(state, world, key, emit) {
  if (!ITEMS[key]) return 'unknown';
  if (state.items[key] <= 0) return 'none-left';
  const { pod } = state;
  const stats = podStats(state.upgrades);
  if (key === 'repair') {
    if (pod.hull >= stats.hullMax) return 'not-needed';
    pod.hull = Math.min(stats.hullMax, pod.hull + ITEMS.repair.hull);
  } else if (key === 'fuelcan') {
    if (pod.fuel >= stats.fuelMax) return 'not-needed';
    pod.fuel = Math.min(stats.fuelMax, pod.fuel + ITEMS.fuelcan.fuel);
  } else if (key === 'teleport') {
    if (!isUnderground(pod)) return 'not-needed';
    Object.assign(pod, spawnPosition(), { vx: 0, vy: 0 });
    state.rt.dig = null;
  } else if (key === 'dynamite') {
    emit('blast', { c: podTile(pod)[0], r: podTile(pod)[1] });
    blast(state, world, {}, emit);    // ignores drill tier by design
  }
  state.items[key] -= 1;
  emit('item-used', { key, name: ITEMS[key].name });
  return null;
}

/** FR-RLC-02: Burst Drill, F key. @returns {string|null} reason, or null on success */
export function useBurst(state, world, emit) {
  if (!state.relics.burst) return 'locked';
  if (state.rt.burstCd > 0) return 'cooldown';
  const tier = podStats(state.upgrades).drillTier + mods(state).tierBonus;
  emit('blast', { c: podTile(state.pod)[0], r: podTile(state.pod)[1], burst: true });
  blast(state, world, { tier }, emit);
  state.rt.burstCd = RELICS.burst.cooldown;
  return null;
}

// ---- elevators -----------------------------------------------------------------

/** Layer index where a station could be built here, or -1. */
export function buildableLayer(state) {
  const { pod, rt } = state;
  if (!isUnderground(pod) || !rt.grounded) return -1;
  const li = layerIndexAt(Math.floor(podDepth(pod)));
  return ELEVATORS[li] && !state.elevators[li] ? li : -1;
}

/** Station the pod is standing at, as a layer index, or -1. */
export function stationHere(state) {
  for (const [li, s] of Object.entries(state.elevators)) {
    if (Math.abs(s.x - state.pod.x) < 1 && Math.abs(s.y - state.pod.y) < 1) return Number(li);
  }
  return -1;
}

/** FR-ELV-01. @returns {boolean} built */
export function buildStation(state) {
  const li = buildableLayer(state);
  if (li < 0 || state.cash < ELEVATORS[li].cost) return false;
  state.cash -= ELEVATORS[li].cost;
  state.elevators[li] = { x: state.pod.x, y: state.pod.y };
  return true;
}

/** FR-ELV-02: 'surface' or a layer index with a built station. @returns {boolean} */
export function ride(state, dest) {
  const to = dest === 'surface' ? spawnPosition() : state.elevators[dest];
  if (!to) return false;
  Object.assign(state.pod, { x: to.x, y: to.y, vx: 0, vy: 0 });
  state.rt.dig = null;
  return true;
}
