// Perks, ore quotas and relic effects (FR-PRK, FR-ACH, FR-RLC). Plain functions on GameState.

import { PERKS, PERK_MILESTONES } from '../data/perks.js';
import { QUOTAS, QUOTA_BUFF } from '../data/achievements.js';
import { RELICS } from '../data/relics.js';
import { hash2 } from './rng.js';

const PERK_BY_ID = Object.fromEntries(PERKS.map((p) => [p.id, p]));

/** Milestones passed so far by lifetime blocks mined. */
export function milestonesReached(blocks) {
  return PERK_MILESTONES.filter((m) => blocks >= m).length;
}

/** Unspent perk points (FR-PRK-01). */
export function perkPoints(state) {
  return milestonesReached(state.stats.blocksMined) - Object.keys(state.perks).length;
}

/** Can this perk be bought now? @returns {string|null} reason it cannot, or null */
export function perkBlocker(state, id) {
  const p = PERK_BY_ID[id];
  if (!p) return 'unknown perk';
  if (state.perks[id]) return 'owned';
  if (p.requires && !state.perks[p.requires]) return `needs ${PERK_BY_ID[p.requires].name}`;
  if (perkPoints(state) < 1) return 'no perk points';
  return null;
}

/** FR-PRK-02. @returns {boolean} bought */
export function buyPerk(state, id) {
  if (perkBlocker(state, id)) return false;
  state.perks[id] = true;
  return true;
}

/** Quota tier reached for an ore, 0 to 2 (FR-ACH-01). */
export function quotaTier(state, ore) {
  const q = QUOTAS[ore];
  return q ? q.filter((n) => state.stats.ore[ore] >= n).length : 0;
}

/** Sale price multiplier from quotas. */
export function oreValueMul(state, ore) {
  return 1 + QUOTA_BUFF * quotaTier(state, ore);
}

/** Everything perks and relics change, in one object the rules read. */
export function mods(state) {
  const out = { digTimeMul: 1, fuelMul: 1, doubleChance: 0, wide: false, heatMul: 1, heatImmune: false, tierBonus: 0, burst: false };
  for (const id of Object.keys(state.perks)) {
    const p = PERK_BY_ID[id];
    if (!p) continue;
    if (p.digTimeMul) out.digTimeMul *= p.digTimeMul;
    if (p.fuelMul) out.fuelMul *= p.fuelMul;
    if (p.doubleChance) out.doubleChance = Math.max(out.doubleChance, p.doubleChance);
    if (p.wide) out.wide = true;
    if (p.heatMul) out.heatMul *= p.heatMul;
  }
  if (state.relics.diamond) out.tierBonus += RELICS.diamond.tierBonus;
  if (state.relics.coil) out.heatImmune = true;
  if (state.relics.burst) out.burst = true;
  return out;
}

/** Seeded per-tile double-ore roll, so the same tile always gives the same result (TC-12). */
export function doubleOreRoll(state, c, r, chance) {
  return chance > 0 && hash2(c, r, state.seed ^ 0x5bd1e995) < chance;
}
