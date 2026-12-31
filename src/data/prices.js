// Prices, penalties and hazard numbers from requirements 04 sections 7 and 8.

export const PRICES = Object.freeze({
  fuelPerUnit: 0.5,           // rounded up per purchase
  repairPerPoint: 0.5,
  rescueCashLoss: 0.05,       // FR-ECO-06, rounded down
  destroyCashLoss: 0.10,      // FR-ECO-07 and D-07
  startingCash: 0,
  // Soft-lock guard (PT-06, decision G-03): if the player cannot afford fuel,
  // the base tops the tank up to this share of capacity for free.
  freeFuelShare: 0.25,
  refuelStep: 10,             // shop "+10" buttons
  repaint: 1000,              // FR-VIS-02: change the pod's color after the game has started
});

export const HAZARDS = Object.freeze({
  lavaDps: 20,                // hull per second of contact
  gasBurst: 30,
  fallSafeSpeed: 10,          // m/s
  fallDamagePerSpeed: 5,      // hull per m/s above the safe speed
  invulnSeconds: 0.5,
  boulderDamage: 40,
  lowFuelWarn: 0.20,          // FR-ECO-09
  lowFuelAlarm: 0.10,
  lowHullWarn: 0.25,          // pod shows smoke below this share (FR-PLY-07)
  heatDpsByLayer: [0, 0, 0, 0, 2, 4], // FR-HAZ-06: hull per second, by layer index
  gasRadius: 1,               // FR-HAZ-07: 3x3 explosion
  lavaVeinMax: 3,             // FR-HAZ-08: veins of 1..3 tiles downward
});

/** Buried fuel canisters (FR-FUL-01, 04 section 17): share of the full tank, rolled per tile. */
export const FUEL_CAN = Object.freeze({ minPct: 10, maxPct: 20 });

/** Dig memory (FR-DIG-08): half-dug tiles remembered, oldest forgotten past this many. */
export const DIG_MEMORY_MAX = 64;
