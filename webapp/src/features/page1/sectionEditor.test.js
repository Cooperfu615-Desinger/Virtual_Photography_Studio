import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, generatePrompts, getLockControls } from '../../lib/engine.js';
import { getSpecifiedAction } from '../../lib/engine/specifiedActions.js';
import { buildPage1ControlGroups } from './page1Selectors.js';
import { transitionPage1Locks } from './lockTransitions.js';
import { buildSection, overallPalette, rowForKey, STANDING } from './sectionEditor.js';

const controls = getLockControls([]);
const control = key => controls.find(item => item.key === key);
const none = key => control(key).options.find(item => item.zh === '全無').id;
const first = (key, index = 0) => control(key).options.filter(item => item.zh !== '全無' && item.id !== 'random' && !item.random)[index].id;
const start = patch => ({ ...createEmptyLocks(), ...patch });
const settle = (previous, change) => transitionPage1Locks({ previousLocks: previous, candidateLocks: change(previous), lockControls: controls, activeLibrary: [] });
const context = (locks, patch = {}) => ({ controls, locks, role: '', duo: locks.subjectCount === '2', defaults: createEmptyLocks(), dedicated: '',
  action: getSpecifiedAction(locks, { cameraControls: controls }), fixed: null, field: key => ({ control: control(key), value: locks[key], disabled: false }), ...patch });
const build = (section, locks, patch) => buildSection(section, context(locks, patch));
const listed = model => model.listed.map(row => row.id + ':' + row.state);
const pick = (section, locks, cat, id, patch) => {
  const plan = build(section, locks, patch).cats.find(item => item.id === cat).pick(id);
  return { ...plan, locks: settle(locks, plan.apply || (value => value)) };
};
const worn = locks => {
  const chosen = generatePrompts(1, locks, [])[0].selection, role = locks.subjectCount === '2' ? 'A' : '';
  return ['specialOutfit', 'outfitPreset', 'dress', 'top', 'pants', 'skirt'].filter(name => {
    const key = name + role + 'Id', item = control(key).options.find(option => option.id === chosen[key]);
    return item && item.zh !== '全無' && item.id !== 'none';
  });
};
const draws = locks => new Set(Array.from({ length: 25 }, () => worn(locks)).flat());

test('photography artwork keeps the single and duo style pool, explicit none, random and paused picks', () => {
  const key = 'styleId', field = control(key);
  const ids = field.options.filter(item => item.id !== 'style-none').map(item => item.id);
  for (const subjectCount of ['1', '2']) {
    const locks = start({ subjectCount });
    const editor = (value, disabled = false) => build('photography', { ...locks, styleId: value }, {
      captured: disabled, camera: { groups: [{ id: 'look', actionKeys: [key], fields: [{ control: field, value, disabled }] }] },
    });
    const cat = editor('').cats.find(entry => entry.id === key);
    assert.equal(cat.text, false);
    assert.deepEqual(cat.items.map(item => item.id), ids);
    for (const id of ids) {
      const picked = cat.pick(id).apply(locks);
      assert.equal(picked.styleId, id);
      const row = editor(id).rows.find(entry => entry.id === key);
      assert.equal(row.item.id, id);
      assert.equal(row.remove(picked).styleId, 'style-none');
      assert.equal(row.random(picked).styleId, '');
    }
    const paused = editor(ids[0], true).rows.find(entry => entry.id === key);
    assert.equal(paused.state, 'paused');
    assert.equal(paused.item.id, ids[0]);
  }
});

test('the default wardrobe is one drawn look, as the generator draws it', () => {
  const single = start(), duo = start({ subjectCount: '2' });
  assert.deepEqual(listed(build('wardrobe', single)), ['whole:random', 'outerwear:random', 'legwear:random', 'shoes:random']);
  assert.deepEqual(listed(build('wardrobe', duo, { role: 'A' })), ['whole:random', 'outerwear:random', 'legwear:random', 'shoes:random']);
  assert.equal(draws(single).has('pants'), false);
  assert.deepEqual([...draws(duo)], ['dress']);
});

