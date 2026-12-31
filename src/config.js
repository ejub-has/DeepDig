// Fixed constants that are not balance data: screen, world shape, base layout, keys, storage.

export const VIEW_W = 960;               // logical resolution (TC-05)
export const VIEW_H = 540;
export const TILE_PX = 32;               // one tile = one meter = 32 px

export const WORLD = Object.freeze({
  cols: 64,
  rows: 410,
  skyRows: 8,                            // rows 0..7 are sky; depth = row - 8 (FR-WLD-01)
  bedrockRows: 2,
});

/** Surface base: the landing pad and the shop zone, in columns at ground level. */
export const BASE = Object.freeze({
  padFrom: 9, padTo: 18,                 // concrete pad, cannot be dug
  shopFrom: 10, shopTo: 15,              // standing here + interact opens the shop
  spawnCol: 17,
});

export const SIM_HZ = 240;               // fixed simulation step; makes 30/60/144 fps agree
export const MAX_FRAME_DT = 0.05;        // TC-07 / NFR-PERF-03 cap
export const AUTOSAVE_SECONDS = 60;      // FR-SAV-02

export const STORAGE = Object.freeze({
  save: 'deepdig.save.v1',
  settings: 'deepdig.settings.v1',
  backup: 'deepdig.save.backup',
});

/** Keyboard bindings (FR-INP-01), by KeyboardEvent.code. */
export const KEYS = Object.freeze({
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  up: ['ArrowUp', 'KeyW'],
  jump: ['Space'],                       // FR-PLY-09: free single jump (G-42)
  down: ['ArrowDown', 'KeyS'],
  interact: ['KeyE', 'Enter'],
  pause: ['Escape', 'KeyP'],
  rescue: ['KeyR'],
  debug: ['F3'],
  hint: ['KeyH'],
  light: ['KeyL'],                       // FR-LGT-03: flashlight on/off                        // close the hint card (G-40)
  item1: ['Digit1', 'Numpad1'],          // FR-ITM-01: dynamite
  item2: ['Digit2', 'Numpad2'],          // repair kit
  item3: ['Digit3', 'Numpad3'],          // fuel can
  item4: ['Digit4', 'Numpad4'],          // teleporter
  burst: ['KeyF'],                       // FR-RLC-02: Burst Drill
});
