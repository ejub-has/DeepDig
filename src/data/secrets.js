// Underground secrets (FR-SCR, requirements 04 section 15).

export const SECRETS = Object.freeze({
  // Fossil veins per layer, top to bottom: rare in Topsoil, common deep down (G-44).
  fossilVeinsByLayer: [1, 2, 3, 4, 5, 6],
  fossilVeinMin: 4,
  fossilVeinMax: 6,
  ruinLayers: [1, 2, 3, 4],    // one ruin per listed layer
  ruinW: 7,
  ruinH: 5,
  chestBase: 150,
  chestPerMeter: 4,
});
