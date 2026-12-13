import test from 'node:test';
import assert from 'node:assert/strict';
import { openLocalLibrary, PERSISTENCE_KEY } from './safeLocalLibrary.js';
const key = 'vps.favorites';
const card = id => ({ id, date: '2026-12-12', midjourneyPrompt: '咖啡館', extension: 'retain' });
const old = JSON.stringify([card('old')]);
function fake(raw = old) {
  const store = new Map([[key, raw]]);
  return { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) };
}
test('invalid and unresolved sources never authorize an empty write', () => {
  for (const raw of ['', '{', 'null', '{}', '["missing"]', '[{"v":9,"i":"bad"}]', JSON.stringify([card('a'), card('a')])]) {
    const storage = fake(raw);
    const library = openLocalLibrary({ storage });
    assert.ok(library.error);
    assert.ok(library.save([]));
    assert.equal(storage.getItem(key), raw);
  }
});
test('no partial or empty overwrite, including a single oversized first record', () => {
  for (const budget of [1, 400]) {
    const storage = fake();
    const library = openLocalLibrary({ storage, budget });
    assert.equal(library.save([card('new'), ...library.cards, card('other')]), 'quota');
    assert.equal(storage.getItem(key), old);
  }
  const storage = fake();
  storage.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
  assert.equal(openLocalLibrary({ storage }).save([]), 'quota');
  assert.equal(storage.getItem(key), old);
});
test('unmodified raw cards roundtrip, explicit empty list persists and stale writers stop', () => {
  const storage = fake();
  const first = openLocalLibrary({ storage });
  const second = openLocalLibrary({ storage });
  assert.equal(first.save([card('new'), ...first.cards]), '');
  assert.deepEqual(JSON.parse(storage.getItem(key))[1], card('old'));
  assert.equal(second.save([]), 'changed');
  assert.equal(first.save([]), '');
  assert.equal(storage.getItem(key), '[]');
  storage.setItem(PERSISTENCE_KEY, 'ready');
  assert.equal(first.save([card('new')]), 'changed');
  assert.equal(openLocalLibrary({ storage }).error, 'moved');
});

test('hydrated raw versions retain extensions without replacing same-ID local cards', () => {
  const storage = fake();
  const library = openLocalLibrary({ storage });
  const received = { v: 3, i: 'cloud', g: 'text', extension: { keep: 1 } };
  const incoming = card('cloud');
  const different = card('old');
  const copies = new Map([[incoming, received], [different, { ...different, extension: 'other' }]]);
  assert.equal(library.save([...library.cards, incoming], copies), '');
  assert.deepEqual(JSON.parse(storage.getItem(key)), [card('old'), received]);
  const reopened = openLocalLibrary({ storage });
  assert.equal(reopened.save(reopened.cards.slice(1)), '');
  assert.deepEqual(JSON.parse(storage.getItem(key)), [received]);
});
