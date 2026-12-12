import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseLibraryMode } from './storageMode.js';

function context(marker = null, databases = []) {
  return {
    localStorage: { getItem: key => key === 'vps.savedCardsPersistence' ? marker : null },
    indexedDB: { databases: async () => databases },
  };
}

test('access requires enrollment or an existing migration, including after a rollout stop', async () => {
  assert.equal(await chooseLibraryMode({ environment: context() }), 'legacy');
  assert.equal(await chooseLibraryMode({ enrolled: true, environment: context() }), 'durable');
  assert.equal(await chooseLibraryMode({ environment: context('unknown') }), 'durable');
  assert.equal(await chooseLibraryMode({ environment: context(null, [{ name: 'vps_saved_cards' }]) }), 'durable');
  assert.equal(await chooseLibraryMode({ environment: context(null, [{ name: 'unrelated' }]) }), 'legacy');
});

test('unreadable marker or denied database inventory cannot start an old writer', async () => {
  const environment = context();
  environment.indexedDB.databases = () => Promise.reject(new Error('denied'));
  assert.equal(await chooseLibraryMode({ environment }), 'blocked');
  assert.equal(await chooseLibraryMode({ environment: {} }), 'blocked');
});
