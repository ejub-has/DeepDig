// Upgrade tracks from requirements 04 section 6. Index 0 is tier 1 (start).

export const MAX_TIER = 5;

export const UPGRADES = Object.freeze({
  drill: { name: 'Drill', stat: 'Drill power',
    tiers: [{ v: 1.0, cost: 0 }, { v: 1.5, cost: 250 }, { v: 2.2, cost: 900 }, { v: 3.2, cost: 3200 }, { v: 4.5, cost: 11000 }] },
  fuel: { name: 'Fuel Tank', stat: 'Fuel capacity',
    tiers: [{ v: 40, cost: 0 }, { v: 60, cost: 150 }, { v: 90, cost: 600 }, { v: 130, cost: 2200 }, { v: 190, cost: 8000 }] },
  cargo: { name: 'Cargo Bay', stat: 'Cargo capacity',
    tiers: [{ v: 8, cost: 0 }, { v: 14, cost: 200 }, { v: 22, cost: 700 }, { v: 34, cost: 2500 }, { v: 50, cost: 9000 }] },
  hull: { name: 'Hull', stat: 'Hull',
    tiers: [{ v: 100, cost: 0 }, { v: 150, cost: 150 }, { v: 220, cost: 600 }, { v: 320, cost: 2200 }, { v: 450, cost: 8000 }] },
  engine: { name: 'Engine', stat: 'Climb speed / thrust fuel',
    tiers: [{ v: 4.5, fuel: 2.0, cost: 0 }, { v: 5.5, fuel: 1.8, cost: 300 }, { v: 6.5, fuel: 1.6, cost: 1000 },
      { v: 8.0, fuel: 1.4, cost: 3500 }, { v: 10.0, fuel: 1.2, cost: 12000 }] },
  // v = reach in blocks, level = strength at the pod on the 0 to 15 light scale (FR-LGT-04).
  lamp: { name: 'Lamp', stat: 'Light reach / strength',
    tiers: [{ v: 5.5, level: 12, cost: 0 }, { v: 6.5, level: 12.75, cost: 120 }, { v: 8, level: 13.5, cost: 500 },
      { v: 9.5, level: 14.25, cost: 1800 }, { v: 11, level: 15, cost: 6500 }] },
});

export const TRACKS = Object.keys(UPGRADES);
