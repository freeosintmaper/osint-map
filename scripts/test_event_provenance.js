'use strict';

const assert = require('node:assert/strict');
const provenance = require('../js/modules/event-provenance.js');

assert.equal(
  provenance.getEventSourceLabel({ source_type: 'telegram', channel: 'channel_one, channel_two' }),
  '@channel_one, @channel_two'
);
assert.equal(
  provenance.getEventSourceLabel({ source_type: 'rss', sources: [{ publisher: 'Publisher A' }, { publisher: 'Publisher B' }] }),
  'Publisher A, Publisher B'
);
assert.equal(provenance.getEventSourceLabel({ source_type: 'rss', channel: 'RSS fallback' }), 'RSS fallback');

const explicit = provenance.getEventSourceRecords({
  sources: [{ channel: 'source_a', url: 'https://example.test/post' }]
});
assert.equal(explicit.length, 1);
assert.equal(explicit[0].channel, 'source_a');

const fallback = provenance.getEventSourceRecords({
  channel: 'source_a, source_b',
  source_type: 'telegram',
  date: '2026-11-28T10:00:00Z',
  url: 'https://t.me/source_a/1'
});
assert.equal(fallback.length, 2);
assert.equal(fallback[0].url, null);
assert.equal(fallback[1].source_type, 'telegram');

const single = provenance.getEventSourceRecords({
  channel: 'source_a',
  url: 'https://t.me/source_a/1'
});
assert.equal(single[0].url, 'https://t.me/source_a/1');

assert.equal(provenance.getEventSourceRecords({ channel: '', url: 'https://example.test/post' })[0].channel, 'Источник');
assert.equal(provenance.formatProvenanceDate(''), '');
assert.equal(provenance.formatProvenanceDate('not-a-date'), '');
assert.ok(provenance.formatProvenanceDate('2026-11-28T10:00:00Z').length > 0);

console.log('Event provenance module tests passed.');
