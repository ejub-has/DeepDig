// HUD overlay scene (FR-UI-01, FR-UI-09, FR-PRG-01, FR-DBG-01). It listens to events only and
// never reads game objects directly (TC-11).

import { h, mount, ghost } from '../ui/dom.js';
import { NOTICES, HINTS } from '../ui/text.js';
import { HAZARDS } from '../data/prices.js';
import { ITEMS, ITEM_KEYS } from '../data/items.js';
import { LAYERS } from '../data/layers.js';
import { touchPad, holdKey } from '../ui/touch.js';

const WORLD_DEPTH = LAYERS[LAYERS.length - 1].to;

const TOAST_MS = 2600;

export class HudScene extends Phaser.Scene {
  constructor() { super('Hud'); }

  create() {
    this.session = this.registry.get('session');
    this.debugOn = this.session.debug;
    this.build();
    const bus = this.game.events;
    const on = {
      'hud-frame': (d) => this.frame(d),
      notice: (d) => this.toast(d),
      'layer-entered': (d) => { if (d.first) this.banner(d); },
      'pod-damaged': () => this.hurt(),
      'toggle-debug': () => { this.debugOn = !this.debugOn; },
      hint: (d) => this.hint(d.key),
      'hint-close': () => this.hintBox.replaceChildren(),
      relic: (d) => this.banner({ small: 'Relic found', name: d.name, sub: d.desc }),
    };
    for (const [k, fn] of Object.entries(on)) bus.on(k, fn);
    this.events.once('shutdown', () => {
      for (const [k, fn] of Object.entries(on)) bus.off(k, fn);
      this.root.remove();
    });
  }

  build() {
    const bar = (cls) => { const i = h('i'); return [h(`div.bar.${cls}`, {}, i), i]; };
    [this.fuelBar, this.fuelFill] = bar('fuel');
    [this.hullBar, this.hullFill] = bar('hull');
    this.depthEl = h('div.big.num', {}, '0 m');
    this.fuelEl = h('span.num', {}, '');
    this.hullEl = h('span.num', {}, '');
    this.cargoEl = h('span.num', {}, '');
    this.cashEl = h('div.big.num', {}, '0');
    // Layer minimap (FR-UI-10): one strip segment per layer, a marker at the pod's depth.
    this.layerName = h('span', {}, 'Surface');
    this.layerNum = h('span.num', {}, '');
    this.layerMarker = h('i.marker');
    this.layerSegs = LAYERS.map((L, i) => h(`b.seg.l${i}`, { style: `flex:${L.to - L.from}`, title: L.name }));
    this.layerMap = h('div.layermap', { 'aria-hidden': 'true' }, ...this.layerSegs, this.layerMarker);
    this.toasts = h('div.toasts');
    this.promptText = h('span', {}, '');
    this.prompt = h('div.toast.prompt', { hidden: true }, 'Press ', h('kbd', {}, 'E'), ' ', this.promptText);
    this.heatEl = h('div.toast.bad.heat', { hidden: true }, 'Heat');
    this.slots = ITEM_KEYS.map((k) => { const n = h('b.num', {}, '0'); return [k, n, h('div.slot', { title: ITEMS[k].name }, h('kbd', {}, ITEMS[k].key), h('span', {}, ITEMS[k].name), n)]; });
    this.burstEl = h('b.num', {}, '');
    this.burstSlot = h('div.slot', { hidden: true }, h('kbd', {}, 'F'), h('span', {}, 'Burst'), this.burstEl);
    this.perkEl = h('div.toast.ok.perkbadge', { hidden: true }, '');
    this.rescueFill = h('i');
    this.rescue = h('div.card.rescue', { hidden: true, style: 'padding:12px 16px' },
      h('div', { style: 'margin-bottom:8px' }, 'Hold ', h('kbd', {}, 'R'), ' to call a rescue'), h('div.bar', {}, this.rescueFill));
    this.debugEl = h('div.card.debug', { hidden: true });
    this.hintBox = h('div');
    this.fxLayer = h('div');
    this.root = h('div', { style: 'position:absolute;inset:0;pointer-events:none' },
      h('div.hud', { role: 'status' },
        h('div', {}, h('div.label', {}, 'Depth'), this.depthEl),
        h('div', {}, h('div.spread.label', {}, h('span', {}, 'Fuel'), this.fuelEl), this.fuelBar),
        h('div', {}, h('div.spread.label', {}, h('span', {}, 'Hull'), this.hullEl), this.hullBar),
        h('div.spread.label', {}, h('span', {}, 'Cargo'), this.cargoEl),
        h('div', {}, h('div.spread.label', {}, this.layerName, this.layerNum), this.layerMap)),
      h('div.card.cash', {}, h('div.label', {}, 'Cash'), this.cashEl),
      h('div.inventory', {}, ...this.slots.map(([, , el]) => el), this.burstSlot),
      this.heatEl, this.perkEl,
      this.toasts, this.prompt, this.rescue, this.debugEl, this.hintBox, this.fxLayer, touchPad(this.session.input));
    // Touch: inventory slots, the Burst slot and the rescue card work by tapping (FR-INP-04).
    const input = this.session.input;
    this.slots.forEach(([, , el], i) => holdKey(el, input, `Digit${i + 1}`));
    holdKey(this.burstSlot, input, 'KeyF');
    holdKey(this.rescue, input, 'KeyR');
    mount(this.root);
    this.fpsAvg = 60;
  }

  set(el, text) { if (el.textContent !== text) el.textContent = text; }

