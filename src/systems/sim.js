// The update step: reads held input, applies rules, changes state, emits events (05 section 2).
// Runs at a fixed 240 Hz inside a capped frame time, so behavior matches at any frame rate.

import { POD } from '../data/pod.js';
import { HAZARDS, DIG_MEMORY_MAX } from '../data/prices.js';
import { LAYERS } from '../data/layers.js';
import { WORLD, BASE, SIM_HZ, MAX_FRAME_DT, AUTOSAVE_SECONDS } from '../config.js';
import { podStats } from './state.js';
import { stepPhysics, isGrounded } from './physics.js';
import { digTarget, digInfo, digSeconds } from './mining.js';
import { harvest, report, drillCan } from './harvest.js';
import { mods } from './progression.js';
import { PLAIN } from '../data/tiles.js';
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
  let inp = input;
  while (state.rt.acc >= STEP - 1e-9) {
    state.rt.acc -= STEP;
    tick(state, world, inp, STEP, emit);
    if (inp.jump) inp = { ...inp, jump: false };   // a jump press counts once per frame
  }
}

/** One fixed simulation step of h seconds. Exported for tests. */
export function tick(state, world, input, h, emit) {
  const { pod, rt } = state;
  const stats = podStats(state.upgrades);
  const md = mods(state);
  stats.drillTier += md.tierBonus;
  for (const k in rt.noticeCooldown) rt.noticeCooldown[k] -= h;
  rt.burstCd = Math.max(0, rt.burstCd - h);
  rt.invuln = Math.max(0, rt.invuln - h);
  rt.grounded = isGrounded(world, pod);
  state.stats.timePlayed += h;

  if (handleRescue(state, input, h, emit)) return;
  const locked = handleDig(state, world, input, stats, md, h, emit);

  // FR-PLY-09: one free jump from the ground; no second jump in the air.
  if (input.jump && rt.grounded && !locked && !input.thrust) { pod.vy = -POD.jumpSpeed; emit('jump'); }

  const thrust = input.thrust && pod.fuel > 0 && !locked;
  if (thrust) pod.fuel = Math.max(0, pod.fuel - stats.thrustFuel * md.fuelMul * h);
  rt.thrusting = thrust;
  rt.digging = locked;
  rt.moving = input.dirX !== 0 && !locked;
  if (input.dirX !== 0) rt.facing = input.dirX;
  if (input.down && input.dirX === 0) rt.aimY = 1;
  else if (thrust) rt.aimY = -1;
  else if (input.dirX !== 0) rt.aimY = 0;

  const { landedSpeed } = stepPhysics(pod, world, { dirX: input.dirX, thrust, locked }, stats, h);
  const fd = fallDamage(landedSpeed);
  if (fd > 0) applyDamage(state, fd, 'fall', emit);
  if (touchingLava(world, pod)) applyDamage(state, lavaTickDamage(), 'lava', emit);
  applyHeat(state, md, h);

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

/** FR-HAZ-06: steady hull drain in hot layers; no invulnerability window. */
function applyHeat(state, md, h) {
  const li = layerIndexAt(Math.floor(podDepth(state.pod)));
  const dps = md.heatImmune || li < 0 ? 0 : (HAZARDS.heatDpsByLayer[li] ?? 0) * md.heatMul;
  state.rt.heat = dps;
  if (dps > 0) state.pod.hull = Math.max(0, state.pod.hull - dps * h);
}

/** FR-DIG-01..06. @returns {boolean} true while the drill is working (pod locked) */
function handleDig(state, world, input, stats, md, h, emit) {
  const { pod, rt } = state;
  const target = digTarget(world, pod, input, rt.grounded);
  const stop = () => { rememberDig(state); rt.dig = null; return false; };
  if (!target) return stop();
  const info = digInfo(world, target.c, target.r);
  if (info.hardness == null) return stop();
  if (stats.drillTier < info.minTier) { stop(); notice(state, emit, 'drill-weak', { tier: info.minTier }); return false; }
  if (pod.fuel <= 0) return stop();

  const d = rt.dig;
  if (!d || d.c !== target.c || d.r !== target.r) {
    rememberDig(state);
    const time = digSeconds(info, stats.drill) * md.digTimeMul;
    // FR-DIG-08: a tile dug part way before carries on from where it was left.
    const done = state.damage[`${target.c},${target.r}`] ?? 0;
    rt.dig = { ...target, progress: done * time, time };
    emit('dig-start', rt.dig);
  }
  const dig = rt.dig;
  dig.progress += h;
  pod.fuel = Math.max(0, pod.fuel - POD.digFuelPerSecond * md.fuelMul * h);
  if (dig.dir === 'down') {
    // Center over the column so the pod drops cleanly into the hole.
    const goal = dig.c + 0.5 - POD.width / 2;
    const step = POD.digAlignSpeed * h;
    pod.x += Math.max(-step, Math.min(step, goal - pod.x));
    if (dig.progress >= dig.time) pod.x = goal;
  }
  if (dig.progress < dig.time) return true;

  rt.dig = null;
  const before = state.stats.blocksMined;
  const results = [harvest(world, state, dig.c, dig.r, stats.cargoMax, md)];
  if (md.wide) {
    // Wide Bit (FR-PRK-03): digging down also clears plain rock left and right; digging sideways
    // clears only the block above, never the one below, so the floor stays put (G-30).
    const side = dig.dir === 'down' ? [[-1, 0], [1, 0]] : [[0, -1]];
    for (const [dc, dr] of side) {
      const c = dig.c + dc, r = dig.r + dr;
      if (PLAIN.has(world.get(c, r)) && drillCan(world, c, r, stats.drillTier)) {
        results.push(harvest(world, state, c, r, stats.cargoMax, md));
      }
    }
  }
  report(world, state, results, before, stats.cargoMax, md, emit);
  return false;
}

/** Keep the share of an unfinished dig so the tile doesn't start over (FR-DIG-08, G-41). */
function rememberDig(state) {
  const d = state.rt.dig;
  if (!d || d.progress <= 0 || d.progress >= d.time) return;
  const key = `${d.c},${d.r}`;
  delete state.damage[key];                       // re-insert so the newest is last
  state.damage[key] = Math.min(0.99, d.progress / d.time);
  const keys = Object.keys(state.damage);
  for (let i = 0; i < keys.length - DIG_MEMORY_MAX; i++) delete state.damage[keys[i]];
}

/** Depth record, layer notices, fuel warnings and the autosave timer. */
function trackProgress(state, stats, h, emit) {
  const { pod, rt } = state;
  const depth = podDepth(pod);
  if (depth > state.stats.maxDepth) state.stats.maxDepth = Math.floor(depth);

  const layer = layerIndexAt(Math.floor(depth));
  if (layer !== rt.layer) {
    rt.layer = layer;
    // A layer is announced with banner and sound only the first time it is reached (FR-UI-10, G-31).
    const seen = state.flags.layerSeen ?? (state.stats.maxDepth > 0 ? layerIndexAt(state.stats.maxDepth) - 1 : -1);
    const first = layer > seen;
    if (first || state.flags.layerSeen === undefined) state.flags.layerSeen = Math.max(seen, layer);
    if (layer >= 0) emit('layer-entered', { index: layer, name: LAYERS[layer].name, first });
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
