// Game scene: runs the update step each frame and mirrors state on screen (TC-08, TC-11).
// Rules live in systems/; this scene only wires input -> sim -> events -> view.

import { WORLD, BASE, TILE_PX as S } from '../config.js';
import { T, TILES } from '../data/tiles.js';
import { ORES } from '../data/ores.js';
import { advance, inShopZone, podDepth } from '../systems/sim.js';
import { podStats, cargoCount } from '../systems/state.js';
import { layerIndexAt } from '../systems/worldgen.js';
import { frameFor } from '../ui/art.js';
import { PodView } from '../ui/podview.js';
import { Effects } from '../ui/effects.js';

const DEBRIS = { [T.DIRT]: 0x6b4a2f, [T.STONE]: 0x6b7280, [T.HARDROCK]: 0x3a3d4a, [T.GAS]: 0xa3e635, [T.CORE]: 0xe0f2fe };
const hex = (css) => parseInt(css.slice(1), 16);

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    this.session = this.registry.get('session');
    const { state, world } = this.session.run;
    this.state = state;
    this.world = world;
    this.bus = this.game.events;

    this.add.image(0, 0, 'sky').setOrigin(0);
    this.add.image(BASE.shopFrom * S, (WORLD.skyRows - 3) * S, 'base').setOrigin(0);
    this.buildTiles();
    this.crack = this.add.image(0, 0, 'cracks', 0).setOrigin(0).setVisible(false).setDepth(2);
    this.pod = new PodView(this);
    this.fx = new Effects(this);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD.cols * S, WORLD.rows * S);          // FR-PLY-08: never past the grid
    cam.startFollow(this.pod.anchor, true, 0.15, 0.15);
    this.pod.sync(state, podStats(state.upgrades), 0, this.fx);
    cam.centerOn(this.pod.anchor.x, this.pod.anchor.y);

    this.emit = (name, data) => { this.onSim(name, data); this.bus.emit(name, data ?? {}); };
    this.digSoundT = 0;
    this.state.rt.layer = layerIndexAt(Math.floor(podDepth(state.pod)));

    // FR-UI-04 / TC-15: pause when the tab is hidden or loses focus.
    const autoPause = () => { if (this.scene.isActive('Game')) this.openOverlay('Pause'); };
    const onVis = () => { if (document.hidden) autoPause(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', autoPause);
    this.events.once('shutdown', () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', autoPause);
      this.session.sound.setThrust(false);
    });
    this.events.on('resume', () => this.session.input.clear());

    this.scene.launch('Hud');
    this.time.delayedCall(800, () => this.maybeHint('dig'));
    if (state.flags.coreRecovered && !state.flags.endingReached) this.time.delayedCall(300, () => this.openOverlay('Ending'));
  }

  /** The on-screen tile layer is a view of the world array (TC-06). */
  buildTiles() {
    const { world } = this;
    const data = [];
    for (let r = 0; r < world.rows; r++) {
      const row = new Array(world.cols);
      for (let c = 0; c < world.cols; c++) row[c] = frameFor(world.get(c, r), r, c);
      data.push(row);
    }
    const map = this.make.tilemap({ data, tileWidth: S, tileHeight: S });
    const ts = map.addTilesetImage('tiles', 'tiles', S, S, 0, 0);
    this.layer = map.createLayer(0, ts, 0, 0);
  }

  update(time, delta) {
    const { state, session } = this;
    const input = session.input;
    const dt = delta / 1000;
    if (input.consume('pause')) { this.openOverlay('Pause'); return; }
    if (input.consume('debug')) this.bus.emit('toggle-debug');
    const interact = input.consume('interact');
    if (interact && inShopZone(state.pod)) { this.openOverlay('Shop'); return; }

    advance(state, this.world, input.snapshot(), dt, this.emit);
    if (!this.scene.isActive('Game')) return;   // an event above opened an overlay

    const stats = podStats(state.upgrades);
    this.pod.sync(state, stats, dt, this.fx);
    this.fx.update(dt);
    this.syncCrack();
    session.sound.setThrust(state.rt.thrusting);
    if (state.rt.digging) {
      this.digSoundT -= dt;
      if (this.digSoundT <= 0) { this.digSoundT = 0.16; session.sound.play('dig'); }
    }
    if (cargoCount(state.pod.cargo) > 0) this.maybeHint('sell');
    if (state.pod.fuel < stats.fuelMax * 0.5) this.maybeHint('fuel');

    this.bus.emit('hud-frame', {
      depth: podDepth(state.pod), fuel: state.pod.fuel, fuelMax: stats.fuelMax, hull: state.pod.hull,
      hullMax: stats.hullMax, cargo: cargoCount(state.pod.cargo), cargoMax: stats.cargoMax, cash: state.cash,
      inShop: inShopZone(state.pod), rescueHold: state.rt.rescueHold, frameMs: delta,
      pos: { x: state.pod.x, y: state.pod.y }, seed: state.seed,
    });
  }

  syncCrack() {
    const d = this.state.rt.dig;
    this.crack.setVisible(!!d);
    if (d) {
      this.crack.setPosition(d.c * S, d.r * S);
      this.crack.setFrame(Math.min(2, Math.floor((d.progress / d.time) * 3)));
    }
  }

  /** React to rule events with sound, effects and saving. */
  onSim(name, d) {
    const { sound } = this.session;
    switch (name) {
      case 'tile-changed': {
        this.layer.putTileAt(frameFor(this.world.get(d.c, d.r), d.r, d.c), d.c, d.r);
        const ore = TILES[d.from]?.ore;
        const color = ore ? hex(ORES[ore].color) : DEBRIS[d.from] ?? 0x6b4a2f;
        this.fx.debris(d.c * S + S / 2, d.r * S + S / 2, color);
        if (d.from === T.GAS) { this.fx.sparkle(d.c * S + S / 2, d.r * S + S / 2, 0xa3e635); }
        break;
      }
      case 'ore-collected': sound.play('collect'); this.bus.emit('cargo-changed', d); break;
      case 'pod-damaged':
        sound.play('hurt');
        if (this.session.settings.shake) this.cameras.main.shake(160, 0.006);
        break;
      case 'pod-destroyed': this.notice('destroyed', d); this.session.save(); break;
      case 'rescued': this.notice('rescued', d); this.session.save(); break;
      case 'low-fuel': sound.play('alarm'); this.notice(`low-fuel-${d.level}`); break;
      case 'layer-entered': sound.play('layer'); break;
      case 'autosave-due': this.saveNow(); break;
      case 'core-recovered':
        sound.play('win');
        this.session.save();
        this.time.delayedCall(700, () => this.openOverlay('Ending'));
        break;
      default: break;
    }
  }

  notice(key, data = {}) {
    this.bus.emit('notice', { key, ...data });
  }

  saveNow() {
    this.notice(this.session.save() ? 'saved' : 'save-failed');
  }

  /** FR-UI-07: each hint once per save, unless hints are off. */
  maybeHint(key) {
    const { flags } = this.state;
    if (flags.hints[key] || !this.session.settings.hints) return;
    flags.hints[key] = true;
    this.bus.emit('hint', { key });
  }

  /** Overlays run on top while this scene is paused, not destroyed (TC-08). */
  openOverlay(key) {
    if (!this.scene.isActive('Game')) return;
    this.session.sound.setThrust(false);
    this.session.input.clear();
    this.scene.pause();
    this.scene.launch(key);
  }
}
