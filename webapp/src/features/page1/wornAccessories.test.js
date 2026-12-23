import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyLocks, generatePrompts, getLockControls } from '../../lib/engine.js';
import { applyJewelryPanelAction } from '../../lib/engine/jewelryState.js';
import { blocksHeadWornAudio, isHeadWornAudio, prepareAccessoryControl } from '../../lib/engine/accessoryPolicy.js';
import * as W from './wornAccessories.js';

const controls = getLockControls();
const catalogs = Object.fromEntries(['', 'A', 'B'].map(role => [role, W.accessoryCatalog(controls, controls, role)]));
const C = catalogs[''];
const empty = W.clearUnlocked(C, createEmptyLocks());
const id = (slot, zh) => C.styles[slot].find(item => item.zh === zh)?.id ?? assert.fail(slot + ' ' + zh);
const model = (locks, catalog = C) => W.readAccessories(catalog, locks);
const slots = locks => model(locks).worn.map(piece => piece.slot);
const add = (locks, style, only) => W.wear(C, locks, W.planWear(model(locks), style, only));
const multi = C.styles.neck2.find(item => item.occupies?.length === 2 && !item.hidden);
const single = slot => C.styles[slot].filter(item => !item.occupies && item.slots.length === 1 && !item.hidden);
const both = C.styles.neck2.find(item => item.slots.length > 1);

test('undecided places are not presented as worn or as empty', () => {
  const start = model(createEmptyLocks());
  assert.equal(start.worn.length, 0);
  assert.deepEqual(start.open.map(piece => piece.slot), ['headAccessory', 'eyewear', 'left', 'neck1', 'belt']);
  const cleared = model(empty);
  assert.equal(cleared.worn.length + cleared.open.length, 0);
  assert.equal(model(W.leaveOpen(C, empty)).open.length, 7);
  const drawn = W.readAccessories(C, createEmptyLocks(), { earringsId: C.styles.left[0].id });
  assert.equal(drawn.open.find(piece => piece.slot === 'left').drawn.id, C.styles.left[0].id);
});

test('a style goes to its own free place, and a clash asks first', () => {
  let locks = add(empty, both.id);
  assert.deepEqual(slots(locks), [both.slots[0]]);
  locks = add(locks, single(both.slots[1])[0].id);
  assert.deepEqual(slots(locks), both.slots.slice(0, 2));
  const plan = W.planWear(model(locks), multi.id);
  assert.ok(plan.ask);
  assert.ok(plan.drop.length);
  assert.deepEqual(slots(W.wear(C, locks, plan)).filter(slot => multi.occupies.includes(slot)), [multi.slots[0]]);
  const locked = plan.drop.reduce((next, slot) => W.toggleLock(C, next, slot), locks);
  const blocked = W.planWear(model(locked), multi.id);
  assert.deepEqual(blocked.locked, blocked.drop);
  assert.equal(W.wear(C, locked, blocked), locked);
});

test('covering, piercing, hat and headphone rules match the existing policy', () => {
  const mask = C.styles.faceCovering[0].id, nose = C.styles.nosePiercing[0].id, hat = id('headAccessory', '棒球帽');
  const cups = C.styles.headphones.find(item => isHeadWornAudio(item)).id;
  assert.deepEqual(W.planWear(model(add(empty, nose)), mask).drop, ['nosePiercing']);
  assert.deepEqual(W.planWear(model(add(empty, mask)), nose).drop, ['faceCovering']);
  for (const [slot, other] of [['headAccessory', cups], ['headphones', hat]]) {
    const locks = add(empty, other);
    const prepared = prepareAccessoryControl(C.plain[slot].control, locks);
    for (const item of C.styles[slot]) {
      const blocked = prepared.options.find(option => option.id === item.id).disabled;
      assert.equal(W.planWear(model(locks), item.id).ask, Boolean(blocked), item.zh);
    }
  }
  for (const item of C.styles.headAccessory) assert.equal(blocksHeadWornAudio(item.id), blocksHeadWornAudio(item.zh), item.zh);
});

