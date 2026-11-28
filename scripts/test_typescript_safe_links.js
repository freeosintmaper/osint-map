'use strict';

const assert = require('node:assert/strict');
const legacy = require('../js/modules/safe-links.js');
const migrated = require('../.ts-build/modules/safe-links.js');

const cases = [
  ['escapeHtml', ['<script>alert("x")</script>']],
  ['escapeHtml', [null]],
  ['escapeHtml', [42]],
  ['safeHttpUrl', ['https://example.com/a', 'https://site.test/']],
  ['safeHttpUrl', ['javascript:alert(1)', 'https://site.test/']],
  ['safeHttpUrl', ['data:text/html,hello', 'https://site.test/']],
  ['safeHttpUrl', ['/relative/path', 'https://site.test/base']],
  ['safeHttpUrl', ['  https://example.com/path  ', 'https://site.test/']],
  ['safeHttpUrl', ['', 'https://site.test/']],
  ['isDirectVideoFile', ['https://cdn.example/video.MP4']],
  ['isDirectVideoFile', ['https://cdn.example/page?id=video.mp4']],
  ['isDirectVideoFile', ['javascript:alert(1)']],
  ['telegramEmbedUrl', ['https://t.me/example_channel/123']],
  ['telegramEmbedUrl', ['https://t.me/s/example_channel/123/']],
  ['telegramEmbedUrl', ['https://telegram.me/example_channel/123']],
  ['telegramEmbedUrl', ['https://evil.example/example_channel/123']],
  ['telegramEmbedUrl', ['http://t.me/example_channel/123']]
];

for (const [method, args] of cases) {
  assert.equal(migrated[method](...args), legacy[method](...args), method + ' must preserve legacy behavior');
}

assert.equal(migrated.safeHttpUrl('javascript:alert(1)'), '');
assert.equal(migrated.safeHttpUrl('data:text/html,blocked'), '');
assert.equal(migrated.telegramEmbedUrl('https://evil.example/channel/123'), '');

console.log('TypeScript safe-link parity tests passed.');
