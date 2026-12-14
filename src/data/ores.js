// Ore prices, accessibility markers and tile IDs from requirements 04 section 3.

/** Ore key -> data. `marker` is the shape drawn on the tile and in the HUD (NFR-ACC-02). */
export const ORES = Object.freeze({
  copper: { name: 'Copper', tile: 5, price: 10, marker: 'square', color: '#d9824b' },
  iron: { name: 'Iron', tile: 6, price: 25, marker: 'diamond', color: '#c9ced8' },
  silver: { name: 'Silver', tile: 7, price: 60, marker: 'triangle', color: '#9fd3ff' },
  gold: { name: 'Gold', tile: 8, price: 140, marker: 'circle', color: '#ffd166' },
  crystal: { name: 'Crystal', tile: 9, price: 400, marker: 'star', color: '#e879f9' },
  fossil: { name: 'Fossil', tile: 17, price: 90, marker: 'cross', color: '#f5e6c8' },
});

export const ORE_KEYS = Object.keys(ORES);
