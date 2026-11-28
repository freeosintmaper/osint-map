'use strict';

const assert = require('node:assert/strict');
const legacy = require('../js/modules/translations.js');
const migrated = require('../.ts-build/modules/translations.js');

assert.deepEqual(migrated.translations, legacy.translations);
for (const language of ['ru', 'uk', 'en', 'unknown', '', null]) {
  for (const key of ['eventsPanelTitle', 'legendCaveat', 'unlocatedDescription', 'missingTranslationKey']) {
    assert.equal(
      migrated.translate(language, key),
      legacy.translate(language, key),
      language + ':' + key
    );
  }
}
console.log('TypeScript translation parity tests passed.');
