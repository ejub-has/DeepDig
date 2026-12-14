// Perk tree (FR-PRK, requirements 04 section 11): points from lifetime blocks mined.

/** Lifetime blocks mined at which each perk point is earned. */
export const PERK_MILESTONES = [40, 120, 250, 450, 750, 1200];

/** Three branches of two; `requires` names the perk that must come first. */
export const PERKS = Object.freeze([
  { id: 'sharp', branch: 'Drill', name: 'Sharp Bit', desc: 'Dig 15% faster', digTimeMul: 0.85 },
  { id: 'wide', branch: 'Drill', name: 'Wide Bit', desc: 'Also clears plain rock beside each dug tile', requires: 'sharp', wide: true },
  { id: 'prospector', branch: 'Fortune', name: 'Prospector', desc: '10% chance of double ore', doubleChance: 0.10 },
  { id: 'lucky', branch: 'Fortune', name: 'Lucky Strike', desc: 'Double-ore chance rises to 25%', requires: 'prospector', doubleChance: 0.25 },
  { id: 'lean', branch: 'Engine', name: 'Lean Mix', desc: 'Digging and thrust use 15% less fuel', fuelMul: 0.85 },
  { id: 'heatsink', branch: 'Engine', name: 'Heat Sink', desc: 'Heat damage halved', requires: 'lean', heatMul: 0.5 },
]);
