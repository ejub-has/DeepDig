// Digging rules (FR-DIG-01..06): what can be dug, how long it takes, and what it yields.

import { T, TILES } from '../data/tiles.js';
import { LAYERS } from '../data/layers.js';
import { POD } from '../data/pod.js';
import { layerIndexAt } from './worldgen.js';
import { depthOfRow } from './world.js';
import { touchingSide } from './physics.js';
import { cargoCount } from './state.js';

const MAIN_OF = { dirt: T.DIRT, stone: T.STONE, 'stone+hardrock': T.STONE, hardrock: T.HARDROCK };

/**
 * Hardness and minimum tier of a tile, resolving gas pockets to their layer's main tile.
 * @returns {{hardness:number|null, minTier:number}}
 */
export function digInfo(world, c, r) {
  const id = world.get(c, r);
  const t = TILES[id];
  if (id === T.GAS) {
    const layer = LAYERS[Math.max(0, layerIndexAt(depthOfRow(r)))];
    const base = TILES[MAIN_OF[layer.main]];
    return { hardness: base.hardness, minTier: base.minTier };
  }
  return { hardness: t.hardness, minTier: t.minTier };
}

/**
 * Which tile the player is drilling into this step, if any.
 * Down digs need the pod on the ground; side digs need it on the ground and pressed
 * against the wall, so the pod always fits the hole it makes (decision G-01).
 * @returns {{c:number, r:number, dir:string}|null}
 */
export function digTarget(world, pod, input, grounded) {
  if (!grounded || input.thrust) return null;
  const cx = pod.x + POD.width / 2;
  if (input.down && input.dirX === 0) {
    const c = Math.floor(cx), r = Math.floor(pod.y + POD.height + 0.01);
    return world.isSolid(c, r) ? { c, r, dir: 'down' } : null;
  }
  if (input.dirX !== 0 && touchingSide(world, pod, input.dirX)) {
    const c = input.dirX < 0 ? Math.floor(pod.x - 0.01) : Math.floor(pod.x + POD.width + 0.01);
    const r = Math.floor(pod.y + POD.height / 2);
    return world.isSolid(c, r) ? { c, r, dir: input.dirX < 0 ? 'left' : 'right' } : null;
  }
  return null;
}

/** Seconds needed to dig a tile with a drill power, or null if not diggable. */
export function digSeconds(info, drillPower) {
  if (info.hardness == null) return null;
  return info.hardness / drillPower;
}

/**
 * Remove a dug tile and apply what it yields (FR-DIG-03, -05, -06).
 * @returns {{ore:string|null, lost:boolean, gas:boolean, core:boolean}}
 */
export function completeDig(world, state, c, r, cargoMax) {
  const id = world.get(c, r);
  const t = TILES[id];
  world.set(c, r, T.AIR);
  const out = { tile: id, ore: null, lost: false, gas: id === T.GAS, core: !!t.core };
  if (t.ore) {
    out.ore = t.ore;
    if (cargoCount(state.pod.cargo) < cargoMax) {
      state.pod.cargo[t.ore] += 1;
      state.stats.ore[t.ore] += 1;
    } else {
      out.lost = true;
    }
  }
  return out;
}
