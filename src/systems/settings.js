// Player settings (FR-UI-05): validated on read, stored separately from the game save.

import { STORAGE } from '../config.js';
import { storageGet, storageSet } from './save.js';

export const DEFAULT_SETTINGS = Object.freeze({
  volume: 0.7, muted: false, shake: true, showFps: false, hints: true,
});

/** Read settings, falling back to defaults field by field when anything is off. */
export function loadSettings(store) {
  const out = { ...DEFAULT_SETTINGS };
  try {
    const s = JSON.parse(storageGet(STORAGE.settings, store) ?? 'null');
    if (s && typeof s === 'object') {
      if (typeof s.volume === 'number' && s.volume >= 0 && s.volume <= 1) out.volume = s.volume;
      for (const k of ['muted', 'shake', 'showFps', 'hints']) if (typeof s[k] === 'boolean') out[k] = s[k];
    }
  } catch { /* bad JSON: defaults stand */ }
  return out;
}

export function saveSettings(settings, store) {
  return storageSet(STORAGE.settings, JSON.stringify(settings), store);
}
