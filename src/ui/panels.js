// Reusable overlay panels: settings, statistics, controls, credits (FR-UI-05, FR-PRG-03, FR-UI-08).

import { h, ghost } from './dom.js';
import { CONTROLS } from './text.js';
import { ORES, ORE_KEYS } from '../data/ores.js';

/** A row of choice buttons; the chosen one is marked and the change applies at once. */
function choices(options, current, onPick) {
  const buttons = options.map(([value, label]) => h(`button.choice${value === current ? '.on' : ''}`, {
    type: 'button', 'aria-pressed': String(value === current),
    onclick: () => {
      for (const b of buttons) { const on = b === buttons[options.findIndex(([v]) => v === value)]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
      onPick(value);
    },
  }, label));
  return h('div.choices', {}, ...buttons);
}

function field(label, control) {
  return h('label.field', {}, h('span', {}, label), control);
}

/** Settings editor; every change applies and persists at once. */
export function settingsPanel(session, onBack) {
  const s = session.settings;
  const toggle = (key) => h('input', { type: 'checkbox', checked: s[key], onchange: (e) => session.updateSettings({ [key]: e.target.checked }) });
  return h('div.card.panel', {},
    h('h2', {}, 'Settings'),
    h('div', { style: 'margin-top:12px' },
      field('Master volume', h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(s.volume),
        oninput: (e) => session.updateSettings({ volume: Number(e.target.value) }) })),
      field('Mute', toggle('muted')),
      field('Music', choices([['both', 'Both'], ['anthem', 'Anthem'], ['orerush', 'Ore Rush'], ['off', 'Off']], s.music,
        (v) => session.updateSettings({ music: v }))),
      field('Music volume', h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(s.musicVolume),
        oninput: (e) => session.updateSettings({ musicVolume: Number(e.target.value) }) })),
      field('Touch controls', choices([['auto', 'Auto'], ['on', 'On'], ['off', 'Off']], s.touch,
        (v) => session.updateSettings({ touch: v }))),
      field('Interface size', choices([['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']], s.uiScale,
        (v) => session.updateSettings({ uiScale: v }))),
      field('Screen shake', toggle('shake')),
      field('Show FPS', toggle('showFps')),
      field('First-time hints', toggle('hints'))),
    h('div.row', { style: 'margin-top:20px' }, ghost('Back', onBack)));
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60), s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Statistics rows from GameState.stats. */
export function statsRows(stats) {
  const line = (k, v) => h('div.line', {}, h('span', {}, k), h('span.num', { style: 'color:var(--text)' }, v));
  return h('div.stack', { style: 'gap:6px' },
    line('Max depth', `${stats.maxDepth} m`),
    line('Cash earned', `${stats.cashEarned}`),
    line('Time played', formatTime(stats.timePlayed)),
    line('Rescues', `${stats.rescues}`),
    line('Destructions', `${stats.destructions}`),
    ...ORE_KEYS.map((k) => line(`${ORES[k].name} mined`, `${stats.ore[k]}`)));
}

export function statsPanel(stats, onBack) {
  return h('div.card.panel', {}, h('h2', {}, 'Statistics'), h('div', { style: 'margin-top:12px' }, statsRows(stats)),
    h('div.row', { style: 'margin-top:20px' }, ghost('Back', onBack)));
}

export function controlsPanel(onBack) {
  return h('div.card.panel', {}, h('h2', {}, 'Controls'),
    h('table.keys', { style: 'margin-top:12px' }, h('tbody', {}, ...CONTROLS.map(([a, k]) => h('tr', {}, h('td', {}, a), h('td.muted', {}, k))))),
    h('div.row', { style: 'margin-top:20px' }, ghost('Back', onBack)));
}

export function creditsPanel(onBack) {
  return h('div.card.panel', {}, h('h2', {}, 'Credits'),
    h('div.stack', { style: 'margin-top:12px' },
      h('div', {}, h('b', {}, 'Design and code'), h('div.muted', {}, 'Ejub. Code under the MIT License.')),
      h('div', {}, h('b', {}, 'Art'), h('div.muted', {}, 'Original pixel art drawn in code at startup. Part of this project, MIT License.')),
      h('div', {}, h('b', {}, 'Sound'), h('div.muted', {}, 'Original effects synthesized live with the Web Audio API. Part of this project, MIT License.')),
      h('div', {}, h('b', {}, 'Framework'), h('div.muted', {}, 'Phaser 4.3.0 by Phaser Studio Inc., MIT License.')),
      h('div', {}, h('b', {}, 'Fonts'), h('div.muted', {}, 'Your system fonts. No font files are shipped.'))),
    h('div.row', { style: 'margin-top:20px' }, ghost('Back', onBack)));
}
