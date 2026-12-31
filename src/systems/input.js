// Keyboard input recorded as held-key state (05 section 2, FR-INP-01/02). The update step reads it.

import { KEYS } from '../config.js';

const ACTION_OF = new Map();
for (const [action, codes] of Object.entries(KEYS)) for (const code of codes) ACTION_OF.set(code, action);
const EDGE_ACTIONS = new Set(['interact', 'pause', 'debug', 'hint', 'jump', 'light', 'item1', 'item2', 'item3', 'item4', 'burst']);

export class Input {
  /** @param {EventTarget} target usually window */
  constructor(target = globalThis.window) {
    this.held = new Map();    // action -> set of codes holding it
    this.edges = new Set();   // actions pressed since last consume
    this.horizontal = [];     // most recent last, for FR-INP-02
    this.listeners = [];
    if (target) this.attach(target);
  }

  attach(target) {
    const down = (e) => this.onKey(e, true);
    const up = (e) => this.onKey(e, false);
    const blur = () => this.clear();
    target.addEventListener('keydown', down);
    target.addEventListener('keyup', up);
    target.addEventListener('blur', blur);
    this.listeners.push(['keydown', down], ['keyup', up], ['blur', blur]);
    this.target = target;
  }

  onKey(e, isDown) {
    const action = ACTION_OF.get(e.code);
    if (!action) return;
    // Keep arrows and space from scrolling the page, but let focused menu buttons work.
    const tag = globalThis.document?.activeElement?.tagName;
    if (tag !== 'BUTTON' && tag !== 'INPUT') e.preventDefault?.();
    const codes = this.held.get(action) ?? new Set();
    if (isDown) {
      if (!codes.has(e.code) && EDGE_ACTIONS.has(action)) this.edges.add(action);
      codes.add(e.code);
      if (action === 'left' || action === 'right') {
        this.horizontal = this.horizontal.filter((a) => a !== action).concat(action);
      }
    } else {
      codes.delete(e.code);
      if (codes.size === 0 && (action === 'left' || action === 'right')) {
        this.horizontal = this.horizontal.filter((a) => a !== action);
      }
    }
    this.held.set(action, codes);
  }

  isHeld(action) {
    return (this.held.get(action)?.size ?? 0) > 0;
  }

  /** True once per key press of an edge action. */
  consume(action) {
    const had = this.edges.has(action);
    this.edges.delete(action);
    return had;
  }

  /** Plain snapshot the simulation reads. Most recently pressed direction wins. */
  snapshot() {
    const last = this.horizontal[this.horizontal.length - 1];
    return {
      dirX: last === 'left' ? -1 : last === 'right' ? 1 : 0,
      thrust: this.isHeld('up'),
      down: this.isHeld('down'),
      rescue: this.isHeld('rescue'),
      jump: this.consume('jump'),
    };
  }

  /** Forget everything held, e.g. when the tab loses focus or a menu closes. */
  clear() {
    this.held.clear();
    this.edges.clear();
    this.horizontal = [];
  }

  clearEdges() {
    this.edges.clear();
  }
}
