// UI guards that need no browser: overlay cards with buttons must accept clicks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

test('hint card takes clicks inside the click-through HUD layer (G-39)', () => {
  assert.match(css, /#ui \.hint \{[^}]*pointer-events:\s*auto/);
});

test('index.html asks for this release\'s files, so browsers drop cached old ones (G-40)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(html, new RegExp(`styles\\.css\\?v=${version.replace(/\./g, '\\.')}"`));
  assert.match(html, new RegExp(`src/main\\.js\\?v=${version.replace(/\./g, '\\.')}"`));
});
