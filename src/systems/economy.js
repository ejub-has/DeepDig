// Shop and penalty math (FR-ECO-02..08). Cash is always a whole number >= 0.

import { ORES, ORE_KEYS } from '../data/ores.js';
import { UPGRADES, MAX_TIER } from '../data/upgrades.js';
import { PRICES } from '../data/prices.js';
import { isPaint } from '../data/paint.js';
import { podStats, emptyCargo, spawnPosition } from './state.js';
import { oreValueMul } from './progression.js';

const wholeCash = (n) => Math.max(0, Math.floor(n));

/** Unit price of an ore including quota buffs (FR-ACH-01), always whole coins. */
export function orePrice(state, ore) {
  return state ? Math.round(ORES[ore].price * oreValueMul(state, ore)) : ORES[ore].price;
}

/** Itemized value of the current cargo. @param {object} [state] for quota buffs */
export function cargoValue(cargo, state) {
  const lines = ORE_KEYS.filter((k) => cargo[k] > 0)
    .map((k) => ({ ore: k, count: cargo[k], price: orePrice(state, k), total: cargo[k] * orePrice(state, k) }));
  return { lines, total: lines.reduce((s, l) => s + l.total, 0) };
}

/** Sell all cargo. @returns the itemized sale */
export function sellAll(state) {
  const sale = cargoValue(state.pod.cargo, state);
  state.cash = wholeCash(state.cash + sale.total);
  state.stats.cashEarned += sale.total;
  state.pod.cargo = emptyCargo();
  return sale;
}

/** Cost in coins for `units` at a per-unit price, rounded up per purchase (04 section 7). */
export function unitCost(units, perUnit) {
  return Math.ceil(units * perUnit - 1e-9);
}

/**
 * Plan buying up to `want` units of a refillable resource, limited by room and cash.
 * @returns {{units:number, cost:number}}
 */
export function planRefill(current, max, want, cash, perUnit) {
  let units = Math.max(0, Math.min(want, max - current));
  if (unitCost(units, perUnit) > cash) units = cash / perUnit;
  return { units, cost: unitCost(units, perUnit) };
}

function refill(state, field, maxKey, priceKey, want) {
  const stats = podStats(state.upgrades);
  const plan = planRefill(state.pod[field], stats[maxKey], want, state.cash, PRICES[priceKey]);
  if (plan.units <= 0) return plan;
  state.pod[field] = Math.min(stats[maxKey], state.pod[field] + plan.units);
  state.cash = wholeCash(state.cash - plan.cost);
  return plan;
}

/** FR-ECO-03: partial or full refuel. */
export function buyFuel(state, want = Infinity) {
  return refill(state, 'fuel', 'fuelMax', 'fuelPerUnit', want);
}

/** FR-ECO-04: partial or full repair. */
export function buyRepair(state, want = Infinity) {
  return refill(state, 'hull', 'hullMax', 'repairPerPoint', want);
}

/**
 * Soft-lock guard (PT-06): at the base with too little fuel and no money for it,
 * top the tank up to a share of capacity for free.
 * @returns {number} units granted
 */
export function grantFreeFuel(state) {
  const { fuelMax } = podStats(state.upgrades);
  const floor = fuelMax * PRICES.freeFuelShare;
  if (state.pod.fuel >= floor) return 0;
  const affordable = planRefill(state.pod.fuel, fuelMax, floor - state.pod.fuel, state.cash, PRICES.fuelPerUnit);
  if (state.pod.fuel + affordable.units >= floor) return 0;
  const granted = floor - state.pod.fuel;
  state.pod.fuel = floor;
  return granted;
}

/** Shop row state for one upgrade track. */
export function upgradeOffer(state, track) {
  const tier = state.upgrades[track];
  if (tier >= MAX_TIER) return { track, tier, maxed: true, affordable: false };
  const next = UPGRADES[track].tiers[tier];
  return { track, tier, maxed: false, cost: next.cost, next, affordable: state.cash >= next.cost };
}

/**
 * FR-ECO-05: buy the next tier, apply now. Bigger tanks and hulls keep the current
 * amount; a hull upgrade also adds the new points so the purchase is felt at once.
 * @returns {boolean} bought
 */
export function buyUpgrade(state, track) {
  const offer = upgradeOffer(state, track);
  if (offer.maxed || !offer.affordable) return false;
  const before = podStats(state.upgrades);
  state.cash = wholeCash(state.cash - offer.cost);
  state.upgrades[track] += 1;
  const after = podStats(state.upgrades);
  if (track === 'hull') state.pod.hull += after.hullMax - before.hullMax;
  return true;
}

/** FR-VIS-02: repaint the pod. @returns {boolean} bought */
export function buyPaint(state, id) {
  if (!isPaint(id) || id === state.paint || state.cash < PRICES.repaint) return false;
  state.cash = wholeCash(state.cash - PRICES.repaint);
  state.paint = id;
  return true;
}

function returnToBase(state) {
  const { x, y } = spawnPosition();
  Object.assign(state.pod, { x, y, vx: 0, vy: 0, cargo: emptyCargo() });
  state.rt.dig = null;
  state.rt.rescueHold = 0;
}

/** FR-ECO-06: emergency rescue. @returns {number} coins lost */
export function applyRescue(state) {
  const fee = Math.floor(state.cash * PRICES.rescueCashLoss);
  state.cash = wholeCash(state.cash - fee);
  state.stats.rescues += 1;
  returnToBase(state);
  return fee;
}

/** FR-ECO-07: pod destroyed; full hull, current fuel. @returns {number} coins lost */
export function applyDestruction(state) {
  const fee = Math.floor(state.cash * PRICES.destroyCashLoss);
  state.cash = wholeCash(state.cash - fee);
  state.stats.destructions += 1;
  returnToBase(state);
  state.pod.hull = podStats(state.upgrades).hullMax;
  return fee;
}
