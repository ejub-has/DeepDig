// Shop tab contents: trade, upgrades, gear, elevator (FR-ECO-02..05, FR-ITM-01, FR-ELV-02).
// Each function gets ctx = { state, stats, act } and returns a DOM node.

import { h, btn, ghost } from './dom.js';
import { ORES } from '../data/ores.js';
import { UPGRADES, TRACKS } from '../data/upgrades.js';
import { LIGHT } from '../data/light.js';
import { PRICES } from '../data/prices.js';
import { ITEMS, ITEM_KEYS, ELEVATORS } from '../data/items.js';
import { cargoCount } from '../systems/state.js';
import { cargoValue, sellAll, buyFuel, buyRepair, buyUpgrade, upgradeOffer, planRefill } from '../systems/economy.js';
import { buyItem, ride } from '../systems/gadgets.js';

const coins = (n) => n.toLocaleString('en-US');

export function tradeTab({ state: s, stats, act }) {
  const sale = cargoValue(s.pod.cargo, s);
  const plan = (cur, max, want, per) => planRefill(cur, max, want, s.cash, per);
  const fuelFill = plan(s.pod.fuel, stats.fuelMax, Infinity, PRICES.fuelPerUnit);
  const fuel10 = plan(s.pod.fuel, stats.fuelMax, PRICES.refuelStep, PRICES.fuelPerUnit);
  const hullFill = plan(s.pod.hull, stats.hullMax, Infinity, PRICES.repairPerPoint);
  const hull10 = plan(s.pod.hull, stats.hullMax, PRICES.refuelStep, PRICES.repairPerPoint);
  const lines = sale.lines.length
    ? sale.lines.map((l) => h('div.line', {}, h('span', {}, h(`i.ore-dot.${ORES[l.ore].marker}`, { style: `background:${ORES[l.ore].color}` }),
      `${l.count} × ${ORES[l.ore].name} @ ${l.price}`), h('span.num', {}, l.total)))
    : [h('div.muted', {}, 'Cargo is empty.')];
  return h('div.shop-grid', {},
    h('section', {}, h('h3', {}, `Cargo ${cargoCount(s.pod.cargo)} / ${stats.cargoMax}`), ...lines,
      btn(`Sell all for ${coins(sale.total)}`, () => act(() => sale.total > 0 && sellAll(s), 'sell'), { disabled: sale.total === 0, 'data-id': 'sell' })),
    h('section', {},
      h('h3', {}, `Fuel ${s.pod.fuel.toFixed(1)} / ${stats.fuelMax}`),
      h('div.row', {},
        ghost(`+${PRICES.refuelStep} (${fuel10.cost})`, () => act(() => buyFuel(s, PRICES.refuelStep).units > 0), { disabled: fuel10.units <= 0, 'data-id': 'fuel10' }),
        ghost(`Fill (${fuelFill.cost})`, () => act(() => buyFuel(s).units > 0), { disabled: fuelFill.units <= 0, 'data-id': 'fuelAll' })),
      h('h3', { style: 'margin-top:8px' }, `Hull ${Math.ceil(s.pod.hull)} / ${stats.hullMax}`),
      h('div.row', {},
        ghost(`+${PRICES.refuelStep} (${hull10.cost})`, () => act(() => buyRepair(s, PRICES.refuelStep).units > 0), { disabled: hull10.units <= 0, 'data-id': 'hull10' }),
        ghost(`Repair all (${hullFill.cost})`, () => act(() => buyRepair(s).units > 0), { disabled: hullFill.units <= 0, 'data-id': 'hullAll' }))));
}

export function upgradesTab({ state, act }) {
  const row = (track) => {
    const u = UPGRADES[track];
    const offer = upgradeOffer(state, track);
    const cur = u.tiers[offer.tier - 1];
    const fmt = (t) => {
      if (track === 'engine') return `${t.v} m/s, ${t.fuel} fuel/s`;
      if (track === 'lamp') return `${t.v} blocks, ${Math.round((t.level / LIGHT.max) * 100)}%`;
      return `${t.v}`;
    };
    return h('div.up-row', {},
      h('div', {}, h('b', {}, u.name), h('div.muted', {}, offer.maxed ? `${u.stat}: ${fmt(cur)}` : `${u.stat}: ${fmt(cur)} → ${fmt(offer.next)}`)),
      ghost(offer.maxed ? 'Maxed' : `Buy ${coins(offer.cost)}`, () => act(() => buyUpgrade(state, track)), {
        disabled: offer.maxed || !offer.affordable, 'data-id': `up-${track}`,
        'aria-label': `${u.name} tier ${offer.tier}${offer.maxed ? ', maxed' : `, next costs ${offer.cost}`}` }),
      h('div.pips', { 'aria-hidden': 'true' }, ...[1, 2, 3, 4, 5].map((i) => h(`i${i <= offer.tier ? '.on' : ''}`))));
  };
  return h('section.solo', {}, h('div.muted', {}, 'Your pod changes look as its parts improve.'), ...TRACKS.map(row));
}

export function gearTab({ state, act }) {
  return h('section.solo', {}, h('div.muted', {}, 'Single-use items. Use them anywhere with keys 1 to 4.'),
    ...ITEM_KEYS.map((k) => {
      const it = ITEMS[k];
      const full = state.items[k] >= it.max;
      return h('div.up-row', {},
        h('div', {}, h('b', {}, `${it.key} · ${it.name}`), h('div.muted', {}, `${it.desc}. Carrying ${state.items[k]} / ${it.max}`)),
        ghost(full ? 'Full' : `Buy ${it.price}`, () => act(() => buyItem(state, k)), { disabled: full || state.cash < it.price, 'data-id': `item-${k}` }),
        h('div.pips', { 'aria-hidden': 'true' }, ...Array.from({ length: it.max }, (_, i) => h(`i${i < state.items[k] ? '.on' : ''}`))));
    }));
}

/** Rides from the base to any built station. onRide closes the shop afterwards. */
export function elevatorTab({ state }, onRide) {
  const built = Object.keys(ELEVATORS).filter((li) => state.elevators[li]);
  return h('section.solo', {},
    h('div.muted', {}, 'Build a station by pressing E while standing in layer 3 or deeper. Ride free from here.'),
    ...Object.entries(ELEVATORS).map(([li, e]) => h('div.up-row', {},
      h('div', {}, h('b', {}, e.name), h('div.muted', {}, state.elevators[li] ? `Layer ${Number(li) + 1} station` : `Not built (costs ${coins(e.cost)} on site)`)),
      ghost('Ride', () => { ride(state, li); onRide(); }, { disabled: !state.elevators[li], 'data-id': `ride-${li}` }))),
    built.length ? null : h('div.msg', {}, 'No stations yet.'));
}
