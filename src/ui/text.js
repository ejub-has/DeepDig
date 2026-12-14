// Player-facing notice texts (FR-UI-09). Kept in one place so wording is easy to tune.

export const NOTICES = {
  'cargo-full': { text: 'Cargo full: ore lost', tone: 'warn' },
  'drill-weak': { text: (d) => `Drill too weak: needs tier ${d.tier}`, tone: 'warn' },
  'no-fuel': { text: 'Out of fuel: hold R to call a rescue', tone: 'bad' },
  saved: { text: 'Saved', tone: 'ok' },
  'save-failed': { text: 'Storage unavailable: progress cannot be saved', tone: 'bad' },
  rescued: { text: (d) => `Rescued: cargo lost, fee ${d.fee} coins`, tone: 'warn' },
  destroyed: { text: (d) => `Pod destroyed: cargo lost, ${d.fee} coins penalty`, tone: 'bad' },
  'low-fuel-1': { text: 'Fuel low (20%)', tone: 'warn' },
  'low-fuel-2': { text: 'Fuel critical (10%): head back up', tone: 'bad' },
  'free-fuel': { text: (d) => `Base crew topped you up with ${Math.round(d.units)} free fuel`, tone: 'ok' },
};

export const HINTS = {
  dig: { title: 'Dig for ore', text: 'Hold Down or S to drill below you, Left or Right to drill sideways. Up, W or Space thrusts upward and uses fuel.' },
  sell: { title: 'Sell your ore', text: 'Fly back to the base on the surface and press E in front of the shop to sell cargo.' },
  fuel: { title: 'Watch your fuel', text: 'Digging and thrusting burn fuel. Refuel at the shop. With an empty tank underground, hold R to be rescued for a fee.' },
};

export const CONTROLS = [
  ['Move and dig', 'Arrows or A / D, Down or S'],
  ['Thrust up', 'Up, W or Space'],
  ['Shop (at base)', 'E or Enter'],
  ['Pause', 'Esc or P'],
  ['Emergency rescue', 'Hold R (empty tank)'],
  ['Debug overlay', 'F3'],
];
