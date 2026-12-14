// Boot scene: turns the canvas-drawn art into textures, then shows the title (TC-08).

import { drawTileset } from '../ui/art.js';
import { drawDrill, drawFlame, drawCracks, drawSky, drawBase, drawPixel, drawElevator } from '../ui/sprites.js';
import { TILE_PX as S } from '../config.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    const tx = this.textures;
    tx.addCanvas('tiles', drawTileset());
    for (let t = 1; t <= 5; t++) tx.addCanvas(`drill-${t}`, drawDrill(t));
    tx.addCanvas('flame', drawFlame(false));
    tx.addCanvas('flame-blue', drawFlame(true));
    tx.addCanvas('elevator', drawElevator());
    tx.addCanvas('sky', drawSky());
    tx.addCanvas('base', drawBase());
    tx.addCanvas('px', drawPixel());
    const cracks = tx.addCanvas('cracks', drawCracks());
    for (let i = 0; i < 3; i++) cracks.add(i, 0, i * S, 0, S, S);
    this.scene.start('Title');
  }
}
