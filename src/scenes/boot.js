// Boot scene: turns the canvas-drawn art into textures, then shows the title (TC-08).

import { drawTileset } from '../ui/art.js';
import { drawPod, drawDrill, drawFlame, drawCracks, drawSky, drawBase, drawPixel } from '../ui/sprites.js';
import { TILE_PX as S } from '../config.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    const tx = this.textures;
    tx.addCanvas('tiles', drawTileset());
    tx.addCanvas('pod0', drawPod(0));
    tx.addCanvas('pod1', drawPod(1));
    tx.addCanvas('drill', drawDrill());
    tx.addCanvas('flame', drawFlame());
    tx.addCanvas('sky', drawSky());
    tx.addCanvas('base', drawBase());
    tx.addCanvas('px', drawPixel());
    const cracks = tx.addCanvas('cracks', drawCracks());
    for (let i = 0; i < 3; i++) cracks.add(i, 0, i * S, 0, S, S);
    this.scene.start('Title');
  }
}