test('ear modes keep both sides and never lose a choice', () => {
  const [a, b] = C.styles.left;
  let locks = add(empty, a.id);
  assert.equal(W.earMode(model(locks)), 'same');
  assert.deepEqual(locks.jewelry.single.right, locks.jewelry.single.left);
  locks = W.setEars(C, locks, 'left', 'both');
  locks = W.wear(C, locks, W.planChange(model(locks), 'right', b.id));
  assert.deepEqual(model(locks).worn.map(piece => piece.id), [a.id, b.id]);
  locks = W.setEars(C, locks, 'left', 'swap');
  assert.deepEqual(model(locks).worn.map(piece => piece.id), [b.id, a.id]);
  locks = W.setEars(C, locks, 'right', 'right');
  assert.equal(W.earMode(model(locks)), 'right');
  assert.deepEqual(slots(locks), ['right']);
  locks = W.setEars(C, locks, 'right', 'same');
  assert.deepEqual(model(locks).worn.map(piece => [piece.slot, piece.id]), [['left', a.id]]);
  assert.equal(model(W.takeOff(C, locks, 'left')).worn.length, 0);
});

test('overall colour reaches following pieces, not separate ones', () => {
  let locks = add(add(empty, C.styles.left[0].id), C.styles.waist[0].id);
  locks = W.setOwn(C, locks, 'waist', true);
  assert.equal(locks.jewelry.single.waist.metal, 'original');
  locks = W.setOverall(C, locks, 'metal', 'gold');
  assert.equal(locks.jewelry.single.left.metal, 'shared');
  assert.equal(locks.jewelry.single.waist.metal, 'original');
  assert.deepEqual(model(locks).worn.map(piece => piece.own), [false, true]);
  locks = W.setOwn(C, locks, 'waist', false);
  assert.equal(locks.jewelry.single.waist.metal, 'shared');
  locks = W.setOwn(C, locks, 'waist', true);
  assert.equal(locks.jewelry.single.waist.metal, 'gold');
  // A style from an old single lock follows once the overall look is set.
  const old = W.setOverall(C, { ...empty, neckAccessoryId: single('neck2')[0].id }, 'metal', 'silver');
  assert.equal(old.jewelry.single.neck2.metal, 'shared');
});

test('a new material brings its settings from the overall look', () => {
  const item = Object.values(C.styles).flat().find(style => style.materials?.includes('pearl') && style.materials.includes('gem'));
  let locks = W.setOwn(C, add(empty, item.id), item.slots[0], true);
  locks = W.setOverall(C, locks, 'gem', 'ruby');
  locks = W.setField(C, locks, item.slots[0], 'material', 'gem');
  assert.equal(locks.jewelry.single[item.slots[0]].gem, 'ruby');
});

test('one lock protects the whole piece, including older field locks', () => {
  const style = single('neck2')[0].id;
  const old = { ...empty, jewelry: { single: { neck1: { id: 'none' }, neck2: { id: style, metal: 'gold', locked: ['metal'] }, neck3: { id: 'none' } } } };
  assert.equal(model(old).worn[0].locked, true);
  for (const act of [W.clearUnlocked, W.randomizeUnlocked]) assert.deepEqual(act(C, old).jewelry.single.neck2.id, style);
  assert.equal(W.takeOff(C, old, 'neck2'), old);
  assert.deepEqual(W.setField(C, old, 'neck2', 'metal', 'silver').jewelry.single.neck2.metal, 'gold');
  const free = W.toggleLock(C, old, 'neck2');
  assert.deepEqual(free.jewelry.single.neck2.locked, []);
  const again = W.toggleLock(C, free, 'neck2');
  assert.deepEqual(again.jewelry.single.neck2.locked, ['id']);
  const all = applyJewelryPanelAction(again, ['neckAccessoryId'], true);
  assert.equal(all.jewelry.single.neck2.id, style);
});

