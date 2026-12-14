// The app session: settings, sound, input and the current run, shared by all scenes.

import { generateWorld } from './systems/worldgen.js';
import { newGameState } from './systems/state.js';
import { loadGame, saveGame, storageSet, storageRemove } from './systems/save.js';
import { loadSettings, saveSettings, UI_SCALES } from './systems/settings.js';
import { Music } from './systems/music.js';
import { normalizeSeed, randomSeed } from './systems/rng.js';
import { Input } from './systems/input.js';
import { Sound } from './systems/audio.js';

export class Session {
  constructor() {
    const params = new URLSearchParams(globalThis.location?.search ?? '');
    this.urlSeed = params.has('seed') ? normalizeSeed(params.get('seed')) : null;   // FR-DBG-02
    this.debug = params.get('debug') === '1';
    this.settings = loadSettings();
    this.sound = new Sound();
    this.sound.setVolume(this.settings.volume, this.settings.muted);
    this.music = new Music(this.sound);
    this.applyLook();
    this.input = new Input(window);
    this.run = null;            // { state, world, generated }
    this.storageOk = storageSet('deepdig.probe', '1');
    storageRemove('deepdig.probe');
    // Audio may start only after a user gesture (FR-AUD-02).
    const unlock = () => { this.sound.unlock(); if (!this.music.timer) this.music.configure(this.settings.music, this.settings.musicVolume); };
    window.addEventListener('keydown', unlock);
    window.addEventListener('pointerdown', unlock);
  }

  /** Inspect the stored save without starting it. */
  probeSave() {
    return loadGame();
  }

  newGame() {
    const seed = this.urlSeed ?? randomSeed();
    const { world: generated } = generateWorld(seed);
    this.run = { state: newGameState(seed), world: generated.clone(), generated };
    this.save();
    return this.run;
  }

  /** @returns {boolean} true when a valid save was loaded */
  continueGame() {
    const res = loadGame();
    if (res.status !== 'ok') return false;
    this.run = { state: res.state, world: res.world, generated: res.generated };
    this.migrated = !!res.migratedFrom;
    if (this.migrated) this.save();
    return true;
  }

  /** Save the current run. @returns {boolean} */
  save() {
    if (!this.run) return false;
    const { state, world, generated } = this.run;
    return saveGame(state, world, generated).ok;
  }

  updateSettings(patch) {
    Object.assign(this.settings, patch);
    this.sound.setVolume(this.settings.volume, this.settings.muted);
    if (this.sound.ctx) this.music.configure(this.settings.music, this.settings.musicVolume);
    this.applyLook();
    saveSettings(this.settings);
  }

  /** Interface size (FR-UI-11): one CSS variable scales every overlay. */
  applyLook() {
    document.getElementById('stage')?.style.setProperty('--ui-scale', String(UI_SCALES[this.settings.uiScale] ?? 1));
  }
}
