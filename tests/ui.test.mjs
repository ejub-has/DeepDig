// UI guards that need no browser: overlay cards with buttons must accept clicks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

test('hint card takes clicks inside the click-through HUD layer (G-39)', () => {
  assert.match(css, /#ui \.hint \{[^}]*pointer-events:\s*auto/);
});