test('older ear data without a pair mark reads the way it is generated', () => {
  const [a, b] = C.styles.left.map(item => ({ id: item.id }));
  const read = single => W.earMode(model({ ...empty, jewelry: { single } }));
  assert.equal(read({ left: a, right: a }), 'same');
  assert.equal(read({ left: a, right: b }), 'both');
  assert.equal(read({ left: a }), 'left');
  assert.equal(read({ right: a }), 'right');
});

test('random and clear touch only what is not locked', () => {
  let locks = add(add(add(empty, C.styles.left[0].id), C.styles.belt[0].id), id('headAccessory', '棒球帽'));
  locks = add(locks, C.styles.nosePiercing[0].id);
  locks = W.toggleLock(C, locks, 'belt');
  const random = W.randomizeUnlocked(C, locks);
  assert.equal(random.jewelry.single.left.id, 'random');
  assert.equal(random.jewelry.single.belt.id, C.styles.belt[0].id);
  assert.equal(random.headAccessoryId, '');
  assert.equal(random.nosePiercingId, locks.nosePiercingId);
  const cleared = W.clearUnlocked(C, locks);
  assert.deepEqual(slots(cleared), ['belt']);
});

test('moving swaps only pieces that both fit', () => {
  let locks = add(empty, both.id);
  const [from, to] = both.slots;
  assert.deepEqual(slots(W.move(C, locks, from, to)), [to]);
  const stuck = single(to)[0];
  locks = add(locks, stuck.id, to);
  assert.equal(W.places(model(locks), from).find(place => place.slot === to).allowed, false);
  assert.equal(W.move(C, locks, from, to), locks);
});

test('each wearer edits only their own accessories', () => {
  const B = catalogs.B;
  const start = W.wear(catalogs.A, { ...createEmptyLocks(), subjectCount: '2' }, W.planWear(model(createEmptyLocks(), catalogs.A), catalogs.A.styles.left[0].id));
  const next = W.setOverall(B, W.wear(B, start, W.planWear(model(start, B), B.styles.waist[0].id)), 'metal', 'gold');
  assert.deepEqual(next.jewelry.A, start.jewelry.A);
  assert.equal(next.jewelry.single, undefined);
  assert.equal(B.styles.nosePiercing, undefined);
});

function seeded(seed) { let n = seed; return () => { n = n * 16807 % 2147483647; return n / 2147483647; }; }

