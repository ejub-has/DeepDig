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
  'perk-point': { text: 'Perk point earned: spend it in the shop or pause menu', tone: 'ok' },
  quota: { text: (d) => `Quota met: ${d.name} +${d.tier * 10}% value`, tone: 'ok' },
  chest: { text: (d) => `Treasure chest: +${d.coins} coins`, tone: 'ok' },
  'fuel-found': { text: (d) => `Fuel canister: +${d.pct}% fuel`, tone: 'ok' },
  'light-on': { text: 'Flashlight on', tone: 'ok' },
  'light-off': { text: 'Flashlight off', tone: 'warn' },
  'double-ore': { text: (d) => `Lucky! Double ${d.name}`, tone: 'ok' },
  'item-used': { text: (d) => `${d.name} used`, tone: 'ok' },
  'none-left': { text: (d) => `No ${d.name} left: buy more at the shop`, tone: 'warn' },
  'not-needed': { text: (d) => `${d.name} not needed right now`, tone: 'warn' },
  locked: { text: 'Find the Burst Drill relic first (Magma Belt)', tone: 'warn' },
  cooldown: { text: (d) => `Burst Drill recharging: ${Math.ceil(d.left)} s`, tone: 'warn' },
  'elevator-built': { text: (d) => `Elevator built: ${d.name}`, tone: 'ok' },
  migrated: { text: 'New content: your world was regenerated. Cash, upgrades and stats are kept', tone: 'warn' },
};

export const HINTS = {
  dig: { title: 'Dig for ore', text: 'Hold Down or S to drill below you, Left or Right to drill sideways. Up or W thrusts upward and uses fuel; Space jumps for free.' },
  sell: { title: 'Sell your ore', text: 'Fly back to the base on the surface and press E in front of the shop to sell cargo.' },
  fuel: { title: 'Watch your fuel', text: 'Digging and thrusting burn fuel. Refuel at the shop. With an empty tank underground, hold R to be rescued for a fee.' },
};

export const CONTROLS = [
  ['Move and dig', 'Arrows or A / D, Down or S'],
  ['Thrust up', 'Up or W'],
  ['Jump (free)', 'Space'],
  ['Flashlight on/off', 'L'],
  ['Shop (at base)', 'E or Enter'],
  ['Pause', 'Esc or P'],
  ['Emergency rescue', 'Hold R (empty tank)'],
  ['Use item', '1 Dynamite, 2 Repair, 3 Fuel, 4 Teleport'],
  ['Burst Drill (relic)', 'F'],
  ['Elevator (build or ride)', 'E at a station'],
  ['Close a hint', 'H'],
  ['Debug overlay', 'F3'],
];
