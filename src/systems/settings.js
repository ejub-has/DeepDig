// Player settings (FR-UI-05): validated on read, stored separately from the game save.

import { STORAGE } from '../config.js';
import { storageGet, storageSet } from './save.js';

export const DEFAULT_SETTINGS = Object.freeze({
  volume: 0.7, muted: false, shake: true, showFps: false, hints: true,
  uiScale: 'medium', music: 'anthem', musicVolume: 0.5, touch: 'auto',
});

/** On-screen touch controls (FR-INP-04): shown on touch devices, or always, or never. */
export const TOUCH_CHOICES = Object.freeze(['auto', 'on', 'off']);

/** Interface sizes (FR-UI-11, G-32): the factor every overlay is drawn at. */
export const UI_SCALES = Object.freeze({ small: 0.8, medium: 1, large: 1.25 });
/** Music choices (FR-AUD-05): one theme on repeat, or none. An older "both" falls back to the default. */
export const MUSIC_CHOICES = Object.freeze(['anthem', 'orerush', 'off']);

/** Read settings, falling back to defaults field by field when anything is off. */
export function loadSettings(store) {
  const out = { ...DEFAULT_SETTINGS };
  try {
    const s = JSON.parse(storageGet(STORAGE.settings, store) ?? 'null');
    if (s && typeof s === 'object') {
      if (typeof s.volume === 'number' && s.volume >= 0 && s.volume <= 1) out.volume = s.volume;
      for (const k of ['muted', 'shake', 'showFps', 'hints']) if (typeof s[k] === 'boolean') out[k] = s[k];
      if (Object.hasOwn(UI_SCALES, s.uiScale)) out.uiScale = s.uiScale;
      if (MUSIC_CHOICES.includes(s.music)) out.music = s.music;
      if (TOUCH_CHOICES.includes(s.touch)) out.touch = s.touch;
      if (typeof s.musicVolume === 'number' && s.musicVolume >= 0 && s.musicVolume <= 1) out.musicVolume = s.musicVolume;
    }
  } catch { /* bad JSON: defaults stand */ }
  return out;
}

export function saveSettings(settings, store) {
  return storageSet(STORAGE.settings, JSON.stringify(settings), store);
}
