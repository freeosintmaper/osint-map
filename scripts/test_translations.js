'use strict';

const assert = require('node:assert/strict');
const { translations, translate } = require('../js/modules/translations.js');

assert.deepEqual(Object.keys(translations).sort(), ['en', 'ru', 'uk']);
assert.equal(translate('ru', 'eventsPanelTitle'), 'События');
assert.equal(translate('uk', 'eventsPanelTitle'), 'Події');
assert.equal(translate('en', 'eventsPanelTitle'), 'Events');
assert.equal(translate('unknown', 'eventsPanelTitle'), 'Events', 'unknown language falls back to English');
assert.equal(translate('ru', 'missingTranslationKey'), 'missingTranslationKey', 'unknown keys fall back to the key');
assert.equal(translate('uk', 'legendCaveat'), translations.uk.legendCaveat);

console.log('Translation module tests passed.');
