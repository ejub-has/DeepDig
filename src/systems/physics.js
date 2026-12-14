// Pod movement and grid collision (FR-PLY-01..04, D-04 = own grid collision).
// Plain function on plain data: runs the same in the browser and in Node tests.

import { POD } from '../data/pod.js';

const EPS = 1e-4;

/** True if the box overlaps any solid tile. */
function overlapsSolid(world, x, y, w, h) {
  const c0 = Math.floor(x + EPS), c1 = Math.floor(x + w - EPS);
  const r0 = Math.floor(y + EPS), r1 = Math.floor(y + h - EPS);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    if (world.isSolid(c, r)) return true;
  }
  return false;
}

/** Is there solid ground directly under the pod? */
export function isGrounded(world, pod) {
  return overlapsSolid(world, pod.x, pod.y + POD.height + 2 * EPS, POD.width, EPS);
}

/** Is the pod pressed against a solid tile on side dir (-1 or 1)? */
export function touchingSide(world, pod, dir) {
  // Probe one column just past the edge. (A box probe here once collapsed to zero columns
  // on the left side after a wall clamp, which made left digging impossible.)
  const c = Math.floor(dir < 0 ? pod.x - 2 * EPS : pod.x + POD.width + 2 * EPS);
  const r0 = Math.floor(pod.y + EPS), r1 = Math.floor(pod.y + POD.height - EPS);
  for (let r = r0; r <= r1; r++) if (world.isSolid(c, r)) return true;
  return false;
}

/**
 * Advance the pod by one fixed step h seconds.
 * @param {object} pod position and velocity, changed in place
 * @param {object} world
 * @param {{dirX:number, thrust:boolean, locked:boolean}} ctl locked = digging, no free movement
 * @param {{climbSpeed:number}} stats
 * @param {number} h step in seconds
 * @returns {{landedSpeed:number}} landing speed when the pod hit ground this step, else 0
 */
export function stepPhysics(pod, world, ctl, stats, h) {
  let landedSpeed = 0;
  pod.vx = ctl.locked ? 0 : ctl.dirX * POD.moveSpeed;
  if (ctl.thrust) {
    pod.vy = Math.max(pod.vy - POD.thrustAccel * h, -stats.climbSpeed);
  } else if (!ctl.locked) {
    pod.vy = Math.min(pod.vy + POD.gravity * h, POD.terminalSpeed);
  }

  // Horizontal axis first, then vertical: each axis resolves against the grid alone.
  if (pod.vx !== 0) {
    const nx = pod.x + pod.vx * h;
    if (!overlapsSolid(world, nx, pod.y, POD.width, POD.height)) pod.x = nx;
    else {
      pod.x = pod.vx > 0 ? Math.floor(nx + POD.width - EPS) - POD.width - EPS : Math.floor(nx + EPS) + 1 + EPS;
      if (overlapsSolid(world, pod.x, pod.y, POD.width, POD.height)) pod.x = nx - pod.vx * h;
      pod.vx = 0;
    }
  }
  if (pod.vy !== 0) {
    const ny = pod.y + pod.vy * h;
    if (!overlapsSolid(world, pod.x, ny, POD.width, POD.height)) pod.y = ny;
    else {
      if (pod.vy > 0) {
        landedSpeed = pod.vy;
        pod.y = Math.floor(ny + POD.height - EPS) - POD.height - EPS;
      } else {
        pod.y = Math.floor(ny + EPS) + 1 + EPS;
      }
      if (overlapsSolid(world, pod.x, pod.y, POD.width, POD.height)) pod.y = ny - pod.vy * h;
      pod.vy = 0;
    }
  }
  return { landedSpeed };
}
