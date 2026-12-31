// GameState: plain data for everything that is saved (TC-10), plus helpers that derive pod stats.

import { UPGRADES, TRACKS } from '../data/upgrades.js';
import { DEFAULT_PAINT, isPaint } from '../data/paint.js';
import { ORE_KEYS } from '../data/ores.js';
import { PRICES } from '../data/prices.js';
import { POD } from '../data/pod.js';
import { BASE, WORLD } from '../config.js';
import { ITEM_KEYS } from '../data/items.js';

/** Pod stats for the current upgrade tiers (FR-PLY-05). */
export function podStats(upgrades) {
  const t = (track) => UPGRADES[track].tiers[upgrades[track] - 1];
  return {
    drill: t('drill').v,
    drillTier: upgrades.drill,
    fuelMax: t('fuel').v,
    cargoMax: t('cargo').v,
    hullMax: t('hull').v,
    climbSpeed: t('engine').v,
    thrustFuel: t('engine').fuel,
    lamp: { range: t('lamp').v, level: t('lamp').level },
  };
}

export function emptyCargo() {
  return Object.fromEntries(ORE_KEYS.map((k) => [k, 0]));
}

export function cargoCount(cargo) {
  return ORE_KEYS.reduce((n, k) => n + cargo[k], 0);
}

/** Where the pod (re)appears at the base: standing on the pad. */
export function spawnPosition() {
  return { x: BASE.spawnCol + 0.5 - POD.width / 2, y: WORLD.skyRows - POD.height };
}

/**
 * A brand new game.
 * @param {number} seed
 * @param {string} [paint] pod color id (FR-VIS-02)
 */
export function newGameState(seed, paint = DEFAULT_PAINT) {
  const upgrades = Object.fromEntries(TRACKS.map((k) => [k, 1]));
  const stats = podStats(upgrades);
  const { x, y } = spawnPosition();
  return {
    seed,
    pod: { x, y, vx: 0, vy: 0, fuel: stats.fuelMax, hull: stats.hullMax, cargo: emptyCargo() },
    cash: PRICES.startingCash,
    upgrades,
    paint: isPaint(paint) ? paint : DEFAULT_PAINT,
    stats: { maxDepth: 0, cashEarned: 0, ore: emptyCargo(), timePlayed: 0, rescues: 0, destructions: 0, blocksMined: 0 },
    flags: { hints: { dig: false, sell: false, fuel: false }, endingReached: false, coreRecovered: false, layerSeen: -1 },
    perks: {},
    relics: {},
    items: emptyItems(),
    elevators: {},
    damage: {},               // FR-DIG-08: "c,r" -> share of a tile already dug
    rt: newRuntime(),
  };
}

export function emptyItems() {
  return Object.fromEntries(ITEM_KEYS.map((k) => [k, 0]));
}

/** Runtime-only values: never saved, rebuilt on load. */
export function newRuntime() {
  return {
    grounded: false, facing: 1, dig: null, invuln: 0, rescueHold: 0,
    lampOn: true,   // FR-LGT-03
    lowFuelStage: 0, layer: -1, digging: false, thrusting: false, moving: false,
    noticeCooldown: {}, acc: 0, sinceAutosave: 0, lastDamage: 0, burstCd: 0, heat: 0,
  };
}
