import test from 'node:test';
import assert from 'node:assert/strict';
import { jewelryOptions, jewelryFields } from './jewelryOptions.js';

test('shared jewelry option identities and swatches are stable within each field', () => {
  for (const [field, count] of Object.entries({ metal: 12, finish: 8, gem: 15, pearl: 9 })) {
    const rows = jewelryOptions[field];
    assert.equal(rows.length, count);
    assert.equal(new Set(rows.map(row => row.id)).size, count);
    for (const row of rows) {
      assert.match(row.id, /^[a-z][a-z0-9-]*$/);
      assert.ok(row.zh && row.en && (field === 'finish' || row.swatch));
      assert.ok(Object.isFrozen(row));
    }
  }
});

test('material controls respect the actual setting and never resize pearls or beads', () => {
  const shape = { materials: ['pearl', 'crystal', 'metal'], metal: true, sizes: ['small','medium'] };
  assert.deepEqual(jewelryFields(shape, 'pearl'), ['material', 'metal', 'finish', 'pearl']);
  assert.deepEqual(jewelryFields(shape, 'crystal'), ['material', 'metal', 'finish', 'gem', 'size']);
  assert.deepEqual(jewelryFields(shape, 'metal'), ['material', 'metal', 'finish', 'size']);
  assert.deepEqual(jewelryFields({materials:['velvet']}, 'velvet'), ['color']);
  assert.throws(() => jewelryFields(shape, 'velvet'), RangeError);
  assert.deepEqual(jewelryFields({...shape, fixedSize:true}, 'crystal'), ['material','metal','finish','gem']);
});
