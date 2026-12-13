import assert from 'node:assert/strict';
import test from 'node:test';
import { clearScope, confirmedTargets, cloudTargets } from './confirmedClear.js';
import { deserializeFavoritePrompt, serializeFavoritePrompt, createLineage } from './cardCodec.js';

const rows = Array.from({length: 44}, (_, n) => ({
  i: 'id-'+n, s: 'Card '+n, v: 4, o: n < 42 ? 'page1' : 'page2', g: 'test',
  d: '2026-12-12T00:00:00Z', cloudUpdatedAt: '2026-12-12T00:00:02Z', custom: n,
}));
const cards = rows.map(deserializeFavoritePrompt);

test('clear scope counts the entire filter, intersects ownership, and never falls back on empty', () => {
  assert.deepEqual(clearScope(cards, 'page1'), cards.slice(0,42));
  assert.deepEqual(clearScope(cards, 'page2'), cards.slice(42));
  assert.deepEqual(clearScope(cards, 'page3'), []);
  const own = new Set(['id-41','id-43']);
  assert.deepEqual(clearScope(cards, 'all', own), [cards[41],cards[43]]);
  assert.deepEqual(clearScope(cards, 'page2', own), [cards[43]]);
  assert.deepEqual(clearScope(cards, 'all', new Set()), []);
  assert.deepEqual(clearScope([{id:'old'}], 'page1'), [{id:'old'}]);
});

test('validate the entire ID set before removing anything', () => {
  for (const bad of [null, undefined, [], 'id-1', ['id-1','id-1'], ['id-1','unknown'], [null], [1], Array(1)]) {
    assert.equal(confirmedTargets(cards, bad), null);
  }
  assert.deepEqual(confirmedTargets(cards, ['id-42','id-0']), [cards[42],cards[0]]);
  assert.equal(confirmedTargets([cards[0], cards[0]], ['id-0']), null);
  assert.equal(confirmedTargets([cards[0], { id: '  ' }], ['id-0', '  ']), null);
});

test('remote plans keep loaded payloads, never adopt a newly observed or divergent version', () => {
  const versions = new Map(rows.slice(0,43).map(item => [item.i,item]));
  const localOnly = [cards[43]];
  const payloadFor = card => rows[cards.indexOf(card)] ?? serializeFavoritePrompt(card);
  assert.deepEqual(cloudTargets([cards[0],cards[43]],versions,localOnly, payloadFor), [
    {cardId:'id-0',expected:rows[0]}, {cardId:'id-43',expected:null},
  ]);
  assert.equal(cloudTargets([cards[43]],versions,[], payloadFor), null);
  assert.equal(cloudTargets([cards[0]],null,[]), null);
  for(const diff of [{grokPrompt:'changed'}, {source:'page3'}, {summary:'changed'}]) {
    assert.equal(cloudTargets([cards[1],{...cards[0],...diff}],versions,[], payloadFor), null);
  }
  assert.equal(cloudTargets([cards[0]],new Map([['id-0',rows[2]]]),[], payloadFor), null);
});

test('a new workbench card can be cleared immediately after upload without reloading', async () => {
  const { generatePrompts, createSeededRandom } = await import('../../lib/engine.js');
  const { withGrokImagineForSave } = await import('../../lib/grokImagineResult.js');
  const random = createSeededRandom('saved-clear-after-save');
  for (let n = 0; n < 8; n++) {
    const [prompt] = generatePrompts(1, undefined, [], { random });
    const raw = { ...prompt, date: rows[0].d, id: 'new-'+n };
    const card = withGrokImagineForSave({ ...raw, lineage: createLineage(raw) });
    const local = serializeFavoritePrompt(card);
    const expected = { ...local, cloudUpdatedAt: rows[0].cloudUpdatedAt };
    const plan = cloudTargets([card], new Map([[card.id, expected]]), [], () => local);
    assert.ok(plan, 'new card ' + n);
    assert.equal(plan[0].expected, expected);
  }
});

test('same ID with a different hidden extension or raw selection is not the confirmed cloud version', () => {
  const raw = rows[0];
  for (const diff of [{ custom: 'different' }, { l: { unknownOption: true } }, { e: [{ text:'lost' }] }]) {
    const remote = { ...raw, ...diff };
    const versions = new Map([[raw.i, remote]]);
    assert.equal(cloudTargets([cards[0]], versions, [], () => raw), null);
    assert.deepEqual(cloudTargets([deserializeFavoritePrompt(remote)], versions, [], () => remote),
      [{cardId: raw.i, expected: remote}]);
  }
});

test('v2 and v3 projections can add defaults, but never discard fields', () => {
  for (const v of [2, 3, 4]) {
    const row = { v, i: 'past', d: rows[0].d, g: 'previous text' };
    const card = deserializeFavoritePrompt(row);
    const projection = serializeFavoritePrompt(card);
    const plan = remote => cloudTargets([card], new Map([[row.i, remote]]), [], () => projection);
    assert.deepEqual(plan(row), [{cardId: row.i, expected: row}]);
    assert.equal(plan({ ...row, unrecognized: 'keep me' }), null);
    assert.equal(plan({ ...row, l: { custom: 'keep me' } }), null);
  }
});
