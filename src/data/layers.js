// Depth layers and their tile mix from requirements 04 section 4.
// Percentages are percent of diggable tiles in the layer.

export const LAYERS = Object.freeze([
  { name: 'Topsoil', from: 0, to: 50, main: 'dirt',
    mix: { copper: 6, iron: 1, silver: 0, gold: 0, crystal: 0, gas: 0, lava: 0, fuel: 0.1 } },
  { name: 'Clay Bed', from: 50, to: 110, main: 'dirt',
    mix: { copper: 4, iron: 4, silver: 1.0, gold: 0, crystal: 0, gas: 0.3, lava: 0, fuel: 0.2 } },
  { name: 'Stoneworks', from: 110, to: 180, main: 'stone',
    mix: { copper: 0, iron: 4, silver: 3, gold: 0.8, crystal: 0, gas: 0.5, lava: 0, fuel: 0.3 } },
  { name: 'Deep Rock', from: 180, to: 260, main: 'stone+hardrock',
    mix: { copper: 0, iron: 0, silver: 3, gold: 2.5, crystal: 0.3, gas: 0.6, lava: 0.4, fuel: 0.45 } },
  { name: 'Magma Belt', from: 260, to: 340, main: 'hardrock',
    mix: { copper: 0, iron: 0, silver: 0, gold: 3, crystal: 1.0, gas: 0.6, lava: 1.2, fuel: 0.6 } },
  { name: 'The Core', from: 340, to: 400, main: 'hardrock',
    mix: { copper: 0, iron: 0, silver: 0, gold: 2.5, crystal: 2.0, gas: 0.6, lava: 2.0, fuel: 0.75 } },
]);

/** World-generation knobs that are not per-layer. */
export const GEN = Object.freeze({
  starterCopperDepth: 20,     // FR-WLD-05: top 20 m ...
  starterCopperMin: 20,       // ... hold at least 20 copper
  coreDepthMin: 398,          // Core Shard placed at depth 398 to 399
  coreDepthMax: 399,
  caveStartDepth: 12,         // FR-WLD-07: no caves right under the base
  caveThreshold: 0.74,        // value-noise level above which a tile is a cave
  caveScale: 7,               // noise cell size in tiles
  edgeBedrock: true,          // columns 0 and 63 are bedrock below ground
});
