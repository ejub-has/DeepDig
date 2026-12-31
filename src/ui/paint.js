// Pod color picking (FR-VIS-02): the swatch grid, the new-game screen and the shop's Paint tab.

import { h, btn, ghost, confirmBox } from './dom.js';
import { drawPod } from './sprites.js';
import { PAINTS, DEFAULT_PAINT } from '../data/paint.js';
import { PRICES } from '../data/prices.js';
import { buyPaint } from '../systems/economy.js';

/** One button per color, each showing the pod itself in that color. */
function swatches(up, selected, onPick) {
  const buttons = Object.entries(PAINTS).map(([id, p]) => h(`button.swatch${id === selected ? '.on' : ''}`, {
    type: 'button', 'aria-pressed': String(id === selected), 'data-id': `paint-${id}`,
    onclick: () => {
      for (const b of buttons) { const on = b.dataset.id === `paint-${id}`; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
      onPick(id);
    },
  }, drawPod(0, up, id), p.name));
  return h('div.swatches', { role: 'group', 'aria-label': 'Pod color' }, ...buttons);
}

/**
 * The screen between New Game and the first dig.
 * @param {{hasSave:boolean, onStart:(paint:string)=>void, onBack:()=>void}} o
 */
export function newGamePanel({ hasSave, onStart, onBack }) {
  let paint = DEFAULT_PAINT;
  const start = async () => {
    if (hasSave && !await confirmBox('Start a new game?', 'This replaces your saved game. It cannot be undone.', 'Start new game')) return;
    onStart(paint);
  };
  return h('div.card.panel', {},
    h('h2', {}, 'Choose your color'),
    h('p.muted', {}, `Free now. Repainting later costs ${PRICES.repaint.toLocaleString('en-US')} at the shop.`),
    swatches(undefined, paint, (id) => { paint = id; }),
    h('div.row', { style: 'margin-top:20px;justify-content:flex-end' }, ghost('Back', onBack), btn('Start digging', start, { 'data-id': 'start' })));
}

/** Shop tab: pick a color, then pay for it. pick is the color looked at but not bought yet. */
export function paintTab({ state, act }, pick, onPick) {
  const cost = PRICES.repaint;
  const owned = pick === state.paint;
  return h('section.solo', {},
    h('div.muted', {}, `Your pod is ${PAINTS[state.paint].name}. Pick a new color, then pay to repaint it.`),
    swatches(state.upgrades, pick, onPick),
    h('div.row', { style: 'justify-content:flex-end' },
      ghost(owned ? 'Current color' : `Paint ${PAINTS[pick].name} for ${cost.toLocaleString('en-US')}`, () => act(() => buyPaint(state, pick)),
        { disabled: owned || state.cash < cost, 'data-id': 'repaint' })));
}
