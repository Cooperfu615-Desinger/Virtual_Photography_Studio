import assert from 'node:assert/strict';
import test from 'node:test';
import { changeJewelry } from './jewelryChange.js';

const choices = [
  { id: 'a', materials: ['metal'], sizes: ['small', 'large'], controls: { chain: ['1', '2'] } },
  { id: 'b', materials: ['leather'], sizes: ['small'], controls: { width: ['1'] } },
];
const change = (value, field, next) => changeJewelry(value, field, next, choices, ['metal']);

test('a new style drops unsupported material, size and layer settings', () => {
  const before = Object.freeze({ id: 'a', material: 'metal', size: 'large', chain: '2', gem: 'ruby' });
  assert.deepEqual(change(before, 'id', 'b'), { id: 'b', gem: 'ruby', metal: 'shared' });
  assert.deepEqual(change({ id: 'a', material: 'random', size: 'small', metal: 'gold' }, 'id', 'b'),
    { id: 'b', material: 'random', size: 'small', metal: 'gold' });
});

test('the same style, an attribute edit and clearing do not invent settings', () => {
  assert.deepEqual(change({ id: 'a', chain: '9' }, 'id', 'a'), { id: 'a', chain: '9' });
  assert.deepEqual(change({ id: 'a', chain: '1' }, 'metal', 'gold'), { id: 'a', chain: '1', metal: 'gold' });
  assert.deepEqual(change({ id: 'a', size: 'large', chain: '1' }, 'id', 'none'), { id: 'none' });
});
