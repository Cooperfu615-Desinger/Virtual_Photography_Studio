import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyCutover } from './browserCutover.js';
import { PERSISTENCE_MARKER, SOURCE_KEYS, digest } from './durableRecords.js';
import { DATABASE } from './durableStore.js';

async function fixture(rows = [{ v: 3, i: 'a', g: '保留原文', extra: { old: true } }]) {
  const origin = 'https://studio.example';
  const values = new Map([['vps.favorites', JSON.stringify(rows)], ['vps.savedCardsMigration', 'feed-to-favorites-v1']]);
  const env = {
    location: { origin }, indexedDB: { databases: async () => [] },
    localStorage: { getItem: key => values.get(key) ?? null },
  };
  const entries = await Promise.all([...SOURCE_KEYS, PERSISTENCE_MARKER].map(async key => {
    const raw = env.localStorage.getItem(key);
    return { key, raw, bytes: new TextEncoder().encode(raw ?? '').length, sha256: raw === null ? null : await digest(raw) };
  }));
  return { env, values, file: { format: 'vps-local-backup-v1', origin, exportedAt: new Date().toISOString(), entries } };
}

test('single-browser cutover checks every raw key without opening a database or writing', async () => {
  const { env, file, values } = await fixture();
  const snapshot = new Map(values);
  const result = await verifyCutover(file, env);
  assert.equal(result.count, 1);
  assert.equal(result.raw['vps.favorites'], values.get('vps.favorites'));
  assert.deepEqual(values, snapshot);
  for (const key of [...SOURCE_KEYS, PERSISTENCE_MARKER]) {
    values.set(key, 'changed');
    await assert.rejects(verifyCutover(file, env));
    if (snapshot.has(key)) values.set(key, snapshot.get(key));
    else values.delete(key);
  }
});

test('wrong origin, partial, damaged, misordered and stale backups are refused', async () => {
  const { env, file } = await fixture();
  for (const change of [
    b => { b.origin += '.other'; }, b => { b.format = 'unknown'; }, b => { b.exportedAt = 'invalid'; },
    b => b.entries.pop(), b => b.entries.reverse(), b => { b.entries[2] = b.entries[1]; },
    b => { b.entries[0].bytes--; }, b => { b.entries[0].sha256 = 'bad'; },
    b => { b.entries[1].raw = ''; }, b => { b.entries[4].sha256 = 'bad'; },
  ]) {
    const bad = structuredClone(file);
    change(bad);
    await assert.rejects(verifyCutover(bad, env));
  }
});

test('existing or uninspectable databases and sources changing during review block enrollment', async () => {
  for (const databases of [undefined, async () => { throw Error('denied'); },
    async () => [{ name: DATABASE }]]) {
    const { file, env } = await fixture();
    env.indexedDB.databases = databases;
    await assert.rejects(verifyCutover(file, env));
  }
  const { file, env, values } = await fixture();
  env.indexedDB.databases = async () => { values.set('vps.prompts', '[]'); return []; };
  await assert.rejects(verifyCutover(file, env));
});

test('empty, unknown, duplicate or unresolved legacy cards require manual review', async () => {
  for (const rows of [[], ['missing'], [{ v: 9, i: 'a' }], [{ id: 'a' }, { id: 'a' }],
    [{ id: 'a' }, { id: 'a', g: 'different' }]]) {
    const { env, file } = await fixture(rows);
    await assert.rejects(verifyCutover(file, env));
  }
});
