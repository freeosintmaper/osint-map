'use strict';

const assert = require('node:assert/strict');
const safeLinks = require('../js/modules/safe-links.js');

assert.equal(
  safeLinks.escapeHtml('<script>alert("x")</script>'),
  '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
);
assert.equal(safeLinks.escapeHtml(null), '');
assert.equal(safeLinks.safeHttpUrl('https://example.com/a', 'https://site.test/'), 'https://example.com/a');
assert.equal(safeLinks.safeHttpUrl('javascript:alert(1)', 'https://site.test/'), '');
assert.equal(safeLinks.safeHttpUrl('data:text/html,hello', 'https://site.test/'), '');
assert.equal(safeLinks.safeHttpUrl('/relative/path', 'https://site.test/base'), 'https://site.test/relative/path');
assert.equal(safeLinks.isDirectVideoFile('https://cdn.example/video.MP4'), true);
assert.equal(safeLinks.isDirectVideoFile('https://cdn.example/page?id=video.mp4'), false);
assert.equal(safeLinks.isDirectVideoFile('javascript:alert(1)'), false);
assert.equal(safeLinks.telegramEmbedUrl('https://t.me/example_channel/123'), 'https://t.me/example_channel/123?embed=1');
assert.equal(safeLinks.telegramEmbedUrl('https://t.me/s/example_channel/123/'), 'https://t.me/example_channel/123?embed=1');
assert.equal(safeLinks.telegramEmbedUrl('https://evil.example/example_channel/123'), '');
assert.equal(safeLinks.telegramEmbedUrl('http://t.me/example_channel/123'), '');

console.log('Safe-link utility tests passed.');
