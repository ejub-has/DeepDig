// Consumables (FR-ITM-01) and elevator stations (FR-ELV), requirements 04 section 16.

export const ITEMS = Object.freeze({
  dynamite: { name: 'Dynamite', key: '1', price: 60, max: 5, desc: 'Blast the 3x3 around you, any rock' },
  repair: { name: 'Repair Kit', key: '2', price: 90, max: 3, desc: '+50 hull', hull: 50 },
  fuelcan: { name: 'Fuel Can', key: '3', price: 60, max: 3, desc: '+25 fuel', fuel: 25 },
  teleport: { name: 'Teleporter', key: '4', price: 150, max: 2, desc: 'Back to the base, cargo kept' },
});

export const ITEM_KEYS = Object.keys(ITEMS);

/** One station per layer from layer 3 (index 2) down. */
export const ELEVATORS = Object.freeze({
  2: { name: 'Stoneworks', cost: 600 },
  3: { name: 'Deep Rock', cost: 1500 },
  4: { name: 'Magma Belt', cost: 3000 },
  5: { name: 'The Core', cost: 5000 },
});
