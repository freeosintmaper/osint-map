'use strict';

const assert = require('node:assert/strict');
const { formatLastUpdateText } = require('../js/modules/relative-time.js');

const now = Date.parse('2026-11-28T12:00:00Z');
const labels = {
  updatedJustNow: 'just now',
  updatedMinutes: 'min ago',
  updatedHours: 'h ago',
  updatedDays: 'd ago'
};
const t = key => labels[key];

assert.equal(formatLastUpdateText({ generated_at: '2026-11-28T11:59:30Z' }, now, t), 'just now');
assert.equal(formatLastUpdateText({ generated_at: '2026-11-28T11:42:00Z' }, now, t), '18 min ago');
assert.equal(formatLastUpdateText({ generated_at: '2026-11-28T08:00:00Z' }, now, t), '4 h ago');
assert.equal(formatLastUpdateText({ generated_at: '2026-11-26T00:00:00Z' }, now, t), '2 d ago');

assert.equal(
  formatLastUpdateText({ events: [{ date: '2026-11-28T11:30:00Z' }, { date: '2026-11-28T11:45:00Z' }] }, now, t),
  '15 min ago',
  'falls back to the newest event date when generated_at is absent'
);
assert.equal(formatLastUpdateText({ generated_at: 'not-a-date', events: [] }, now, t), '');
assert.equal(formatLastUpdateText(null, now, t), '');
assert.equal(formatLastUpdateText({ generated_at: '2026-11-28T12:00:00Z' }, now), 'updatedJust now');

console.log('Relative-time utility tests passed.');