test('any sequence of edits stays consistent and storable', () => {
  const random = seeded(7), pick = list => list[Math.floor(random() * list.length)];
  for (const role of ['', 'A']) {
    const catalog = catalogs[role];
    let locks = createEmptyLocks();
    for (let step = 0; step < 1500; step += 1) {
      const now = model(locks, catalog), piece = pick(now.worn), slot = piece?.slot;
      const held = now.worn.filter(entry => entry.locked);
      const style = pick(W.offered(catalog, pick(Object.keys(catalog.styles))));
      const act = pick(['wear', 'wear', 'wear', 'change', 'lock', 'off', 'random', 'clear', 'ears', 'move', 'own', 'all', 'field', 'pair']);
      if (act === 'wear') locks = W.wear(catalog, locks, W.planWear(now, style.id));
      else if (act === 'pair') locks = W.wearPair(catalog, locks, { left: pick(catalog.styles.left).id, right: pick(catalog.styles.left).id });
      else if (act === 'all') locks = W.setOverall(catalog, locks, pick(W.SHARED_FIELDS), pick(['original', 'random']));
      else if (act === 'random' && step % 5 === 0) locks = W.randomizeUnlocked(catalog, locks);
      else if (act === 'clear' && step % 7 === 0) locks = W.clearUnlocked(catalog, locks);
      else if (!piece) continue;
      else if (act === 'change') locks = W.wear(catalog, locks, W.planChange(now, slot, pick(W.offered(catalog, slot === 'right' ? 'left' : slot)).id));
      else if (act === 'lock') locks = W.toggleLock(catalog, locks, slot);
      else if (act === 'off') locks = W.takeOff(catalog, locks, slot);
      else if (act === 'ears') locks = W.setEars(catalog, locks, slot, pick(['same', 'left', 'right', 'both', 'swap', 'copy']));
      else if (act === 'move') { const to = pick(W.places(now, slot)); if (to) locks = W.move(catalog, locks, slot, to.slot); }
      else if (act === 'own') locks = W.setOwn(catalog, locks, slot, random() < 0.5);
      else if (act === 'field') { const field = pick(piece.special); if (field) locks = W.setField(catalog, locks, slot, field, pick(W.fieldOptions(catalog, piece, field)).id); }
      const after = model(locks, catalog), taken = after.worn.flatMap(entry => entry.covers);
      assert.equal(new Set(taken).size, taken.length, act + ' overlaps');
      if (act !== 'lock') for (const entry of held) {
        const still = W.pieceAt(after, entry.slot);
        assert.ok(still?.locked && still.id === entry.id, act + ' changed a locked piece');
        for (const [key, value] of Object.entries(entry.value)) assert.deepEqual(still.value[key], value, act + ' ' + key);
      }
      assert.deepEqual(JSON.parse(JSON.stringify(locks.jewelry || {})), locks.jewelry || {});
    }
  }
});

test('what the list shows as worn is what generation receives', t => {
  const random = seeded(11);
  t.mock.method(Math, 'random', random);
  const pick = list => list[Math.floor(random() * list.length)];
  for (let round = 0; round < 25; round += 1) {
    let locks = empty;
    for (const slot of ['left', 'neck2', 'belt', 'waist', 'navel', 'eyewear']) {
      const plan = W.planWear(model(locks), pick(W.offered(C, slot)).id);
      if (!plan.ask) locks = W.wear(C, locks, plan);
    }
    const [prompt] = generatePrompts(1, locks);
    for (const piece of model(locks).worn) {
      const got = piece.kind === 'jewelry' ? prompt.selection.jewelry.single[piece.slot].id : prompt.selection[piece.slot + 'Id'];
      assert.equal(got, piece.id);
    }
  }
});

test('the covered notice agrees with generated text', () => {
  const top = zh => controls.find(control => control.key === 'topId').options.find(option => option.zh === zh).id;
  const cups = C.styles.headphones.find(item => isHeadWornAudio(item)).id, neck = C.styles.headphones.find(item => /脖子/.test(item.zh)).id;
  const ears = add(empty, C.styles.left.find(item => item.zh === '珍珠耳釘').id), choker = add(empty, single('neck1')[0].id);
  const low = add(empty, single('neck2')[0].id);
  const cases = [
    [ears, 'left', false], [add(ears, cups), 'left', true], [add(ears, neck), 'left', false],
    [choker, 'neck1', false], [add(choker, neck), 'neck1', true], [add(low, neck), 'neck2', false],
    ...['高領針織上衣', '高領連身上衣', '維多利亞高領蕾絲襯衫'].map(zh => [{ ...choker, topId: top(zh) }, 'neck1', true]),
    [{ ...low, topId: top('高領針織上衣') }, 'neck2', false],
  ];
  const word = { left: /earring|stud/i, neck1: /choker|collar necklace|neck ring|metal collar/i, neck2: /chain|necklace/i };
  for (const [locks, slot, covered] of cases) {
    // A named low top: a random one could be a high collar.
    const [prompt] = generatePrompts(1, { ...locks, topId: locks.topId || top('短袖上衣'), dressId: 'none', outfitPresetId: 'none', specialOutfitId: 'none' });
    const item = C.styles[slot].find(style => style.id === W.pieceAt(model(locks), slot).id);
    const written = prompt.grokPrompt.includes(item.en.split(',')[0]) || (word[slot].test(prompt.grokPrompt) && prompt.grokPrompt.includes(item.en.split(/[ ,]/).slice(0, 3).join(' ')));
    assert.equal(Boolean(W.hiddenBy(model(locks), locks, slot)), covered, slot);
    assert.equal(written, !covered, slot + ' ' + item.zh + ' ' + locks.topId + ' ' + locks.headphonesId);
  }
});

