(function(root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.OSINTStorage = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function() {
  'use strict';

  function resolveStorage(storageProvider) {
    return typeof storageProvider === 'function' ? storageProvider() : storageProvider;
  }

  function readObject(storageProvider, key) {
    try {
      var storage = resolveStorage(storageProvider);
      var value = JSON.parse(storage.getItem(key) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (error) {
      return {};
    }
  }

  function writeJson(storageProvider, key, value) {
    try {
      var storage = resolveStorage(storageProvider);
      storage.setItem(key, JSON.stringify(value));
      return { ok: true, error: '' };
    } catch (error) {
      return { ok: false, error: error && error.message ? error.message : String(error) };
    }
  }

  return Object.freeze({ readObject: readObject, writeJson: writeJson });
});
