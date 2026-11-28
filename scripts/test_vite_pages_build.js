'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const pages = [
  'index.html',
  'corrections.html',
  'methodology.html',
  'public-affairs.html',
  'territory-history.html'
];

assert.ok(fs.existsSync(output), 'Production build directory dist/ must exist');

for (const page of pages) {
  const builtPath = path.join(output, page);
  assert.ok(fs.existsSync(builtPath), 'Missing production page: ' + page);
  const html = fs.readFileSync(builtPath, 'utf8');
  assert.match(html, /\/osint-map\//, page + ' must use the GitHub Pages base path');
}

const requiredAssets = [
  'js/osint-app.js',
  'js/osint-bootstrap.js',
  'js/osint-extras.js',
  'js/territory-history.js',
  'js/modules/safe-links.js',
  'js/modules/event-provenance.js',
  'js/modules/storage.js',
  'js/modules/relative-time.js',
  'js/modules/translations.js',
  'lib/leaflet.js',
  'lib/leaflet-draw.js',
  'lib/markercluster.js',
  'lib/supabase.js',
  'data/telegram-events.js',
  'data/osint-intelligence.js',
  'data/territory-history/index.json',
  'manifest.json',
  'icon.svg',
  'sw.js',
  'robots.txt',
  'sitemap.xml'
];

for (const asset of requiredAssets) {
  assert.ok(fs.existsSync(path.join(output, asset)), 'Missing production runtime asset: ' + asset);
}

const indexHtml = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
assert.match(indexHtml, /osint-app\.js/, 'Legacy application entry point must remain available');
assert.match(indexHtml, /leaflet\.js/, 'Leaflet runtime must remain available');
assert.match(indexHtml, /telegram-events\.js/, 'The existing data script must remain available');

const historyHtml = fs.readFileSync(path.join(output, 'territory-history.html'), 'utf8');
assert.match(historyHtml, /territory-history\.js/, 'Territory history page script must remain available');

const affairsHtml = fs.readFileSync(path.join(output, 'public-affairs.html'), 'utf8');
assert.match(affairsHtml, /Загрузка публикаций/, 'Public affairs page content must remain available');
assert.ok(affairsHtml.toLowerCase().includes('<script'), 'Public affairs inline page logic must be preserved');

const robots = fs.readFileSync(path.join(output, 'robots.txt'), 'utf8');
assert.ok(robots.toLowerCase().includes('sitemap: https://freeosintmaper.github.io/osint-map/sitemap.xml'), 'robots.txt must advertise the public sitemap');

const sitemap = fs.readFileSync(path.join(output, 'sitemap.xml'), 'utf8');
for (const page of ['', 'corrections.html', 'methodology.html', 'public-affairs.html', 'territory-history.html']) {
  const url = 'https://freeosintmaper.github.io/osint-map/' + page;
  assert.ok(sitemap.includes('<loc>' + url + '</loc>'), 'Sitemap must include ' + url);
}

const builtIndex = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
assert.match(builtIndex, /<meta name=\"description\"/, 'Main page must include a search description');
assert.match(builtIndex, /<link rel=\"canonical\"/, 'Main page must include its canonical URL');

const sourceWorker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const builtWorker = fs.readFileSync(path.join(output, 'sw.js'), 'utf8');
assert.equal(builtWorker, sourceWorker, 'Service worker must be copied byte-for-byte');

console.log('Vite production Pages build and legacy runtime checks passed.');
