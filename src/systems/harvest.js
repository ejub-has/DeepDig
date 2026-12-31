// What happens when a tile is removed, by drill, blast or explosion (FR-DIG-03/05/06,
// FR-HAZ-02/07, FR-RLC-01, FR-SCR-02, FR-PRK-01, FR-ACH-01).

import { T, TILES, PLAIN } from '../data/tiles.js';
import { ORES } from '../data/ores.js';
import { RELICS, RELIC_KEYS } from '../data/relics.js';
import { SECRETS } from '../data/secrets.js';
import { HAZARDS, FUEL_CAN } from '../data/prices.js';
import { WORLD } from '../config.js';
import { layerIndexAt } from './worldgen.js';
import { cargoCount, podStats } from './state.js';
import { hash2 } from './rng.js';
import { milestonesReached, quotaTier, doubleOreRoll } from './progression.js';
import { applyDamage } from './hazards.js';
import { digInfo } from './mining.js';

/** Which relic lies in the layer of this row (one relic type per layer). */
export function relicForRow(r) {
  const li = layerIndexAt(r - WORLD.skyRows);
  return RELIC_KEYS.find((k) => RELICS[k].layer === li) ?? RELIC_KEYS[0];
}

/** Coins in a chest at a row (04 section 15). */
export function chestCoins(r) {
  return Math.floor(SECRETS.chestBase + SECRETS.chestPerMeter * Math.max(0, r - WORLD.skyRows));
}

/**
 * Remove one tile and apply what it yields. Does not emit; see report().
 * @returns {object} result describing the tile and its yield
 */
export function harvest(world, state, c, r, cargoMax, md) {
  const id = world.get(c, r);
  const t = TILES[id];
  world.set(c, r, T.AIR);
  state.stats.blocksMined += 1;
  const res = { c, r, tile: id, ore: null, got: 0, lost: false, gas: id === T.GAS, core: !!t.core, relic: null, coins: 0, fuel: 0 };
  delete state.damage?.[`${c},${r}`];
  if (t.ore) {
    res.ore = t.ore;
    const want = doubleOreRoll(state, c, r, md.doubleChance) ? 2 : 1;
    for (let i = 0; i < want; i++) {
      if (cargoCount(state.pod.cargo) < cargoMax) { state.pod.cargo[t.ore] += 1; state.stats.ore[t.ore] += 1; res.got++; }
      else res.lost = true;
    }
  }
  if (t.chest) {
    res.coins = chestCoins(r);
    state.cash += res.coins;
    state.stats.cashEarned += res.coins;
  }
  if (t.fuel) {
    // 10 to 20% of the tank, rolled from the tile position so a seed always gives the same (FR-FUL-01).
    const { fuelMax } = podStats(state.upgrades);
    const pct = FUEL_CAN.minPct + Math.floor(hash2(c, r, state.seed ^ 0x5eed) * (FUEL_CAN.maxPct - FUEL_CAN.minPct + 1));
    const before = state.pod.fuel;
    state.pod.fuel = Math.min(fuelMax, before + (fuelMax * pct) / 100);
    res.fuel = state.pod.fuel - before;
    res.fuelPct = pct;
  }
  if (t.relic) {
    res.relic = relicForRow(r);
    state.relics[res.relic] = true;
  }
  return res;
}

/** Can the current drill remove this tile? (tier plus relic bonus) */
export function drillCan(world, c, r, tier) {
  const info = digInfo(world, c, r);
  return info.hardness != null && tier >= info.minTier;
}

/**
 * Clear tiles in a square around (cx, cy).
 * @param {{radius:number, plainOnly?:boolean, tier?:number}} opts tier = respect drill tier
 * @returns {object[]} harvest results
 */
export function clearArea(world, state, cx, cy, opts, cargoMax, md) {
  const out = [];
  for (let r = cy - opts.radius; r <= cy + opts.radius; r++) {
    for (let c = cx - opts.radius; c <= cx + opts.radius; c++) {
      const id = world.get(c, r);
      if (id === T.AIR || id === T.BEDROCK || id === T.LAVA || id === T.CORE || id === T.RELIC) continue;
      if (opts.plainOnly && !PLAIN.has(id)) continue;
      if (opts.tier != null && !drillCan(world, c, r, opts.tier)) continue;
      out.push(harvest(world, state, c, r, cargoMax, md));
    }
  }
  return out;
}

/**
 * Turn harvest results into events, damage and follow-up blasts.
 * @param {number} blocksBefore lifetime blocks before this batch, for milestone notices
 */
export function report(world, state, results, blocksBefore, cargoMax, md, emit) {
  const oreBefore = {};
  for (const res of results) {
    emit('tile-changed', { c: res.c, r: res.r, from: res.tile });
    if (res.got > 0) {
      emit('ore-collected', { ore: res.ore, count: res.got, cargo: cargoCount(state.pod.cargo), double: res.got > 1 });
      oreBefore[res.ore] ??= state.stats.ore[res.ore] - res.got;
    }
    if (res.lost) emit('notice', { key: 'cargo-full' });
    if (res.coins) emit('chest-opened', { coins: res.coins });
    if (res.fuelPct) emit('fuel-found', { amount: res.fuel, pct: res.fuelPct });
    if (res.relic) emit('relic-found', { key: res.relic, name: RELICS[res.relic].name, desc: RELICS[res.relic].desc });
    if (res.core && !state.flags.coreRecovered) { state.flags.coreRecovered = true; emit('core-recovered'); }
    if (res.gas) {
      applyDamage(state, HAZARDS.gasBurst, 'gas', emit);
      emit('gas-explosion', { c: res.c, r: res.r });
      const more = clearArea(world, state, res.c, res.r, { radius: HAZARDS.gasRadius, plainOnly: true }, cargoMax, md);
      for (const m of more) emit('tile-changed', { c: m.c, r: m.r, from: m.tile });
    }
  }
  if (milestonesReached(state.stats.blocksMined) > milestonesReached(blocksBefore)) emit('perk-point');
  for (const [ore, before] of Object.entries(oreBefore)) {
    const tierNow = quotaTier(state, ore);
    const prev = { ...state, stats: { ...state.stats, ore: { ...state.stats.ore, [ore]: before } } };
    if (tierNow > quotaTier(prev, ore)) emit('quota', { ore, name: ORES[ore].name, tier: tierNow });
  }
}
