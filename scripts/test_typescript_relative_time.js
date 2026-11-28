'use strict';

const assert = require('node:assert/strict');
const legacy = require('../js/modules/relative-time.js');
const migrated = require('../.ts-build/modules/relative-time.js');

const now = Date.parse('2026-11-28T12:00:00Z');
const labels = {
  updatedJustNow: 'just now',
  updatedMinutes: 'min ago',
  updatedHours: 'h ago',
  updatedDays: 'd ago'
};
const translate = key => labels[key];

const cases = [
  [{ generated_at: '2026-11-28T11:59:30Z' }, 'just now'],
  [{ generated_at: '2026-11-28T11:42:00Z' }, '18 min ago'],
  [{ generated_at: '2026-11-28T08:00:00Z' }, '4 h ago'],
  [{ generated_at: '2026-11-26T00:00:00Z' }, '2 d ago'],
  [{ events: [{ date: '2026-11-28T11:30:00Z' }, { date: '2026-11-28T11:45:00Z' }] }, '15 min ago'],
  [{ generated_at: 'not-a-date', events: [] }, ''],
  [null, '']
];

for (const [data, expected] of cases) {
  const legacyValue = legacy.formatLastUpdateText(data, now, translate);
  const migratedValue = migrated.formatLastUpdateText(data, now, translate);
  assert.equal(legacyValue, expected);
  assert.equal(migratedValue, legacyValue, 'TypeScript output must match the legacy runtime');
}

assert.equal(
  migrated.formatLastUpdateText({ generated_at: '2026-11-28T12:00:00Z' }, now),
  'updatedJustNow'
);

console.log('TypeScript relative-time parity tests passed.');