test('every wardrobe entry marked as worn or drawn is what generation uses', () => {
  for (const role of ['', 'A']) {
    const base = start({ subjectCount: role ? '2' : '1' });
    for (const [cat, key, expected] of [['special', 'specialOutfit', 'specialOutfit'], ['preset', 'outfitPreset', 'outfitPreset'], ['dress', 'dress', 'dress'], ['top', 'top', 'top'], ['bottom', 'pants', 'pants'], ['bottom', 'skirt', 'skirt']]) {
      const next = pick('wardrobe', base, cat, build('wardrobe', base, { role }).cats.find(item => item.id === cat).items.find(item => control(key + role + 'Id').options.some(option => option.id === item.id)).id, { role }).locks;
      assert.equal(build('wardrobe', next, { role }).rows.find(row => row.id === cat).state, 'on', cat + role);
      assert.ok(draws(next).has(expected), cat + role);
      if (['special', 'preset', 'dress'].includes(cat)) assert.deepEqual(listed(build('wardrobe', next, { role })).filter(row => /^(special|preset|dress|top|bottom|whole)/.test(row)), [cat + ':on']);
    }
  }
});

test('a pick names only the chosen items it removes, and frees the other half', () => {
  const dressed = pick('wardrobe', start(), 'dress', first('dressId')).locks;
  const plan = pick('wardrobe', dressed, 'top', first('topId'));
  assert.match(plan.ask, /會拿掉「連身：/);
  assert.deepEqual(listed(build('wardrobe', plan.locks)).slice(0, 2), ['top:on', 'bottom:random']);
  assert.equal(pick('wardrobe', start(), 'top', first('topId')).ask, '');
  const special = pick('wardrobe', start(), 'special', build('wardrobe', start()).cats[0].items[0].id).locks;
  const coat = pick('wardrobe', special, 'outerwear', first('outerwearId'));
  assert.ok(coat.ask);
  assert.deepEqual(listed(build('wardrobe', coat.locks)), ['whole:random', 'outerwear:on', 'legwear:random', 'shoes:random']);
});

test('trousers and skirts share one entry and can be drawn apart', () => {
  const skirt = pick('wardrobe', start(), 'bottom', first('skirtId')).locks;
  const trousers = pick('wardrobe', skirt, 'bottom', first('pantsId')).locks;
  assert.equal(trousers.skirtId, none('skirtId'));
  const drawn = pick('wardrobe', trousers, 'bottom', '@skirt').locks;
  assert.deepEqual([drawn.pantsId, drawn.skirtId], [none('pantsId'), '']);
  assert.ok(draws(drawn).has('skirt') && !draws(drawn).has('pants'));
});

test('the overall palette follows what is worn', () => {
  assert.equal(overallPalette(context(start())), null);
  assert.equal(overallPalette(context(pick('wardrobe', start(), 'top', first('topId')).locks)), 'topBottomPaletteId');
  assert.equal(overallPalette(context(pick('wardrobe', start(), 'dress', first('dressId')).locks)), 'completeLookPaletteId');
});

test('one scene at a time: each kind replaces the others without asking', () => {
  let locks = start();
  const fixed = first('fixedCompositionSetId'), model = build('scene', locks);
  assert.deepEqual(model.cats.slice(0, 5).map(cat => cat.label), ['室內', '戶外', '其他場景', '固定構圖場景', '場景建模']);
  assert.equal(model.cats.slice(0, 3).reduce((sum, cat) => sum + cat.items.length, 0), control('locationId').options.filter(item => item.zh !== '全無').length);
  const inside = model.cats[0].items[0].id;
  locks = pick('scene', locks, 'indoor', inside).locks;
  const swap = pick('scene', locks, 'fixed', fixed);
  assert.equal(swap.ask, undefined);
  assert.deepEqual([swap.locks.locationId, swap.locks.fixedCompositionSetId], ['', fixed]);
  locks = settle(swap.locks, previous => ({ ...previous, importedWorldSceneMode: 'none' }));
  locks = pick('scene', locks, 'outdoor', '@outdoor').locks;
  assert.deepEqual([locks.fixedCompositionSetId, locks.locationId, locks.sceneAttributeId], ['none', '', 'outdoor']);
  // The outdoor pool also owns open-air places filed under 其他; it never goes indoors.
  const generated = generatePrompts(1, locks, [])[0].selection;
  const drawn = control('locationId').options.find(item => item.id === generated.locationId);
  assert.match(drawn.zh, /^(戶外|其他)：/);
  // The fixed composition emptied the camera choices it owns; they are drawn again now.
  assert.equal(swap.locks.framingId, none('framingId'));
  assert.deepEqual([locks.framingId, locks.lensId, locks.opticalEffectId], ['', '', '']);
  // An angle the person removed is not the composition's to reopen.
  const plain = control('fixedCompositionSetId').options.find(item => item.allowsCameraVariation !== false && item.zh !== '全無').id;
  const flat = pick('scene', start({ angleId: none('angleId') }), 'fixed', plain).locks;
  assert.equal(pick('scene', flat, 'indoor', inside).locks.angleId, none('angleId'));
  // A specific place from another kind must survive the kind that was drawn before.
  locks = pick('scene', locks, 'indoor', inside).locks;
  assert.deepEqual([locks.locationId, locks.sceneAttributeId], [inside, '']);
  const imported = { ...locks, locationId: '', importedWorldSceneMode: 'architecture', importedWorldSceneLabel: '巴黎', importedWorldSceneArchitectureText: 'x' };
  assert.equal(build('scene', imported).rows[0].name, '巴黎');
  assert.equal(pick('scene', imported, 'outdoor', '@outdoor').locks.importedWorldSceneMode, 'none');
  const removed = settle(swap.locks, build('scene', swap.locks).rows[0].remove);
  assert.equal(build('scene', removed).rows[0].state, 'off');
});

