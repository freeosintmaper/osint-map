'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const stylesheet = fs.readFileSync(path.join(root, 'site-accessibility.css'), 'utf8');
const pages = ['index.html', 'corrections.html', 'methodology.html', 'public-affairs.html', 'territory-history.html'];

assert.match(stylesheet, /:focus-visible/, 'Keyboard focus styling is required');
assert.match(stylesheet, /prefers-reduced-motion:\s*reduce/, 'OS reduced-motion preference must be respected');
assert.match(stylesheet, /body\.reduce-motion/, 'In-app reduced-motion preference must be respected');
assert.match(stylesheet, /forced-colors:\s*active/, 'High-contrast mode support is required');

for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');
  assert.match(html, /href=["']\.\/site-accessibility\.css\?v=1["']/, page + ' must load shared accessibility styles');
  assert.ok(html.toLowerCase().includes('<html lang="ru"'), page + ' must declare Russian document language');
  assert.ok(html.toLowerCase().includes('<meta name="viewport"'), page + ' must define a viewport for mobile layouts');
  assert.ok(html.toLowerCase().includes('<title>'), page + ' must define a document title');
}

const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
assert.match(packageJson.scripts['test:accessibility'], /test_accessibility_foundation\.js/);

console.log('Shared accessibility and motion preference checks passed.');
