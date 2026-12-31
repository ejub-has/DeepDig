// Game scene: runs the update step each frame and mirrors state on screen (TC-08, TC-11).
// Rules live in systems/; this scene only wires input -> sim -> events -> view.

import { WORLD, BASE, TILE_PX as S } from '../config.js';
import { T, TILES } from '../data/tiles.js';
import { ORES } from '../data/ores.js';
import { advance, inShopZone, podDepth } from '../systems/sim.js';
import { podStats, cargoCount } from '../systems/state.js';
import { useItem, useBurst, stationHere, buildableLayer } from '../systems/gadgets.js';
import { perkPoints } from '../systems/progression.js';
import { ITEMS, ITEM_KEYS, ELEVATORS } from '../data/items.js';
import { layerIndexAt } from '../systems/worldgen.js';
import { frameFor } from '../ui/art.js';
import { PodView } from '../ui/podview.js';
import { Effects } from '../ui/effects.js';
import { Shade } from '../ui/shade.js';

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
    this.cracks = new Map();   // FR-DIG-08: a crack on every half-dug tile
    this.elevatorSprites = {};
    this.refreshElevators();
    this.pod = new PodView(this);
    this.fx = new Effects(this);
    this.shade = new Shade(this, world);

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
    document.getElementById('stage')?.classList.remove('menu-open');
    this.events.on('resume', () => { document.getElementById('stage')?.classList.remove('menu-open'); this.session.input.clear(); this.refreshElevators(); this.snapCameraIfJumped(); });
    const onElev = () => this.refreshElevators();
    this.bus.on('elevators-changed', onElev);
    this.events.once('shutdown', () => this.bus.off('elevators-changed', onElev));
    this.lastPos = { x: state.pod.x, y: state.pod.y };
    if (this.session.migrated) { this.session.migrated = false; this.time.delayedCall(1200, () => this.notice('migrated')); }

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
    if (input.consume('hint')) this.bus.emit('hint-close');
    if (input.consume('light')) {
      state.rt.flashlight = !state.rt.flashlight;
      session.sound.play('click');
      this.notice(state.rt.flashlight ? 'light-on' : 'light-off');
    }
    const interact = input.consume('interact');
    if (interact && inShopZone(state.pod)) { this.openOverlay('Shop'); return; }
    if (interact && (stationHere(state) >= 0 || buildableLayer(state) >= 0)) { this.openOverlay('Elevator'); return; }
    this.handleGadgets(input);

    advance(state, this.world, input.snapshot(), dt, this.emit);
    if (!this.scene.isActive('Game')) return;   // an event above opened an overlay

    const stats = podStats(state.upgrades);
    this.snapCameraIfJumped();
    this.pod.sync(state, stats, dt, this.fx);
    this.fx.update(dt);
    this.syncCrack();
    this.shade.update(state);
    session.sound.setThrust(state.rt.thrusting);
    if (state.rt.digging) {
      this.digSoundT -= dt;
      if (this.digSoundT <= 0) { this.digSoundT = 0.16; session.sound.play('dig'); }
    }
    if (cargoCount(state.pod.cargo) > 0) this.maybeHint('sell');
    if (state.pod.fuel < stats.fuelMax * 0.5) this.maybeHint('fuel');

    this.emitHud(delta);
  }

  /** Send the HUD a fresh frame. Overlays call this too, so the HUD stays current while the game
   *  scene is paused behind the shop (G-33). */
  emitHud(frameMs = 16.7) {
    const { state } = this;
    const stats = podStats(state.upgrades);
    this.bus.emit('hud-frame', {
      depth: podDepth(state.pod), fuel: state.pod.fuel, fuelMax: stats.fuelMax, hull: state.pod.hull,
      hullMax: stats.hullMax, cargo: cargoCount(state.pod.cargo), cargoMax: stats.cargoMax, cash: state.cash,
      inShop: inShopZone(state.pod), rescueHold: state.rt.rescueHold, frameMs,
      pos: { x: state.pod.x, y: state.pod.y }, seed: state.seed,
      items: state.items, heat: state.rt.heat, burst: !!state.relics.burst, burstCd: state.rt.burstCd,
      perkPoints: perkPoints(state), prompt: this.promptFor(state),
    });
  }

  /** Keys 1 to 4 and F (FR-ITM-01, FR-RLC-02). */
  handleGadgets(input) {
    const { state } = this;
    ITEM_KEYS.forEach((key, i) => {
      if (!input.consume(`item${i + 1}`)) return;
      const why = useItem(state, this.world, key, this.emit);
      if (why) { this.session.sound.play('deny'); this.notice(why, { name: ITEMS[key].name }); } else this.session.save();
    });
    if (input.consume('burst')) {
      const why = useBurst(state, this.world, this.emit);
      if (why) { this.session.sound.play('deny'); this.notice(why, { left: state.rt.burstCd }); }
    }
  }

  /** What E would do here, for the HUD prompt. */
  promptFor(state) {
    if (inShopZone(state.pod)) return { kind: 'shop' };
    if (stationHere(state) >= 0) return { kind: 'ride' };
    const li = buildableLayer(state);
    return li >= 0 ? { kind: 'build', name: ELEVATORS[li].name, cost: ELEVATORS[li].cost } : null;
  }

  /** One frame per built station (FR-ELV-01). */
  refreshElevators() {
    for (const [li, st] of Object.entries(this.state.elevators)) {
      if (this.elevatorSprites[li]) continue;
      this.elevatorSprites[li] = this.add.image((st.x + 0.4) * S, (st.y + 0.8) * S, 'elevator').setOrigin(0.5, 1).setDepth(1);
    }
  }

  /** After a teleport or elevator ride, jump the camera instead of panning 300 m. */
  snapCameraIfJumped() {
    const { pod } = this.state;
    if (Math.abs(pod.x - this.lastPos.x) + Math.abs(pod.y - this.lastPos.y) > 6) {
      this.pod.sync(this.state, podStats(this.state.upgrades), 0, this.fx);
      this.cameras.main.centerOn(this.pod.anchor.x, this.pod.anchor.y);
    }
    this.lastPos = { x: pod.x, y: pod.y };
  }

  syncCrack() {
    const want = new Map(Object.entries(this.state.damage));
    const d = this.state.rt.dig;
    if (d) want.set(`${d.c},${d.r}`, d.progress / d.time);
    for (const [key, img] of this.cracks) if (!want.has(key)) { img.destroy(); this.cracks.delete(key); }
    for (const [key, share] of want) {
      let img = this.cracks.get(key);
      if (!img) {
        const [c, r] = key.split(',').map(Number);
        img = this.add.image(c * S, r * S, 'cracks', 0).setOrigin(0).setDepth(2);
        this.cracks.set(key, img);
      }
      img.setFrame(Math.min(2, Math.floor(share * 3)));
    }
  }

  /** React to rule events with sound, effects and saving. */
  onSim(name, d) {
    const { sound } = this.session;
    switch (name) {
      case 'tile-changed': {
        this.layer.putTileAt(frameFor(this.world.get(d.c, d.r), d.r, d.c), d.c, d.r);
        this.shade.invalidate();
        const ore = TILES[d.from]?.ore;
        const color = ore ? hex(ORES[ore].color) : DEBRIS[d.from] ?? 0x6b4a2f;
        this.fx.debris(d.c * S + S / 2, d.r * S + S / 2, color);
        if (d.from === T.GAS) { this.fx.sparkle(d.c * S + S / 2, d.r * S + S / 2, 0xa3e635); }
        break;
      }
      case 'ore-collected':
        sound.play('collect');
        if (d.double) this.notice('double-ore', { name: ORES[d.ore].name });
        this.bus.emit('cargo-changed', d);
        break;
      case 'chest-opened': sound.play('sell'); this.notice('chest', d); break;
      case 'fuel-found': sound.play('buy'); this.notice('fuel-found', d); break;
      case 'jump': sound.play('jump'); break;
      case 'relic-found': sound.play('win'); this.bus.emit('relic', d); this.session.save(); break;
      case 'perk-point': sound.play('layer'); this.notice('perk-point'); break;
      case 'quota': sound.play('sell'); this.notice('quota', d); break;
      case 'item-used': sound.play('buy'); this.notice('item-used', d); break;
      case 'blast':
      case 'gas-explosion':
        sound.play('hurt');
        if (this.session.settings.shake) this.cameras.main.shake(220, 0.01);
        this.fx.sparkle(d.c * S + S / 2, d.r * S + S / 2, d.burst ? 0x5eead4 : 0xfb923c);
        break;
      case 'pod-damaged':
        sound.play('hurt');
        if (this.session.settings.shake) this.cameras.main.shake(160, 0.006);
        break;
      case 'pod-destroyed': this.notice('destroyed', d); this.session.save(); break;
      case 'rescued': this.notice('rescued', d); this.session.save(); break;
      case 'low-fuel': sound.play('alarm'); this.notice(`low-fuel-${d.level}`); break;
      case 'layer-entered': if (d.first) sound.play('layer'); break;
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
    document.getElementById('stage')?.classList.add('menu-open');
    this.scene.launch(key);
  }
}