test('an outdoor wall shows its text in the chosen colour, as generation writes it', () => {
  const wall = 'locations:城市與社群感-urban-social-snapshots:painted-brick-wall';
  const text = locks => build('scene', locks).rows.find(row => row.id === 'scene').item.en;
  const plain = start({ locationId: wall }), painted = start({ locationId: wall, wallColorId: 'terracotta' });
  assert.equal(text(plain), control('locationId').options.find(item => item.id === wall).en);
  assert.match(text(painted), /^painted exterior brick wall in terracotta red,/);
  const { grokPrompt } = generatePrompts(1, painted, [])[0];
  assert.ok(grokPrompt.toLowerCase().includes(text(painted).split(',')[0]));
});

test('a card or a special character pauses person and clothes without deleting them', () => {
  const card = first('characterProfileId'), body = first('bodyTypeId'), top = first('topId');
  const before = settle(start({ bodyTypeId: body }), previous => pick('wardrobe', previous, 'top', top).locks);
  const locks = pick('character', before, 'characterProfileId', card).locks;
  const person = build('character', locks, { dedicated: 'card' });
  assert.equal(person.rows.find(row => row.id === 'bodyTypeId').state, 'paused');
  assert.equal(locks.bodyTypeId, body);
  assert.equal(build('wardrobe', locks, { dedicated: 'card' }).rows.find(row => row.id === 'top').reason, '由角色卡決定');
  const swap = pick('character', locks, 'specialSubjectId', 'female-android', { dedicated: 'card' });
  assert.match(swap.ask, /會拿掉/);
  assert.deepEqual([swap.locks.characterProfileId, swap.locks.specialSubjectId], ['none', 'female-android']);
  const hair = build('character', { ...swap.locks, hairstyleId: first('hairstyleId') }, { dedicated: 'android' });
  assert.equal(hair.rows.find(row => row.id === 'hairstyleId').state, 'on');
});

test('a gesture without a pose offers the standing pose, and locks refuse a pick', () => {
  const gesture = build('pose', start()).cats.find(cat => cat.id === 'gesture');
  const free = gesture.items.filter(item => !item.reason);
  assert.ok(free.length > 80);
  for (const item of free) {
    const plan = pick('pose', start(), 'gesture', item.id);
    assert.match(plan.ask, /自然站姿/);
    assert.equal(plan.locks.specifiedActionId, STANDING, item.zh);
    const row = build('pose', plan.locks).rows.find(entry => entry.id === 'gesture');
    assert.equal(row.state + ':' + row.name, 'on:' + item.zh);
  }
  const held = settle(start(), build('pose', start()).cats.find(cat => cat.id === 'prop').pick(build('pose', start()).cats.find(cat => cat.id === 'prop').items[0].id).apply);
  const locked = settle(held, build('pose', held).rows.find(row => row.id === 'prop').lock);
  assert.match(build('pose', locked).cats.find(cat => cat.id === 'prop').pick('@random').blocked, /已鎖定/);
  const kept = settle(locked, build('pose', locked).bulk[1].apply);
  assert.deepEqual(listed(build('pose', kept)), ['prop:on']);
});

