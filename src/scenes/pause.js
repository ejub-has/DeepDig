// Pause overlay (FR-UI-03): stops game time, saves (FR-SAV-01), offers settings and quitting.

import { h, btn, ghost, Screen } from '../ui/dom.js';
import { settingsPanel, statsPanel, controlsPanel } from '../ui/panels.js';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create() {
    this.session = this.registry.get('session');
    this.saved = this.session.save();
    this.screen = new Screen(this, { retro: true });
    this.menu();
  }

  menu() {
    const back = () => this.menu();
    const panel = h('div.card.panel', {},
      h('h2', {}, 'Paused'),
      h('p.muted', { style: 'margin:8px 0 0' }, this.saved ? 'Game saved.' : 'Progress could not be saved: browser storage is unavailable.'),
      h('nav.menu', {},
        btn('Resume', () => this.resume()),
        ghost('Settings', () => this.screen.show(settingsPanel(this.session, back), back)),
        ghost('Statistics', () => this.screen.show(statsPanel(this.session.run.state.stats, back), back)),
        ghost('Controls', () => this.screen.show(controlsPanel(back), back)),
        ghost('Quit to title', () => this.quit())));
    this.screen.show(panel, () => this.resume());
  }

  resume() {
    this.session.input.clear();
    this.scene.stop();
    this.scene.resume('Game');
  }

  quit() {
    this.session.save();
    this.scene.stop('Hud');
    this.scene.stop('Game');
    this.scene.start('Title');
  }
}
