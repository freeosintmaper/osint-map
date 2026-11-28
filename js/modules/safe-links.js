(function(root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.OSINTSafeLinks = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function() {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // External links/media are restricted to HTTPS; never allow javascript: or data: URLs.
  function safeHttpUrl(value, baseUrl) {
    if (value == null || String(value).trim() === '') return '';
    try {
      var parsed = new URL(String(value).trim(), baseUrl || 'https://localhost/');
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (e) {
      return '';
    }
  }

  function isDirectVideoFile(value) {
    try {
      var parsed = new URL(value);
      return /\.(mp4|m4v|webm|ogv|ogg)$/i.test(parsed.pathname);
    } catch (e) {
      return false;
    }
  }

  function telegramEmbedUrl(value) {
    try {
      var parsed = new URL(value);
      if (parsed.protocol !== 'https:' || !/^(t\.me|telegram\.me)$/i.test(parsed.hostname)) return '';
      var match = parsed.pathname.match(/^\/(?:s\/)?([A-Za-z0-9_]{3,})\/(\d+)\/?$/);
      if (!match) return '';
      return 'https://t.me/' + match[1] + '/' + match[2] + '?embed=1';
    } catch (e) {
      return '';
    }
  }

  return Object.freeze({
    escapeHtml: escapeHtml,
    safeHttpUrl: safeHttpUrl,
    isDirectVideoFile: isDirectVideoFile,
    telegramEmbedUrl: telegramEmbedUrl
  });
});
