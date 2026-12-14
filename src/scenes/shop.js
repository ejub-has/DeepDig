// Shop overlay (FR-ECO-01..05, FR-UI-06): sell, refuel, repair, five upgrade tracks.
// Keyboard (arrows, Enter, Esc) and mouse both work. Every transaction autosaves (FR-SAV-01).

import { h, btn, ghost, Screen } from '../ui/dom.js';
import { ORES } from '../data/ores.js';
import { UPGRADES, TRACKS } from '../data/upgrades.js';
import { PRICES } from '../data/prices.js';
import { podStats, cargoCount } from '../systems/state.js';
import { cargoValue, sellAll, buyFuel, buyRepair, buyUpgrade, upgradeOffer, grantFreeFuel, planRefill } from '../systems/economy.js';

export class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  create() {
    this.session = this.registry.get('session');
    this.state = this.session.run.state;
    this.bus = this.game.events;
    this.state.flags.hints.sell = true;
    this.state.rt.lowFuelStage = 0;              // a new trip starts here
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
    const focusedId = document.activeElement?.dataset?.id;
    const s = this.state;
    const stats = podStats(s.upgrades);
    const sale = cargoValue(s.pod.cargo);
    const fuelFill = planRefill(s.pod.fuel, stats.fuelMax, Infinity, s.cash, PRICES.fuelPerUnit);
    const fuel10 = planRefill(s.pod.fuel, stats.fuelMax, PRICES.refuelStep, s.cash, PRICES.fuelPerUnit);
    const hullFill = planRefill(s.pod.hull, stats.hullMax, Infinity, s.cash, PRICES.repairPerPoint);
    const hull10 = planRefill(s.pod.hull, stats.hullMax, PRICES.refuelStep, s.cash, PRICES.repairPerPoint);

    const cargoLines = sale.lines.length
      ? sale.lines.map((l) => h('div.line', {}, h('span', {}, h(`i.ore-dot.${ORES[l.ore].marker}`, { style: `background:${ORES[l.ore].color}` }),
        `${l.count} × ${ORES[l.ore].name} @ ${l.price}`), h('span.num', {}, l.total)))
      : [h('div.muted', {}, 'Cargo is empty.')];

    const panel = h('div.card.shop', { role: 'dialog', 'aria-label': 'Base shop' },
      h('div.spread', {}, h('div', {}, h('h2', {}, 'Base shop'), h('div.muted', {}, 'Arrows to move, Enter to choose, Esc to leave')),
        h('div', { style: 'text-align:right' }, h('div.label', {}, 'Cash'), h('div.num', { style: 'font-size:28px;font-weight:600' }, s.cash.toLocaleString('en-US')))),
      this.message ? h('div.msg', {}, this.message) : null,
      h('div.shop-grid', {},
        h('section', {},
          h('h3', {}, `Cargo ${cargoCount(s.pod.cargo)} / ${stats.cargoMax}`), ...cargoLines,
          btn(`Sell all for ${sale.total}`, () => this.act(() => sale.total > 0 && sellAll(s), 'sell'), { disabled: sale.total === 0, 'data-id': 'sell' }),
          h('h3', { style: 'margin-top:8px' }, `Fuel ${s.pod.fuel.toFixed(1)} / ${stats.fuelMax}`),
          h('div.row', {},
            ghost(`+${PRICES.refuelStep} (${fuel10.cost})`, () => this.act(() => buyFuel(s, PRICES.refuelStep).units > 0), { disabled: fuel10.units <= 0, 'data-id': 'fuel10' }),
            ghost(`Fill (${fuelFill.cost})`, () => this.act(() => buyFuel(s).units > 0), { disabled: fuelFill.units <= 0, 'data-id': 'fuelAll' })),
          h('h3', { style: 'margin-top:8px' }, `Hull ${Math.ceil(s.pod.hull)} / ${stats.hullMax}`),
          h('div.row', {},
            ghost(`+${PRICES.refuelStep} (${hull10.cost})`, () => this.act(() => buyRepair(s, PRICES.refuelStep).units > 0), { disabled: hull10.units <= 0, 'data-id': 'hull10' }),
            ghost(`Repair all (${hullFill.cost})`, () => this.act(() => buyRepair(s).units > 0), { disabled: hullFill.units <= 0, 'data-id': 'hullAll' }))),
        h('section', {}, h('h3', {}, 'Upgrades'), ...TRACKS.map((t) => this.upgradeRow(t, stats)))),
      h('div.row', { style: 'justify-content:flex-end' }, btn('Leave shop', () => this.close(), { 'data-id': 'leave' })));

    this.screen.show(panel, () => this.close());
    const again = focusedId && this.screen.node.querySelector(`[data-id="${focusedId}"]:not(:disabled)`);
    if (again) again.focus();
  }

  upgradeRow(track, stats) {
    const u = UPGRADES[track];
    const offer = upgradeOffer(this.state, track);
    const cur = u.tiers[offer.tier - 1];
    const fmt = (t) => (track === 'engine' ? `${t.v} m/s, ${t.fuel} fuel/s` : `${t.v}`);
    const label = offer.maxed ? 'Maxed' : `Buy ${offer.cost.toLocaleString('en-US')}`;
    return h('div.up-row', {},
      h('div', {}, h('b', {}, u.name), h('div.muted', { style: 'font-size:16px' },
        offer.maxed ? `${u.stat}: ${fmt(cur)}` : `${u.stat}: ${fmt(cur)} → ${fmt(offer.next)}`)),
      ghost(label, () => this.act(() => buyUpgrade(this.state, track)), {
        disabled: offer.maxed || !offer.affordable, 'data-id': `up-${track}`,
        'aria-label': `${u.name} tier ${offer.tier}${offer.maxed ? ', maxed' : `, next costs ${offer.cost}`}` }),
      h('div.pips', { 'aria-hidden': 'true' }, ...[1, 2, 3, 4, 5].map((i) => h(`i${i <= offer.tier ? '.on' : ''}`))));
  }

  close() {
    this.session.input.clear();
    this.scene.stop();
    this.scene.resume('Game');
  }
}
