'use strict';

const assert = require('node:assert/strict');
const legacy = require('../js/modules/storage.js');
const migrated = require('../.ts-build/modules/storage.js');

function memoryStorage(initial) {
  const values = new Map(Object.entries(initial || {}));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    values
  };
}

const cases = [
  [memoryStorage({ prefs: '{"language":"ru","compactToolbar":true}' }), 'prefs'],
  [memoryStorage({ prefs: '[1,2]' }), 'prefs'],
  [memoryStorage({ prefs: '{broken' }), 'prefs'],
  [memoryStorage({ prefs: 'null' }), 'prefs'],
  [memoryStorage({ prefs: '"text"' }), 'prefs'],
  [memoryStorage({}), 'missing'],
  [() => { throw new Error('blocked'); }, 'prefs']
];

for (const [provider, key] of cases) {
  assert.deepEqual(migrated.readObject(provider, key), legacy.readObject(provider, key));
}

const storage = memoryStorage();
for (const value of [{ theme: 'dark' }, [1, 2], null, 'text', 42]) {
  assert.deepEqual(
    migrated.writeJson(storage, 'value', value),
    legacy.writeJson(storage, 'value', value)
  );
  assert.equal(storage.getItem('value'), JSON.stringify(value));
}

const denied = () => { throw new Error('storage denied'); };
assert.deepEqual(migrated.writeJson(denied, 'prefs', {}), legacy.writeJson(denied, 'prefs', {}));
assert.deepEqual(migrated.writeJson(denied, 'prefs', {}), { ok: false, error: 'storage denied' });

const brokenProvider = {
  getItem() { throw new Error('read blocked'); },
  setItem() { throw new Error('write blocked'); }
};
assert.deepEqual(migrated.readObject(brokenProvider, 'prefs'), {});
assert.deepEqual(migrated.writeJson(brokenProvider, 'prefs', {}), {
  ok: false,
  error: 'write blocked'
});

console.log('TypeScript storage parity tests passed.');
