// Tiny DOM helpers for the overlay UI: element builder, mounting, keyboard menu navigation.

/**
 * Build an element. Strings become text nodes (never HTML), so no data is ever parsed as markup.
 * @param {string} tag e.g. 'div.card.panel'
 * @param {object} [attrs] properties and on* handlers
 * @param {...(Node|string|null)} kids
 */
export function h(tag, attrs = {}, ...kids) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className += ` ${v}`;
    else if (k === 'style') el.setAttribute('style', v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}

/** Glow (primary) button. */
export const btn = (label, onClick, attrs = {}) => h('button.btn', { type: 'button', onclick: onClick, ...attrs }, h('span', {}, label));
/** Glass (secondary) button. */
export const ghost = (label, onClick, attrs = {}) => h('button.ghost', { type: 'button', onclick: onClick, ...attrs }, label);

export function uiRoot() {
  return document.getElementById('ui');
}

/** Add a node to the UI layer; returns a remove function. */
export function mount(node) {
  uiRoot().append(node);
  return () => node.remove();
}

/** Open overlays, newest last: only the newest one answers the keyboard. */
const navStack = [];

/**
 * Arrow keys move focus between the enabled buttons/inputs inside root; Esc calls onEscape.
 * Enter and Space activate the focused button natively (FR-UI-06).
 * @returns {() => void} detach
 */
export function keyNav(root, onEscape) {
  const handler = (e) => {
    if (navStack.at(-1) !== handler) return;   // a dialog on top has the keyboard
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (onEscape && !(e.code === 'KeyP' && document.activeElement?.tagName === 'INPUT')) {
        e.preventDefault(); e.stopPropagation(); onEscape();
      }
      return;
    }
    const dirs = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, KeyS: 1, KeyW: -1 };
    if (!(e.code in dirs)) return;
    if (document.activeElement?.type === 'range' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) return;
    const items = [...root.querySelectorAll('button:not(:disabled), input')];
    if (!items.length) return;
    e.preventDefault();
    const i = items.indexOf(document.activeElement);
    const next = i < 0 ? 0 : (i + dirs[e.code] + items.length) % items.length;
    items[next].focus();
  };
  navStack.push(handler);
  window.addEventListener('keydown', handler, true);
  return () => {
    const i = navStack.indexOf(handler);
    if (i >= 0) navStack.splice(i, 1);
    window.removeEventListener('keydown', handler, true);
  };
}

/** Focus the first enabled control in root. */
export function focusFirst(root) {
  root.querySelector('button:not(:disabled), input')?.focus();
}

/** Simple glass confirm dialog. Resolves true/false. */
export function confirmBox(title, text, yesLabel = 'Yes', noLabel = 'Cancel') {
  return new Promise((resolve) => {
    let detach = () => {};
    const before = document.activeElement;
    const done = (v) => { detach(); node.remove(); before?.focus?.(); resolve(v); };
    const node = h('div.screen.dim', { role: 'dialog', 'aria-modal': 'true' },
      h('div.card.panel', {},
        h('h2', {}, title), h('p.muted', {}, text),
        h('div.row', { style: 'justify-content:flex-end;margin-top:16px' },
          ghost(noLabel, () => done(false)), btn(yesLabel, () => done(true)))));
    mount(node);
    detach = keyNav(node, () => done(false));
    node.querySelectorAll('button')[0].focus();
  });
}

/**
 * A full-screen overlay owned by a Phaser scene. show() swaps its panel; the overlay and its
 * key handler are removed when the scene shuts down, so no DOM leaks between screens.
 */
export class Screen {
  /** @param {{dim?:boolean}} opts dim = darken the game behind the overlay */
  constructor(scene, { dim = true } = {}) {
    this.node = h(`div.screen${dim ? '.dim' : ''}`);
    this.remove = mount(this.node);
    this.detach = () => {};
    this.onEscape = null;
    scene.events.once('shutdown', () => this.destroy());
  }

  /** Replace the content; onEscape runs on Esc/P. */
  show(panel, onEscape = null) {
    this.detach();
    this.node.replaceChildren(panel);
    this.detach = keyNav(this.node, onEscape);
    focusFirst(this.node);
  }

  destroy() {
    this.detach();
    this.remove();
  }
}
