// Ending overlay (FR-PRG-02, D-05): summary, then keep exploring or start a new game.

import { h, btn, ghost, Screen, confirmBox } from '../ui/dom.js';
import { statsRows } from '../ui/panels.js';

export class EndingScene extends Phaser.Scene {
  constructor() { super('Ending'); }

  create() {
    this.session = this.registry.get('session');
    const { state } = this.session.run;
    state.flags.endingReached = true;
    this.session.save();
    this.screen = new Screen(this);
    const panel = h('div.card.panel', {},
      h('span.eyebrow', {}, 'Core Shard recovered'),
      h('div.title-logo', { style: 'font-size:48px' }, h('span.grad', {}, 'You reached the core')),
      h('p.muted', {}, 'The shard is yours. Here is how the run went.'),
      statsRows(state.stats),
      h('nav.menu', {},
        btn('Keep exploring', () => this.keepExploring()),
        ghost('New game', () => this.newGame())));
    this.screen.show(panel, () => this.keepExploring());
  }

  keepExploring() {
    this.session.input.clear();
    this.scene.stop();
    this.scene.resume('Game');
  }

  async newGame() {
    const yes = await confirmBox('Start a new game?', 'This replaces your saved game. It cannot be undone.', 'Start new game');
    if (!yes) return;
    this.session.newGame();
    this.scene.stop('Hud');
    this.scene.stop('Game');
    this.scene.stop();
    this.scene.start('Game');
  }
}
