// Shop overlay (FR-ECO-01..05, FR-UI-06, FR-ITM-01, FR-PRK-02, FR-ELV-02), in tabs.
// Keyboard (arrows, Enter, Esc) and mouse both work. Every transaction autosaves (FR-SAV-01).

import { h, btn, Screen } from '../ui/dom.js';
import { podStats } from '../systems/state.js';
import { grantFreeFuel } from '../systems/economy.js';
import { buyPerk, perkPoints } from '../systems/progression.js';
import { paintTab } from '../ui/paint.js';
import { tradeTab, upgradesTab, gearTab, elevatorTab } from '../ui/shoptabs.js';
import { perksBody } from '../ui/progress.js';

const TABS = [['trade', 'Trade'], ['upgrades', 'Upgrades'], ['gear', 'Gear'], ['perks', 'Perks'], ['elevator', 'Elevator'], ['paint', 'Paint']];

export class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  create() {
    this.session = this.registry.get('session');
    this.state = this.session.run.state;
    this.bus = this.game.events;
    this.state.flags.hints.sell = true;
    this.state.rt.lowFuelStage = 0;              // a new trip starts here
    this.tab = 'trade';
    this.paintPick = this.state.paint;
    this.screen = new Screen(this);
    this.message = '';
    const free = grantFreeFuel(this.state);       // PT-06 soft-lock guard
    if (free > 0) { this.message = `The base crew gave you ${Math.round(free)} free fuel so you can keep going.`; this.session.save(); }
    this.render();
  }

  /** Run a transaction, then save, sound and redraw. */
  act(fn, okSound = 'buy') {
    const done = fn();
    this.session.sound.play(done ? okSound : 'deny');
    if (done) {
      if (!this.session.save()) this.bus.emit('notice', { key: 'save-failed' });
      this.bus.emit('cash-changed', { cash: this.state.cash });
    }
    this.render();
  }

  render() {
    this.scene.get('Game')?.emitHud?.();
    const focusedId = document.activeElement?.dataset?.id;
    const s = this.state;
    const ctx = { state: s, stats: podStats(s.upgrades), act: (fn, snd) => this.act(fn, snd) };
    const pts = perkPoints(s);
    const body = {
      trade: () => tradeTab(ctx),
      upgrades: () => upgradesTab(ctx),
      gear: () => gearTab(ctx),
      perks: () => h('section.solo', {}, perksBody(s, (id) => this.act(() => buyPerk(s, id)))),
      elevator: () => elevatorTab(ctx, () => { this.session.save(); this.close(); }),
      paint: () => paintTab(ctx, this.paintPick, (id) => { this.paintPick = id; this.render(); }),
    }[this.tab]();

    const panel = h('div.card.shop', { role: 'dialog', 'aria-label': 'Base shop' },
      h('div.spread', {}, h('div', {}, h('h2', {}, 'Base shop'), h('div.muted', {}, 'Arrows to move, Enter to choose, Esc to leave')),
        h('div', { style: 'text-align:right' }, h('div.label', {}, 'Cash'), h('div.num.coin', { style: 'font-size:28px;font-weight:600' }, s.cash.toLocaleString('en-US')))),
      this.message ? h('div.msg', {}, this.message) : null,
      h('div.tabs', { role: 'tablist' }, ...TABS.map(([id, label]) => h(`button.tab${this.tab === id ? '.on' : ''}`, {
        type: 'button', role: 'tab', 'aria-selected': String(this.tab === id), 'data-id': `tab-${id}`,
        onclick: () => { this.tab = id; this.render(); },
      }, id === 'perks' && pts > 0 ? `${label} (${pts})` : label))),
      body,
      h('div.row', { style: 'justify-content:flex-end' }, btn('Leave shop', () => this.close(), { 'data-id': 'leave' })));

    this.screen.show(panel, () => this.close());
    const again = focusedId && this.screen.node.querySelector(`[data-id="${focusedId}"]:not(:disabled)`);
    if (again) again.focus();
  }

  close() {
    this.session.input.clear();
    this.scene.stop();
    this.scene.resume('Game');
  }
}
