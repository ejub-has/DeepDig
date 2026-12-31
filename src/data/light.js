// Light and darkness tuning (FR-LGT-01..04, requirements 04 section 18). Levels run 0 to 15 like
// Minecraft: open sky is 15 and light loses one level per tile as it spreads through open space.

export const LIGHT = Object.freeze({
  max: 15,
  sky: 15,                 // straight down an open shaft, light stays at full strength
  lava: 11,                // lava glows; through open space it reaches about 10 tiles
  lavaThroughRock: 4,      // levels lost per solid tile, so lava inside rock lights 2 to 3 tiles around it
  // The lamp's reach and strength come from its upgrade tier (data/upgrades.js). With the lamp
  // off, this small glow remains so the pod is never lost in the dark.
  podGlow: { range: 3, level: 8 },
  lampBehindRock: 0.7,     // light left for tiles with rock in the way: dimmer, but still inside the circle
  curve: 1.6,              // brightness = (level / 15) ^ curve: dim light fades fast, like a real cave
  // Darkest the ground gets at a depth even with no light at all: dim near the top, almost black deep down.
  ambient: [[0, 0.5], [12, 0.3], [50, 0.16], [180, 0.07], [400, 0.03]],
});
