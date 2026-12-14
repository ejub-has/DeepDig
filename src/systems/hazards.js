// Damage rules (FR-HAZ-01/02/04, FR-PLY-06): invulnerability window, lava contact, fall damage.

import { T } from '../data/tiles.js';
import { HAZARDS } from '../data/prices.js';
import { POD } from '../data/pod.js';

const CONTACT = 0.06; // meters: how close counts as touching lava

/**
 * Apply damage unless the pod is in its invulnerability window.
 * @returns {boolean} true if damage was applied
 */
export function applyDamage(state, amount, cause, emit) {
  if (state.rt.invuln > 0 || amount <= 0) return false;
  state.pod.hull = Math.max(0, state.pod.hull - amount);
  state.rt.invuln = HAZARDS.invulnSeconds;
  emit('pod-damaged', { amount, cause, hull: state.pod.hull });
  return true;
}

/** True if any lava tile touches the pod's box. */
export function touchingLava(world, pod) {
  const c0 = Math.floor(pod.x - CONTACT), c1 = Math.floor(pod.x + POD.width + CONTACT);
  const r0 = Math.floor(pod.y - CONTACT), r1 = Math.floor(pod.y + POD.height + CONTACT);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    if (world.get(c, r) === T.LAVA) return true;
  }
  return false;
}

/**
 * Lava hurts in ticks, one per invulnerability window, so the rate stays at lavaDps
 * while still honoring FR-HAZ-04 (two hits inside the window are one event).
 */
export function lavaTickDamage() {
  return HAZARDS.lavaDps * HAZARDS.invulnSeconds;
}

/** FR-PLY-06: damage for a landing speed in m/s. */
export function fallDamage(speed) {
  const over = speed - HAZARDS.fallSafeSpeed;
  return over > 0 ? Math.round(over * HAZARDS.fallDamagePerSpeed) : 0;
}