  frame(d) {
    this.set(this.depthEl, `${Math.max(0, Math.floor(d.depth))} m`);
    this.set(this.fuelEl, `${d.fuel.toFixed(1)} / ${d.fuelMax}`);
    this.set(this.hullEl, `${Math.ceil(d.hull)} / ${d.hullMax}`);
    this.set(this.cargoEl, `${d.cargo} / ${d.cargoMax}`);
    this.set(this.cashEl, d.cash.toLocaleString('en-US'));
    this.layerFrame(d.depth);
    const fs = d.fuel / d.fuelMax, hs = d.hull / d.hullMax;
    this.fuelFill.style.width = `${fs * 100}%`;
    this.hullFill.style.width = `${hs * 100}%`;
    // Low fuel is shown, not only heard (NFR-ACC-06).
    this.fuelBar.className = `bar fuel${fs <= HAZARDS.lowFuelAlarm ? ' bad' : fs <= HAZARDS.lowFuelWarn ? ' warn' : ''}`;
    this.hullBar.className = `bar hull${hs <= HAZARDS.lowHullWarn ? ' bad' : ''}`;
    const p = d.prompt;
    this.prompt.hidden = !p;
    if (p) this.set(this.promptText, p.kind === 'shop' ? 'to open the shop' : p.kind === 'ride' ? 'to ride the elevator'
      : `to build the ${p.name} elevator (${p.cost.toLocaleString('en-US')})`);
    for (const [k, n, el] of this.slots) { this.set(n, `×${d.items[k]}`); el.classList.toggle('empty', d.items[k] === 0); }
    this.burstSlot.hidden = !d.burst;
    if (d.burst) this.set(this.burstEl, d.burstCd > 0 ? `${Math.ceil(d.burstCd)}s` : 'ready');
    this.heatEl.hidden = !(d.heat > 0);
    if (d.heat > 0) this.set(this.heatEl, `Heat −${d.heat.toFixed(0)} hull/s`);
    this.perkEl.hidden = !(d.perkPoints > 0);
    if (d.perkPoints > 0) this.set(this.perkEl, `${d.perkPoints} perk point${d.perkPoints > 1 ? 's' : ''} to spend`);
    const showRescue = d.fuel <= 0 && d.depth > 0;
    this.rescue.hidden = !showRescue;
    if (showRescue) this.rescueFill.style.width = `${(d.rescueHold / 3) * 100}%`;

    this.fpsAvg += (1000 / Math.max(1, d.frameMs) - this.fpsAvg) * 0.05;
    const showDbg = this.debugOn || this.session.settings.showFps;
    this.debugEl.hidden = !showDbg;
    if (showDbg) {
      const lines = [`FPS   ${this.fpsAvg.toFixed(0)}`, `frame ${d.frameMs.toFixed(1)} ms`];
      if (this.debugOn) {
        lines.push(`pos   ${d.pos.x.toFixed(2)}, ${d.pos.y.toFixed(2)}`,
          `tile  ${Math.floor(d.pos.x + 0.4)}, ${Math.floor(d.pos.y + 0.4)}`, `seed  ${d.seed}`);
      }
      this.set(this.debugEl, lines.join('\n'));
    }
  }

  layerFrame(depth) {
    const li = depth < 0 ? -1 : LAYERS.findIndex((L) => depth < L.to);
    const idx = depth >= WORLD_DEPTH ? LAYERS.length - 1 : li;
    if (idx !== this.layerIdx) {
      this.layerIdx = idx;
      this.set(this.layerName, idx < 0 ? 'Surface' : LAYERS[idx].name);
      this.set(this.layerNum, idx < 0 ? '' : `${idx + 1}/${LAYERS.length}`);
      this.layerSegs.forEach((s, i) => s.classList.toggle('on', i === idx));
    }
    const share = Math.max(0, Math.min(1, depth / WORLD_DEPTH));
    this.layerMarker.style.left = `${(share * 100).toFixed(1)}%`;
  }

  toast({ key, ...data }) {
    const def = NOTICES[key];
    if (!def) return;
    const text = typeof def.text === 'function' ? def.text(data) : def.text;
    const node = h(`div.toast.${def.tone}`, { role: 'alert' }, text);
    this.toasts.append(node);
    while (this.toasts.children.length > 4) this.toasts.firstChild.remove();
    setTimeout(() => node.remove(), TOAST_MS);
  }

  banner({ index, name, small, sub }) {
    const node = h('div.banner', {}, h('small', {}, small ?? `Layer ${index + 1}`), h('b.grad', {}, name), sub ? h('small', {}, sub) : null);
    this.fxLayer.append(node);
    setTimeout(() => node.remove(), 2900);
  }

  hurt() {
    const node = h('div.hurt');
    this.fxLayer.append(node);
    setTimeout(() => node.remove(), 520);
  }

  hint(key) {
    const def = HINTS[key];
    const close = () => card.remove();
    // Inline pointer-events too, so the buttons work even if an old cached stylesheet is loaded (G-40).
    const card = h('div.card.hint', { style: 'pointer-events:auto' },
      h('h3', {}, def.title), h('p', {}, def.text),
      h('div.row', {}, ghost('Got it (H)', close, { class: 'small', tabindex: '-1' }),
        ghost('Turn off hints', () => { this.session.updateSettings({ hints: false }); close(); }, { class: 'small', tabindex: '-1' })));
    this.hintBox.replaceChildren(card);
    setTimeout(close, 12000);
  }
}