test('two people: only places that can really appear are listed as undecided', () => {
  const A = catalogs.A, duo = { ...createEmptyLocks(), subjectCount: '2' };
  assert.deepEqual(model(duo, A).open, []);
  const pick = (key, none) => controls.find(control => control.key === key).options.find(option => option.id && (option.zh === '全無') === none).id;
  const cases = [duo, W.clearUnlocked(A, duo), W.setOverall(A, duo, 'metal', 'gold'), W.wear(A, duo, W.planWear(model(duo, A), A.styles.left[0].id)),
    ...['headAccessory', 'eyewear', 'earrings', 'neckAccessory', 'waistAccessory', 'headphones', 'faceCovering'].map(name => ({ ...duo, [name + 'BId']: pick(name + 'BId', true) })),
    ...['headphonesBId', 'faceCoveringBId'].map(key => ({ ...duo, [key]: '' })),
    ...['eyewearBColorId', 'eyewearBPlacementId', 'headAccessoryBColorId'].map(key => ({ ...duo, [key]: pick(key, false) }))];
  for (const locks of cases) {
    const listed = ['A', 'B'].some(role => model(locks, catalogs[role]).open.some(piece => piece.slot === 'headAccessory'));
    const drawn = generatePrompts(80, locks).some(prompt => ['A', 'B'].some(role =>
      catalogs[role].styles.headAccessory.some(item => item.id === prompt.selection['headAccessory' + role + 'Id'])));
    assert.equal(listed, drawn);
  }
  assert.deepEqual(model(W.leaveOpen(A, W.clearUnlocked(A, duo)), A).open.map(piece => piece.slot), ['headAccessory', 'headphones', 'faceCovering']);
  assert.equal(W.canRandom(A, 'eyewear'), false);
  assert.equal(W.canRandom(C, 'eyewear'), true);
  // Someone wears a hat; the undecided places of both people never reach the text.
  const hat = W.wear(A, duo, W.planWear(model(duo, A), A.styles.headAccessory[2].id));
  const silent = [...A.styles.eyewear, ...A.styles.left, ...A.groups.neckAccessory.catalog].map(item => item.en.split(',')[0]);
  for (const locks of [duo, hat]) for (const prompt of generatePrompts(60, locks)) {
    assert.equal(silent.find(text => prompt.grokPrompt.includes(text)), undefined);
  }
});

test('a complete garment lifts the high collar notice', () => {
  const A = catalogs.A, option = (key, zh) => controls.find(control => control.key === key).options.find(item => zh ? item.zh === zh : item.id && item.zh !== '全無').id;
  let locks = { ...createEmptyLocks(), subjectCount: '2', topAId: option('topAId', '高領針織上衣') };
  locks = W.wear(A, locks, W.planWear(model(locks, A), single('neck1')[0].id));
  assert.equal(W.hiddenBy(model(locks, A), locks, 'neck1'), '高領上衣');
  for (const key of ['dressAId', 'outfitPresetAId']) {
    const dressed = { ...locks, [key]: option(key) };
    assert.equal(W.hiddenBy(model(dressed, A), dressed, 'neck1'), '');
  }
});

