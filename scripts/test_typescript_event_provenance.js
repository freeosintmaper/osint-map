'use strict';

const assert = require('node:assert/strict');
const legacy = require('../js/modules/event-provenance.js');
const migrated = require('../.ts-build/modules/event-provenance.js');

const events = [
  null,
  {},
  { source_type: 'telegram', channel: 'channel_one, channel_two' },
  { source_type: 'rss', sources: [{ publisher: 'Publisher A' }, { publisher: 'Publisher B' }] },
  { source_type: 'rss', channel: 'RSS fallback' },
  { sources: [{ channel: 'source_a', url: 'https://example.test/post' }] },
  { channel: 'source_a, source_b', source_type: 'telegram', date: '2026-11-28T10:00:00Z', url: 'https://t.me/source_a/1' },
  { channel: 'source_a', url: 'https://t.me/source_a/1' },
  { channel: '', url: 'https://example.test/post' },
  { sources: [null, false, { channel: 'source_x' }] }
];

for (const event of events) {
  assert.equal(migrated.getEventSourceLabel(event), legacy.getEventSourceLabel(event));
  assert.deepEqual(migrated.getEventSourceRecords(event), legacy.getEventSourceRecords(event));
}
for (const date of ['', null, 'not-a-date', '2026-11-28T10:00:00Z', 0]) {
  assert.equal(migrated.formatProvenanceDate(date), legacy.formatProvenanceDate(date));
}
console.log('TypeScript event provenance parity tests passed.');
