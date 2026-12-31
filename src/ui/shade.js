// Darkness overlay (FR-LGT-01..04): a small texture with one pixel per on-screen tile, stretched over
// the view with smooth filtering, so light fades softly between tiles. Presentation only.

import { WORLD, TILE_PX as S } from '../config.js';
import { POD } from '../data/pod.js';
import { T } from '../data/tiles.js';
import { staticLight, podLight, brightness } from '../systems/lighting.js';
import { podStats } from '../systems/state.js';
import { LIGHT } from '../data/light.js';

const MARGIN = 2;

export class Shade {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.dirty = true;
    const cam = scene.cameras.main;
    this.w = Math.ceil(cam.width / S) + MARGIN * 2 + 1;
    this.h = Math.ceil(cam.height / S) + MARGIN * 2 + 1;
    this.tex = scene.textures.createCanvas('shade', this.w, this.h);
    this.ctx = this.tex.getContext();
    this.img = this.ctx.createImageData(this.w, this.h);
    this.sprite = scene.add.image(0, 0, 'shade').setOrigin(0).setScale(S).setDepth(50);
    scene.events.once('shutdown', () => scene.textures.remove('shade'));
  }

  /** The world changed (a tile was dug or blasted): recompute sky and lava light next frame. */
  invalidate() { this.dirty = true; }

  /** Redraw the darkness for the current camera view. */
  update(state) {
    const { world } = this;
    if (this.dirty) { this.light = staticLight(world); this.dirty = false; }
    const view = this.scene.cameras.main.worldView;
    const c0 = Math.floor(view.x / S) - MARGIN, r0 = Math.floor(view.y / S) - MARGIN;
    const { pod, rt } = state;
    const center = { x: pod.x + POD.width / 2, y: pod.y + POD.height / 2 };
    const dyn = podLight(world, center, rt.lampOn ? podStats(state.upgrades).lamp : LIGHT.podGlow);
    const data = this.img.data;
    for (let y = 0; y < this.h; y++) {
      const r = r0 + y;
      for (let x = 0; x < this.w; x++) {
        const c = c0 + x;
        let a = 0;
        if (r >= WORLD.skyRows && c >= 0 && c < world.cols && r < world.rows) {
          const i = r * world.cols + c;
          // Lava is the light source itself, so it always shows at full brightness.
          a = world.tiles[i] === T.LAVA ? 0 : 1 - brightness(Math.max(this.light[i], dyn.get(i) ?? 0), r);
        } else if (r >= world.rows) a = 1;
        const p = (y * this.w + x) * 4;
        data[p] = 4; data[p + 1] = 3; data[p + 2] = 10; data[p + 3] = Math.round(a * 255);
      }
    }
    this.ctx.putImageData(this.img, 0, 0);
    this.tex.refresh();
    // Uploading resets the filter to the game's hard-edged pixel art setting, so set it every time.
    this.tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    // Pixel centers sit on tile centers, so smooth filtering blends from one tile's middle to the next.
    this.sprite.setPosition(c0 * S, r0 * S);
  }
}
