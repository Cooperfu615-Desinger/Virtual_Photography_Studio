import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyLocks, createSeededRandom, getLockControls } from '../../lib/engine.js';
import { transitionPage1Locks } from './lockTransitions.js';
import { followPair, pickMatch } from './duoMoment.js';
import { ACCESSORY_TABS, accessoriesOf, copyOutfit, garmentOf, mainsOf, matchOutfits, sharedAccessories, swapOutfits, wearAccessory, wornKeys } from './duoOutfit.js';
import { offered, readAccessories } from './wornAccessories.js';

const controls = getLockControls(), empty = createEmptyLocks(), seeded = seed => createSeededRandom('wear-' + seed);
const through = (previous, next) => transitionPage1Locks({ previousLocks: previous, candidateLocks: next, lockControls: controls, activeLibrary: [] });
const start = seed => through(empty, followPair(empty, { ...empty, subjectCount: '2' }, { random: seeded(seed) }));
const clothes = (locks, role) => wornKeys(role).map(key => locks[key]);

test('both people are always fully dressed, and the workspace keeps it as it was chosen', () => {
  for (let seed = 0; seed < 150; seed++) {
    const locks = start(seed);
    for (const role of ['A', 'B']) {
      const mains = mainsOf(locks, role);
      assert.ok(mains.length === 1 && ['special', 'preset', 'dress'].includes(mains[0]) || mains.join() === 'top,bottom', seed + ' ' + mains);
      assert.ok(mains.includes('special') || garmentOf(locks, role, 'shoes'), seed + ' has shoes');
    }
    const again = through(locks, { ...locks });
    for (const role of ['A', 'B']) assert.deepEqual(clothes(again, role), clothes(locks, role));
  }
});

test('swapping twice changes nothing, copying makes them the same', () => {
  for (let seed = 0; seed < 40; seed++) {
    const locks = start(seed), swapped = through(locks, swapOutfits(locks));
    assert.deepEqual(clothes(swapped, 'A').map((_, i) => swapped[wornKeys('A')[i]]), wornKeys('B').map(key => locks[key]));
    assert.deepEqual(clothes(through(swapped, swapOutfits(swapped)), 'B'), clothes(locks, 'B'));
    const copied = copyOutfit(locks, 'A', 'B');
    assert.deepEqual(clothes(copied, 'B'), clothes(locks, 'A'));
  }
});

test('a match survives the workspace rules', () => {
  for (let seed = 0; seed < 40; seed++) for (const id of ['tone', 'bw', 'style', 'same']) {
    const locks = start(seed), picked = pickMatch(locks, id, seeded(seed));
    assert.ok(!picked.error, id);
    assert.deepEqual(clothes(through(locks, picked.locks), 'B'), clothes(picked.locks, 'B'), seed + id);
  }
  assert.equal(typeof matchOutfits, 'function');
});

test('every accessory tab puts its piece on the right person only', () => {
  let locks = start(2);
  for (const role of ['A', 'B']) for (const { id, slots } of ACCESSORY_TABS) {
    const catalog = accessoriesOf(role), item = slots.flatMap(slot => offered(catalog, slot))[0], other = clothes(locks, role === 'A' ? 'B' : 'A');
    const base = mainsOf(locks, role).includes('special') ? pickMatch(locks, 'bw', seeded(1)).locks : locks;
    const next = wearAccessory(base, role, item.id, slots);
    assert.ok(readAccessories(catalog, next).worn.some(piece => piece.id === item.id && slots.includes(piece.slot)), role + id);
    if (base === locks) assert.deepEqual(clothes(next, role === 'A' ? 'B' : 'A'), other);
    locks = next;
  }
});

test('an accessory both wore together stays until one of them gets a choice of their own', () => {
  const earring = controls.find(control => control.key === 'earringsId').options.find(option => option.id && option.id !== 'random' && option.zh !== '全無');
  const locks = followPair(null, { ...empty, subjectCount: '2', earringsId: earring.id }, { restoring: true, random: seeded(4) });
  assert.deepEqual(sharedAccessories(locks).map(option => option.id), [earring.id]);
  const catalog = accessoriesOf('A');
  assert.equal(sharedAccessories(wearAccessory(locks, 'A', offered(catalog, 'eyewear')[0].id, ['eyewear'])).length, 0);
});
