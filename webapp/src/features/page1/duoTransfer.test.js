import test from 'node:test';
import assert from 'node:assert/strict';
import {transferPair} from './duoTransfer.js';
test('transfer only the intended role and preserve custom colors',()=>{
  const locks={topAId:'a',topBId:'b',topAColorId:'red',hairColorAId:'black'};
  const swap=transferPair(locks,'wardrobe','swap');
  assert.equal(swap.topAId,'b');
  assert.equal(swap.topBId,'a');
  assert.equal(swap.hairColorBId,undefined);
  assert.equal(transferPair(locks,'wardrobe','color').topBColorId,'red');
  assert.equal(transferPair(locks,'wardrobe','style').topBColorId,undefined);
});
