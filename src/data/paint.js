// Pod paint colors (FR-VIS-02): chosen free before a new game, changed later in the shop for a fee.
// hi and lo are the top and bottom of the body shading. Cyan is left out: it's the cockpit color.

export const PAINTS = Object.freeze({
  purple: { name: 'Purple', hi: '#9b85ff', lo: '#5b3fd6' },
  blue: { name: 'Blue', hi: '#7db4ff', lo: '#2456c8' },
  green: { name: 'Green', hi: '#7ee787', lo: '#1f8a3b' },
  yellow: { name: 'Yellow', hi: '#fff08a', lo: '#d19a08' },
  orange: { name: 'Orange', hi: '#ffb066', lo: '#d2560c' },
  red: { name: 'Red', hi: '#ff8a8a', lo: '#c01f2e' },
  pink: { name: 'Pink', hi: '#ffb3e1', lo: '#d63d97' },
  white: { name: 'White', hi: '#ffffff', lo: '#a9b0c0' },
});

export const DEFAULT_PAINT = 'purple';
export const isPaint = (id) => typeof id === 'string' && Object.hasOwn(PAINTS, id);
