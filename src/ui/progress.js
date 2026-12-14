// Perk tree and Records panels (FR-PRK-02, FR-ACH-01, FR-RLC-01), used by the shop and pause menu.

import { h, ghost } from './dom.js';
import { PERKS, PERK_MILESTONES } from '../data/perks.js';
import { QUOTAS, QUOTA_BUFF } from '../data/achievements.js';
import { RELICS, RELIC_KEYS } from '../data/relics.js';
import { ORES } from '../data/ores.js';
import { perkPoints, perkBlocker, quotaTier } from '../systems/progression.js';

/** Perk tree: three branches, two perks each. onBuy(id) runs the purchase. */
export function perksBody(state, onBuy) {
  const pts = perkPoints(state);
  const next = PERK_MILESTONES.find((m) => m > state.stats.blocksMined);
  const branches = [...new Set(PERKS.map((p) => p.branch))];
  return h('div.stack', {},
    h('div.line', {}, h('span', {}, `Perk points: ${pts}`),
      h('span', {}, next ? `Next at ${next} blocks (${state.stats.blocksMined} mined)` : `${state.stats.blocksMined} blocks mined: all points earned`)),
    h('div.perk-grid', {}, ...branches.map((b) => h('section', {}, h('h3', {}, b),
      ...PERKS.filter((p) => p.branch === b).map((p) => {
        const owned = !!state.perks[p.id];
        const why = perkBlocker(state, p.id);
        return h(`div.perk${owned ? '.owned' : ''}`, {},
          h('b', {}, p.name), h('div.muted', {}, p.desc),
          owned ? h('div.badge', {}, 'Owned')
            : ghost(why ? (why === 'no perk points' ? 'Need a point' : why) : 'Unlock (1 pt)', () => onBuy(p.id),
              { disabled: !!why, 'data-id': `perk-${p.id}` }));
      })))));
}

/** Records: ore quotas and relics found. */
export function recordsBody(state) {
  const rows = Object.entries(QUOTAS).map(([ore, [a, b]]) => {
    const tier = quotaTier(state, ore);
    const goal = tier === 0 ? a : tier === 1 ? b : null;
    return h('div.line', {}, h('span', {}, h(`i.ore-dot.${ORES[ore].marker}`, { style: `background:${ORES[ore].color}` }), ORES[ore].name),
      h('span.num', {}, goal ? `${state.stats.ore[ore]} / ${goal}  (+${tier * QUOTA_BUFF * 100}%)` : `+${tier * QUOTA_BUFF * 100}% max`));
  });
  const relics = RELIC_KEYS.map((k) => h('div.line', {}, h('span', {}, state.relics[k] ? `★ ${RELICS[k].name}` : '? Unknown relic'),
    h('span', {}, state.relics[k] ? RELICS[k].desc : `Buried in layer ${RELICS[k].layer + 1}`)));
  return h('div.stack', {}, h('h3', {}, 'Ore quotas'), ...rows, h('h3', {}, 'Relics'), ...relics);
}

/** Wrap a body in a back-able panel for the pause menu. */
export function panelWith(title, body, onBack) {
  return h('div.card.panel.wide', {}, h('h2', {}, title), h('div', { style: 'margin-top:12px' }, body),
    h('div.row', { style: 'margin-top:20px' }, ghost('Back', onBack)));
}
