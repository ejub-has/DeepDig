// The update step: reads held input, applies rules, changes state, emits events (05 section 2).
// Runs at a fixed 240 Hz inside a capped frame time, so behavior matches at any frame rate.

import { POD } from '../data/pod.js';
import { HAZARDS } from '../data/prices.js';
import { LAYERS } from '../data/layers.js';
import { WORLD, BASE, SIM_HZ, MAX_FRAME_DT, AUTOSAVE_SECONDS } from '../config.js';
import { podStats, cargoCount } from './state.js';
import { stepPhysics, isGrounded } from './physics.js';
import { digTarget, digInfo, digSeconds, completeDig } from './mining.js';
import { applyDamage, touchingLava, lavaTickDamage, fallDamage } from './hazards.js';
import { applyRescue, applyDestruction } from './economy.js';
import { layerIndexAt } from './worldgen.js';

const STEP = 1 / SIM_HZ;
const NOTICE_GAP = 1.5; // seconds between repeats of the same notice

/** Depth in meters of the pod's center (negative above ground). */
export function podDepth(pod) {
  return pod.y + POD.height / 2 - WORLD.skyRows;
}

/** Below the surface line: rescue is allowed here (FR-ECO-06). */
export function isUnderground(pod) {
  return pod.y + POD.height > WORLD.skyRows + 0.05;
}

/** Standing in the shop zone at the base (FR-ECO-01). */
export function inShopZone(pod) {
  const cx = pod.x + POD.width / 2;
  return !isUnderground(pod) && cx >= BASE.shopFrom && cx < BASE.shopTo + 1;
}

function notice(state, emit, key, extra) {
  const cd = state.rt.noticeCooldown;
  if ((cd[key] ?? 0) > 0) return;
  cd[key] = NOTICE_GAP;
  emit('notice', { key, ...extra });
}

/**
 * Advance the game by one rendered frame.
 * @param {object} state GameState
 * @param {World} world
 * @param {{dirX:number, thrust:boolean, down:boolean, rescue:boolean}} input held keys
 * @param {number} frameDt seconds since last frame (capped here)
 * @param {(name:string, data?:object)=>void} emit
 */
export function advance(state, world, input, frameDt, emit) {
  state.rt.acc += Math.min(Math.max(frameDt, 0), MAX_FRAME_DT);
  while (state.rt.acc >= STEP - 1e-9) {
    state.rt.acc -= STEP;
    tick(state, world, input, STEP, emit);
  }
}

/** One fixed simulation step of h seconds. Exported for tests. */
export function tick(state, world, input, h, emit) {
  const { pod, rt } = state;
  const stats = podStats(state.upgrades);
  for (const k in rt.noticeCooldown) rt.noticeCooldown[k] -= h;
  rt.invuln = Math.max(0, rt.invuln - h);
  rt.grounded = isGrounded(world, pod);
  state.stats.timePlayed += h;

  if (handleRescue(state, input, h, emit)) return;
  const locked = handleDig(state, world, input, stats, h, emit);

  const thrust = input.thrust && pod.fuel > 0 && !locked;
  if (thrust) pod.fuel = Math.max(0, pod.fuel - stats.thrustFuel * h);
  rt.thrusting = thrust;
  rt.digging = locked;
  rt.moving = input.dirX !== 0 && !locked;
  if (input.dirX !== 0) rt.facing = input.dirX;

  const { landedSpeed } = stepPhysics(pod, world, { dirX: input.dirX, thrust, locked }, stats, h);
  const fd = fallDamage(landedSpeed);
  if (fd > 0) applyDamage(state, fd, 'fall', emit);
  if (touchingLava(world, pod)) applyDamage(state, lavaTickDamage(), 'lava', emit);

  if (pod.hull <= 0) {
    const fee = applyDestruction(state);
    emit('pod-destroyed', { fee });
    return;
  }
  trackProgress(state, stats, h, emit);
}

/** FR-ECO-06: hold rescue for N seconds with an empty tank underground. */
function handleRescue(state, input, h, emit) {
  const { pod, rt } = state;
  if (pod.fuel > 0 || !isUnderground(pod)) { rt.rescueHold = 0; return false; }
  notice(state, emit, 'no-fuel');
  if (!input.rescue) { rt.rescueHold = 0; return false; }
  rt.rescueHold += h;
  if (rt.rescueHold < POD.rescueHoldSeconds) return false;
  const fee = applyRescue(state);
  emit('rescued', { fee });
  return true;
}

/** FR-DIG-01..06. @returns {boolean} true while the drill is working (pod locked) */
function handleDig(state, world, input, stats, h, emit) {
  const { pod, rt } = state;
  const target = digTarget(world, pod, input, rt.grounded);
  if (!target) { rt.dig = null; return false; }
  const info = digInfo(world, target.c, target.r);
  if (info.hardness == null) { rt.dig = null; return false; }
  if (stats.drillTier < info.minTier) { rt.dig = null; notice(state, emit, 'drill-weak', { tier: info.minTier }); return false; }
  if (pod.fuel <= 0) { rt.dig = null; return false; }

  const d = rt.dig;
  if (!d || d.c !== target.c || d.r !== target.r) {
    rt.dig = { ...target, progress: 0, time: digSeconds(info, stats.drill) };
    emit('dig-start', rt.dig);
  }
  const dig = rt.dig;
  dig.progress += h;
  pod.fuel = Math.max(0, pod.fuel - POD.digFuelPerSecond * h);
  if (dig.dir === 'down') {
    // Center over the column so the pod drops cleanly into the hole.
    const goal = dig.c + 0.5 - POD.width / 2;
    const step = POD.digAlignSpeed * h;
    pod.x += Math.max(-step, Math.min(step, goal - pod.x));
    if (dig.progress >= dig.time) pod.x = goal;
  }
  if (dig.progress < dig.time) return true;

  const res = completeDig(world, state, dig.c, dig.r, stats.cargoMax);
  rt.dig = null;
  emit('tile-changed', { c: dig.c, r: dig.r, from: res.tile });
  if (res.ore && !res.lost) emit('ore-collected', { ore: res.ore, cargo: cargoCount(pod.cargo) });
  if (res.lost) notice(state, emit, 'cargo-full');
  if (res.gas) applyDamage(state, HAZARDS.gasBurst, 'gas', emit);
  if (res.core && !state.flags.coreRecovered) {
    state.flags.coreRecovered = true;
    emit('core-recovered');
  }
  return false;
}

/** Depth record, layer notices, fuel warnings and the autosave timer. */
function trackProgress(state, stats, h, emit) {
  const { pod, rt } = state;
  const depth = podDepth(pod);
  if (depth > state.stats.maxDepth) state.stats.maxDepth = Math.floor(depth);

  const layer = layerIndexAt(Math.floor(depth));
  if (layer !== rt.layer) {
    rt.layer = layer;
    if (layer >= 0) emit('layer-entered', { index: layer, name: LAYERS[layer].name });
  }

  const share = pod.fuel / stats.fuelMax;
  if (share > HAZARDS.lowFuelWarn) rt.lowFuelStage = 0;
  else if (share <= HAZARDS.lowFuelAlarm && rt.lowFuelStage < 2) {
    rt.lowFuelStage = 2; emit('low-fuel', { level: 2 });
  } else if (rt.lowFuelStage < 1) {
    rt.lowFuelStage = 1; emit('low-fuel', { level: 1 });
  }

  if (isUnderground(pod)) {
    rt.sinceAutosave += h;
    if (rt.sinceAutosave >= AUTOSAVE_SECONDS) { rt.sinceAutosave = 0; emit('autosave-due'); }
  }
}
