'use strict';

const assert = require('node:assert/strict');
const storageApi = require('../js/modules/storage.js');

function memoryStorage(initial) {
  const values = new Map(Object.entries(initial || {}));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    values
  };
}

const storage = memoryStorage({ prefs: '{"language":"ru","compactToolbar":true}' });
assert.deepEqual(storageApi.readObject(storage, 'prefs'), { language: 'ru', compactToolbar: true });
assert.deepEqual(storageApi.readObject(storage, 'missing'), {});
assert.deepEqual(storageApi.readObject(memoryStorage({ prefs: '[1,2]' }), 'prefs'), {});
assert.deepEqual(storageApi.readObject(memoryStorage({ prefs: '{broken' }), 'prefs'), {});
assert.deepEqual(storageApi.readObject(() => { throw new Error('blocked'); }, 'prefs'), {});

const writeResult = storageApi.writeJson(storage, 'prefs2', { theme: 'dark' });
assert.deepEqual(writeResult, { ok: true, error: '' });
assert.equal(storage.getItem('prefs2'), '{"theme":"dark"}');

const failedWrite = storageApi.writeJson(() => { throw new Error('storage denied'); }, 'prefs', {});
assert.deepEqual(failedWrite, { ok: false, error: 'storage denied' });

console.log('Storage utility tests passed.');
