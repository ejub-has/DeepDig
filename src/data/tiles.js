// Tile type table from requirements 04 section 2. Logic looks tiles up here by ID.

/** Tile IDs. The world array stores these numbers (TC-06). */
export const T = Object.freeze({
  AIR: 0, DIRT: 1, STONE: 2, HARDROCK: 3, BEDROCK: 4,
  COPPER: 5, IRON: 6, SILVER: 7, GOLD: 8, CRYSTAL: 9,
  CORE: 10, LAVA: 11, GAS: 12, BOULDER: 13,
  RELIC: 14, CHEST: 15, BRICK: 16, FOSSIL: 17, FUEL: 18,
});

/**
 * hardness: seconds of digging at drill power 1.0 (null = not diggable).
 * minTier: lowest drill tier that can dig it.
 * solid: blocks the pod. ore: key into ores.js when it yields cargo.
 * Gas pockets take hardness and tier from the layer's main tile (see mining.js).
 */
export const TILES = Object.freeze({
  0: { name: 'Air', hardness: null, minTier: 0, solid: false },
  1: { name: 'Dirt', hardness: 0.6, minTier: 1, solid: true },
  2: { name: 'Stone', hardness: 1.4, minTier: 2, solid: true },
  3: { name: 'Hardrock', hardness: 2.4, minTier: 3, solid: true },
  4: { name: 'Bedrock', hardness: null, minTier: 99, solid: true },
  5: { name: 'Copper', hardness: 0.7, minTier: 1, solid: true, ore: 'copper' },
  6: { name: 'Iron', hardness: 0.9, minTier: 1, solid: true, ore: 'iron' },
  7: { name: 'Silver', hardness: 1.2, minTier: 1, solid: true, ore: 'silver' },
  8: { name: 'Gold', hardness: 1.5, minTier: 1, solid: true, ore: 'gold' },
  9: { name: 'Crystal', hardness: 2.0, minTier: 1, solid: true, ore: 'crystal' },
  10: { name: 'Core Shard', hardness: 3.0, minTier: 1, solid: true, core: true },
  11: { name: 'Lava', hardness: null, minTier: 99, solid: true, hazard: 'lava' },
  12: { name: 'Gas pocket', hardness: 'layer', minTier: 'layer', solid: true, hazard: 'gas' },
  13: { name: 'Boulder', hardness: null, minTier: 99, solid: true },
  // Expansion v1.1 (04 sections 13 and 15)
  14: { name: 'Relic', hardness: 1.0, minTier: 1, solid: true, relic: true },
  15: { name: 'Chest', hardness: 0.8, minTier: 1, solid: true, chest: true },
  16: { name: 'Ruin brick', hardness: 1.0, minTier: 1, solid: true },
  17: { name: 'Fossil', hardness: 0.9, minTier: 1, solid: true, ore: 'fossil' },
  // Batch 3 (04 section 17): a buried fuel canister refills 10 to 20% of the tank.
  18: { name: 'Fuel canister', hardness: 0.8, minTier: 1, solid: true, fuel: true },
});

/** Plain rock that blasts, the Wide Bit and gas explosions may clear. */
export const PLAIN = new Set([1, 2, 3, 16]);

export const TILE_IDS = Object.keys(TILES).map(Number);
