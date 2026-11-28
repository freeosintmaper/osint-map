'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, '.vite-preview');
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const config = fs.readFileSync(path.join(root, 'vite.config.js'), 'utf8');

assert.match(packageJson.scripts['build:preview'], /vite@7\\.2\\.2/);
assert.match(packageJson.scripts.dev, /vite@7\\.2\\.2/);
assert.match(config, /base: command === 'serve' \\? '\\/' : '\\/osint-map\\//);
assert.match(config, /outDir:\\s*['"]\\.vite-preview['"]/);
assert.match(config, /emptyOutDir: true/);

for (const page of ['index.html', 'corrections.html', 'methodology.html', 'public-affairs.html', 'territory-history.html']) {
  assert.ok(fs.existsSync(path.join(output, page)), 'Missing built page: ' + page);
}

for (const asset of ['js/osint-app.js', 'js/osint-bootstrap.js', 'lib/leaflet.js', 'lib/supabase.js', 'data/telegram-events.js', 'manifest.json', 'icon.svg', 'sw.js']) {
  assert.ok(fs.existsSync(path.join(output, asset)), 'Missing legacy runtime asset: ' + asset);
}

const builtHtml = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
assert.match(builtHtml, /\\/osint-map\\//, 'Production preview must use the GitHub Pages base path');
assert.match(builtHtml, /osint-app\\.js/, 'Legacy application entry point must remain available');

console.log('Vite preview build and legacy asset checks passed.');
