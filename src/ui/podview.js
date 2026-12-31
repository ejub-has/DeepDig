// Draws the pod from GameState each frame (FR-PLY-07): idle, moving, digging, thrusting, damaged.
// Presentation only: it reads state and never changes it.

import { POD } from '../data/pod.js';
import { HAZARDS } from '../data/prices.js';
import { TILE_PX as S } from '../config.js';
import { drawPod } from './sprites.js';

export class PodView {
  constructor(scene) {
    this.scene = scene;
    this.flame = scene.add.image(0, 0, 'flame').setOrigin(0.5, 0).setVisible(false);
    this.drill = scene.add.image(0, 0, 'drill-1').setOrigin(0, 0.5).setVisible(false);
    this.body = scene.add.image(0, 0, '__DEFAULT').setOrigin(0.5, 1);
    this.anchor = scene.add.rectangle(0, 0, 2, 2, 0, 0); // camera target at the pod center
    this.treadT = 0;
    this.smokeT = 0;
  }

  /** Texture for this paint, these upgrade tiers and tread frame, drawn on first use (FR-VIS-01). */
  podTexture(up, paint, frame) {
    const key = `pod-${paint}-${up.hull}${up.fuel}${up.cargo}${up.engine}-${frame}`;
    if (!this.scene.textures.exists(key)) this.scene.textures.addCanvas(key, drawPod(frame, up, paint));
    return key;
  }

  /**
   * @param {object} state GameState
   * @param {{hullMax:number}} stats current pod stats
   * @param {number} dt seconds since last frame
   * @param {import('./effects.js').Effects} fx
   */
  sync(state, stats, dt, fx) {
    const { pod, rt } = state;
    const cx = (pod.x + POD.width / 2) * S;
    const bottom = (pod.y + POD.height) * S;
    const jitter = rt.digging ? (Math.random() - 0.5) * 2 : 0;   // visual-only randomness
    this.body.setPosition(Math.round(cx + jitter), Math.round(bottom));
    this.body.setFlipX(rt.facing < 0);
    this.anchor.setPosition(cx, bottom - (POD.height * S) / 2);

    if (rt.moving && rt.grounded) this.treadT += dt;
    const up = state.upgrades;
    this.body.setTexture(this.podTexture(up, state.paint, Math.floor(this.treadT * 12) % 2));
    this.drill.setTexture(`drill-${up.drill}`);
    this.flame.setTexture(up.engine >= 4 ? 'flame-blue' : 'flame');
    // One dim pulse per hit: at most 2 per second even in lava (NFR-ACC-04).
    this.body.setAlpha(rt.invuln > 0 ? 0.45 : 1);

    this.flame.setVisible(rt.thrusting);
    if (rt.thrusting) {
      this.flame.setPosition(Math.round(cx), Math.round(bottom - 2));
      this.flame.setScale(1, 0.8 + Math.random() * 0.5);
    }

    const d = rt.dig;
    this.drill.setVisible(!!d);
    if (d) {
      if (d.dir === 'down') { this.drill.setAngle(90); this.drill.setPosition(Math.round(cx), Math.round(bottom - 4)); }
      else if (d.dir === 'left') { this.drill.setAngle(180); this.drill.setPosition(Math.round(cx - 12), Math.round(bottom - 12)); }
      else { this.drill.setAngle(0); this.drill.setPosition(Math.round(cx + 12), Math.round(bottom - 12)); }
    }

    const hullShare = pod.hull / stats.hullMax;
    if (hullShare < HAZARDS.lowHullWarn) {
      this.smokeT -= dt;
      if (this.smokeT <= 0) { this.smokeT = 0.25; fx.smoke(cx, bottom - 20); }
    }
  }
}
