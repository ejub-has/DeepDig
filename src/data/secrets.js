// Underground secrets (FR-SCR, requirements 04 section 15).

export const SECRETS = Object.freeze({
  fossilLayers: [0, 1, 2],     // layer indices with fossil veins
  fossilVeinsPerLayer: 3,
  fossilVeinMin: 4,
  fossilVeinMax: 6,
  ruinLayers: [1, 2, 3, 4],    // one ruin per listed layer
  ruinW: 7,
  ruinH: 5,
  chestBase: 150,
  chestPerMeter: 4,
});
