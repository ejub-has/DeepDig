// Entry point: creates the Phaser game and registers scenes (TC-05, TC-08).

import { VIEW_W, VIEW_H } from './config.js';
import { Session } from './session.js';
import { BootScene } from './scenes/boot.js';
import { TitleScene } from './scenes/title.js';
import { GameScene } from './scenes/game.js';
import { HudScene } from './scenes/hud.js';
import { ShopScene } from './scenes/shop.js';
import { PauseScene } from './scenes/pause.js';
import { EndingScene } from './scenes/ending.js';
import { ElevatorScene } from './scenes/elevator.js';

/** NFR-REL-04: readable console error and a visible message instead of a frozen blank page. */
function showFatal(err) {
  console.error('[Deep Dig] Unexpected error:', err);
  const ui = document.getElementById('ui');
  if (!ui || ui.querySelector('.fatal-card')) return;
  const box = document.createElement('div');
  box.className = 'screen dim';
  box.innerHTML = '<div class="card panel fatal-card"><h2>Something went wrong</h2><p class="muted">Your last save is safe. Reload the page to keep playing.</p></div>';
  ui.append(box);
}
window.addEventListener('error', (e) => showFatal(e.error ?? e.message));
window.addEventListener('unhandledrejection', (e) => showFatal(e.reason));

if (!window.Phaser) {
  showFatal(new Error('The game framework did not load.'));
} else {
  const game = new Phaser.Game({
    type: Phaser.AUTO,               // WebGL, Canvas fallback (NFR-COMP-03)
    parent: 'game',
    width: VIEW_W,
    height: VIEW_H,
    pixelArt: true,
    backgroundColor: '#0a0b0f',
    banner: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { keyboard: false },      // held-key state comes from systems/input.js
    audio: { noAudio: true },        // sound is synthesized in systems/audio.js
    scene: [BootScene, TitleScene, GameScene, HudScene, ShopScene, PauseScene, EndingScene, ElevatorScene],
  });
  game.registry.set('session', new Session());
  window.__deepdig = game;           // handy for the console and the smoke test
}
