'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'js/osint-app.js'), 'utf8');
const bootstrap = fs.readFileSync(path.join(root, 'js/osint-bootstrap.js'), 'utf8');

function scriptPosition(file) {
  const marker = '<script src="./' + file + '"></script>';
  const position = html.indexOf(marker);
  assert.notEqual(position, -1, 'Missing script tag: ' + file);
  return position;
}

const safeLinks = scriptPosition('js/modules/safe-links.js');
const bootstrapPosition = scriptPosition('js/osint-bootstrap.js');
const eventProvenance = scriptPosition('js/modules/event-provenance.js');
const storage = scriptPosition('js/modules/storage.js');
const relativeTime = scriptPosition('js/modules/relative-time.js');
const translations = scriptPosition('js/modules/translations.js');
const appPosition = scriptPosition('js/osint-app.js');

assert.ok(safeLinks < bootstrapPosition, 'safe-links must load before bootstrap');
assert.ok(eventProvenance < appPosition, 'event-provenance must load before app');
assert.ok(storage < appPosition, 'storage must load before app');
assert.ok(relativeTime < appPosition, 'relative-time must load before app');
assert.ok(translations < appPosition, 'translations must load before app');

for (const name of ['escapeHtml', 'safeHttpUrl', 'isDirectVideoFile', 'telegramEmbedUrl']) {
  assert.match(bootstrap, new RegExp('function ' + name + '\\('), 'Missing compatibility wrapper: ' + name);
}
for (const name of ['getEventSourceLabel', 'formatProvenanceDate', 'getEventSourceRecords']) {
  assert.match(app, new RegExp('function ' + name + '\\('), 'Missing compatibility wrapper: ' + name);
}
assert.match(app, /OSINTStorage\.readObject/);
assert.match(app, /OSINTStorage\.writeJson/);
assert.match(app, /OSINTRelativeTime\.formatLastUpdateText/);
assert.match(app, /OSINTTranslations\.translate/);

console.log('Frontend module wiring tests passed.');
