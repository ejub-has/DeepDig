// Title scene: New Game, Continue, Controls, Settings, Credits (FR-UI-02, FR-SAV-04/05).

import { h, btn, ghost, Screen } from '../ui/dom.js';
import { settingsPanel, controlsPanel, creditsPanel } from '../ui/panels.js';
import { newGamePanel } from '../ui/paint.js';
import { VIEW_W, VIEW_H } from '../config.js';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    this.session = this.registry.get('session');
    this.add.image(0, 0, 'sky').setOrigin(0).setDisplaySize(VIEW_W * 1.6, VIEW_H).setAlpha(0.9);
    this.screen = new Screen(this, { dim: false });
    this.probe = this.session.probeSave();
    this.menu();
  }

  menu() {
    const { session, probe } = this;
    const hasSave = probe.status === 'ok';
    const notes = [];
    if (probe.status === 'invalid') {
      notes.push(h('div.msg.bad', {}, 'Your save could not be read. A backup copy was kept. Start a new game to continue playing.'));
    }
    if (!session.storageOk) {
      notes.push(h('div.msg', {}, 'Browser storage is unavailable, so progress cannot be saved. You can still play.'));
    }
    const panel = h('div.card.panel', {},
      h('span.eyebrow', {}, 'A mining game'),
      h('div.title-logo', {}, 'Deep ', h('span.grad', {}, 'Dig')),
      h('p.muted', { style: 'margin:12px 0 0' }, 'Dig down, collect ore, get back before the fuel runs out. Upgrade, go deeper, recover the Core Shard.'),
      ...notes,
      h('nav.menu', {},
        btn('New Game', () => this.newGame()),
        btn('Continue', () => this.continueGame(), { disabled: !hasSave, title: hasSave ? '' : 'No saved game' }),
        ghost('Controls', () => this.screen.show(controlsPanel(() => this.menu()), () => this.menu())),
        ghost('Settings', () => this.screen.show(settingsPanel(session, () => this.menu()), () => this.menu())),
        ghost('Credits', () => this.screen.show(creditsPanel(() => this.menu()), () => this.menu()))));
    this.screen.show(panel);
  }

  /** Pick a pod color first (FR-VIS-02); the old save is replaced only once the game starts. */
  newGame() {
    const back = () => this.menu();
    this.screen.show(newGamePanel({
      hasSave: this.probe.status === 'ok', onBack: back,
      onStart: (paint) => { this.session.newGame(paint); this.startGame(); },
    }), back);
  }

  continueGame() {
    if (this.session.continueGame()) this.startGame();
    else { this.probe = this.session.probeSave(); this.menu(); }
  }

  startGame() {
    this.session.input.clear();
    this.scene.start('Game');
  }
}
