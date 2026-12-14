// Elevator overlay (FR-ELV-01/02): build a station here, or ride to the surface or another station.

import { h, btn, ghost, Screen } from '../ui/dom.js';
import { ELEVATORS } from '../data/items.js';
import { buildableLayer, stationHere, buildStation, ride } from '../systems/gadgets.js';

export class ElevatorScene extends Phaser.Scene {
  constructor() { super('Elevator'); }

  create() {
    this.session = this.registry.get('session');
    this.state = this.session.run.state;
    this.screen = new Screen(this);
    this.render();
  }

  render() {
    this.scene.get('Game')?.emitHud?.();
    const s = this.state;
    const here = stationHere(s);
    const can = buildableLayer(s);
    const items = [];
    if (can >= 0) {
      const e = ELEVATORS[can];
      items.push(h('p', {}, `Build the ${e.name} station here for ${e.cost.toLocaleString('en-US')} coins? You can ride to it from the base shop.`),
        btn(`Build (${e.cost.toLocaleString('en-US')})`, () => this.build(), { disabled: s.cash < e.cost }));
      if (s.cash < e.cost) items.push(h('div.msg', {}, `You have ${s.cash.toLocaleString('en-US')} coins.`));
    }
    if (here >= 0) {
      items.push(h('p', {}, `${ELEVATORS[here].name} station. Where to?`), btn('Surface base', () => this.go('surface')),
        ...Object.keys(s.elevators).filter((li) => Number(li) !== here).map((li) => btn(ELEVATORS[li].name, () => this.go(li))));
    }
    const panel = h('div.card.panel', {}, h('h2', {}, 'Elevator'), h('nav.menu', {}, ...items, ghost('Cancel', () => this.close())));
    this.screen.show(panel, () => this.close());
  }

  build() {
    const li = buildableLayer(this.state);
    if (!buildStation(this.state)) { this.session.sound.play('deny'); return; }
    this.session.sound.play('buy');
    this.session.save();
    this.game.events.emit('notice', { key: 'elevator-built', name: ELEVATORS[li].name });
    this.game.events.emit('elevators-changed');
    this.close();
  }

  go(dest) {
    ride(this.state, dest);
    this.session.sound.play('layer');
    this.session.save();
    this.close();
  }

  close() {
    this.session.input.clear();
    this.scene.stop();
    this.scene.resume('Game');
  }
}