test('older pieces without colour fields keep their look when others change', () => {
  const old = single('neck2')[0], person = { shared: { metal: 'gold' }, neck2: { id: old.id, locked: ['id'] } };
  const locks = { ...empty, neckAccessoryId: '', jewelry: { single: person } };
  const piece = W.pieceAt(model(locks), 'neck2');
  assert.equal(piece.own, true);
  assert.equal(piece.value.metal, 'original');
  const next = add(locks, single('neck3')[0].id);
  assert.deepEqual(next.jewelry.single.neck2, person.neck2);
  assert.equal(next.jewelry.single.neck3.metal, 'shared');
  // With no overall colour the two readings are the same, so it follows.
  assert.equal(W.pieceAt(model({ ...locks, jewelry: { single: { neck2: { id: old.id } } } }), 'neck2').own, false);
});

test('older locks on an empty place or an overall field still hold', () => {
  const locks = { ...empty, neckAccessoryId: '', jewelry: { single: { shared: { metal: 'silver', locked: ['metal'] }, neck1: { id: 'none', locked: ['id'] } } } };
  assert.deepEqual(model(locks).barred.map(piece => piece.label), ['貼頸']);
  const plan = W.planWear(model(locks), single('neck1')[0].id);
  assert.deepEqual(plan.locked, ['neck1']);
  assert.equal(W.wear(C, locks, plan), locks);
  assert.equal(W.wear(C, locks, { ...W.planWear(model(locks), 'random', 'neck1') }), locks);
  const freed = W.toggleLock(C, locks, 'neck1');
  assert.equal(model(freed).barred.length, 0);
  assert.deepEqual(slots(add(freed, single('neck1')[0].id)), ['neck1']);
  assert.equal(W.setOverall(C, locks, 'metal', 'gold'), locks);
  assert.equal(W.setOverall(C, W.unlockOverall(C, locks), 'metal', 'gold').jewelry.single.shared.metal, 'gold');
});

test('switching a plain accessory to random also drops its colour', () => {
  const hat = add(empty, C.styles.headAccessory[2].id);
  const colour = C.plain.headAccessory.extras[0];
  const red = W.setExtra(C, hat, colour, colour.options.find(option => option.zh !== '全無' && option.id).id);
  const next = W.wear(C, red, W.planChange(model(red), 'headAccessory', 'random'));
  assert.equal(next[colour.key], W.randomizeUnlocked(C, red)[colour.key]);
  assert.notEqual(next[colour.key], red[colour.key]);
});

test('one ear locked as empty stays so when the other piece comes off', () => {
  for (const [on, off] of [['left', 'right'], ['right', 'left']]) {
    const locks = { ...empty, earringsId: '', jewelry: { single: { pair: false, [on]: { id: C.styles.left[0].id }, [off]: { id: 'none', locked: ['id'] } } } };
    for (const next of [W.takeOff(C, locks, on), W.clearUnlocked(C, locks)]) {
      assert.deepEqual(model(next).barred.map(piece => piece.slot), [off]);
      assert.equal(model(next).worn.length, 0);
    }
  }
});

test('an older piece shown as standing apart ignores every overall setting until restyled', () => {
  const [first, second] = single('neck2');
  for (const locked of [[], ['id']]) {
    const locks = { ...empty, neckAccessoryId: '', jewelry: { single: { shared: { metal: 'gold' }, neck2: { id: first.id, locked } } } };
    const next = W.setOverall(C, locks, 'finish', 'matte');
    assert.equal(W.pieceAt(model(next), 'neck2').own, true);
    assert.notEqual(next.jewelry.single.neck2.finish, 'shared');
  }
  const plain = { ...empty, neckAccessoryId: '', jewelry: { single: { neck2: { id: first.id, locked: ['id'] } } } };
  assert.deepEqual(W.setOverall(C, plain, 'metal', 'gold').jewelry.single.neck2, plain.jewelry.single.neck2);
  const old = { ...empty, neckAccessoryId: '', jewelry: { single: { shared: { metal: 'gold' }, neck2: { id: first.id } } } };
  assert.equal(W.wear(C, old, W.planChange(model(old), 'neck2', second.id)).jewelry.single.neck2.metal, 'shared');
});
