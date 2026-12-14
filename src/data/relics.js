// Buried relics (FR-RLC, requirements 04 section 13). `layer` is the 0-based layer index.

export const RELICS = Object.freeze({
  diamond: { name: 'Diamond Tip', layer: 2, desc: 'Drill counts as one tier higher', tierBonus: 1 },
  coil: { name: 'Cooling Coil', layer: 3, desc: 'Immune to heat zones', heatImmune: true },
  burst: { name: 'Burst Drill', layer: 4, desc: 'Press F to clear the 3x3 around you', cooldown: 25 },
});

export const RELIC_KEYS = Object.keys(RELICS);