test('expression, head and gaze picks land in their own entry', () => {
  for (const id of ['expression', 'head', 'gaze']) {
    const cat = build('pose', start()).cats.find(entry => entry.id === id);
    const item = cat.items.find(entry => !entry.reason);
    const locks = pick('pose', start(), id, item.id).locks;
    const model = build('pose', locks);
    assert.equal(model.rows.find(row => row.id === id).state, 'on', id);
    assert.equal(model.cats.find(entry => entry.id === id).value, item.id, id);
  }
});

test('two people keep separate parts and share one paired action', () => {
  const locks = start({ subjectCount: '2' });
  const next = pick('pose', locks, 'duoAction', 'hug', { role: 'A' }).locks;
  assert.equal(next.duoStudio.action, 'hug');
  for (const role of ['A', 'B']) assert.equal(build('pose', next, { role }).rows[0].name, '側面環抱');
  const prop = build('pose', locks, { role: 'B' }).cats.find(cat => cat.id === 'prop').items.find(item => !item.reason).id;
  const held = pick('pose', locks, 'prop', prop, { role: 'B' }).locks;
  assert.equal(build('pose', held, { role: 'A' }).rows.find(row => row.id === 'prop').state, 'off');
  assert.equal(build('pose', held, { role: 'B' }).rows.find(row => row.id === 'prop').state, 'on');
});

test('old field keys still find their entry', () => {
  const groups = buildPage1ControlGroups({ lockControls: controls, locks: start(), sceneDependentOptions: { locationOptions: control('locationId').options, lightingOptions: control('lightingId').options, lightDirectionOptions: control('lightDirectionId').options } });
  assert.ok(groups.wardrobeLockControls.length);
  const wardrobe = build('wardrobe', start());
  assert.deepEqual(['skirtId', 'pantsId', 'specialOutfitId', 'shoesId'].map(key => rowForKey(wardrobe, key)), ['bottom', 'bottom', 'special', 'shoes']);
  assert.equal(rowForKey(build('scene', start()), 'location'), 'scene');
  assert.equal(rowForKey(build('pose', start()), 'gaze'), 'gaze');
  assert.equal(rowForKey(wardrobe, 'framingId'), '');
});

test('gesture detail copies the selected hand surface, not the generic gesture description', () => {
  const locks = start({ specifiedActionId: STANDING, performance: { version: 2, single: {
    gesture: { id: 'gesture-v2-b05', hand: 'right', cheekSide: 'palm' },
  } } });
  const detail = value => build('pose', value).rows.find(r => r.id === 'gesture');
  assert.match(detail(locks).item.en, /right palm resting flat/);
  assert.equal(detail(locks).name, '掌心貼臉頰');
  const old = structuredClone(locks);
  delete old.performance.single.gesture.cheekSide;
  assert.match(detail(old).item.en, /back of her right hand/);
  assert.equal(detail(old).name, '手背貼臉頰');
});

test('gesture detail and gallery agree on the current picture without leaking variants to other options', () => {
  for (const [id, variant, expected] of [
    ['gesture-v2-b05', {cheekSide:'palm'}, '掌心貼臉頰'],
    ['gesture-v2-b05', {cheekSide:'back'}, '手背貼臉頰'],
    ['gesture-v2-f01', {count:'both'}],
    ['gesture-v2-f01', {count:'one'}],
  ]) {
    const locks = start({specifiedActionId:STANDING, performance:{version:2, single:{gesture:{id, ...variant}}}});
    const pose = build('pose',locks);
    const detail = pose.rows.find(row=>row.id==='gesture').item;
    const items = pose.cats.find(cat=>cat.id==='gesture').items;
    const selected = items.find(item=>item.id===id);
    const field = Object.keys(variant)[0];
    assert.equal(detail[field],variant[field]);
    assert.equal(selected[field],variant[field]);
    assert.equal(detail.image,selected.image);
    if (expected) assert.equal(selected.zh,expected);
    assert.ok(items.filter(item=>item.id!==id).every(item=>item[field]===undefined));
  }
});
