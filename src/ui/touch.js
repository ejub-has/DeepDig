// On-screen touch controls for phones and tablets (FR-INP-04). Each button presses the same key
// code a keyboard would, so the game rules and menus need no separate touch path (G-36).

import { h } from './dom.js';

/** True on devices whose main pointer is a finger, or when ?touch=1 is in the URL. */
export function touchWanted(setting = 'auto') {
  if (setting === 'on') return true;
  if (setting === 'off') return false;
  if (new URLSearchParams(globalThis.location?.search ?? '').get('touch') === '1') return true;
  return !!globalThis.matchMedia?.('(pointer: coarse)').matches;
}

/**
 * Bind a hold-to-press button: finger down presses the key, finger up, cancel or slide-off releases.
 * @param {HTMLElement} el
 * @param {import('../systems/input.js').Input} input
 * @param {string} code a KeyboardEvent.code from config.KEYS
 */
export function holdKey(el, input, code) {
  let down = false;
  const press = (e) => {
    e.preventDefault();
    if (down) return;
    down = true;
    el.classList.add('held');
    el.setPointerCapture?.(e.pointerId);
    input.onKey({ code }, true);
  };
  const release = () => {
    if (!down) return;
    down = false;
    el.classList.remove('held');
    input.onKey({ code }, false);
  };
  el.addEventListener('pointerdown', press);
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, release);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  return release;
}

/** Build the touch pad. @returns {HTMLElement} */
export function touchPad(input) {
  const pad = (cls, label, code, aria) => {
    const b = h(`button.tbtn.${cls}`, { type: 'button', 'aria-label': aria, tabindex: '-1' }, label);
    holdKey(b, input, code);
    return b;
  };
  return h('div.touchpad', {},
    h('div.tleft', {},
      pad('left', '◀', 'ArrowLeft', 'Move left'),
      pad('down', '▼', 'ArrowDown', 'Dig down'),
      pad('right', '▶', 'ArrowRight', 'Move right')),
    h('div.tright', {},
      pad('act', 'E', 'KeyE', 'Open shop or elevator'),
      pad('jump', 'JUMP', 'Space', 'Jump'),
      pad('up', '▲', 'ArrowUp', 'Thrust up')),
    pad('lamp', 'LAMP', 'KeyL', 'Flashlight on or off'),
    pad('pause', 'II', 'Escape', 'Pause'));
}
