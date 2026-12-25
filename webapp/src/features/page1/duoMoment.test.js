import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls, normalizeLocks } from '../../lib/engine.js';
import { actions } from '../../lib/engine/duoActions.js';
import { DUO_FACE_PHOTOS, DUO_FIGURES, DUO_SCENE_USES, DUO_STORIES } from '../../data/duoMoments.js';
import { buildRestoreLocks } from '../saved-cards/cardCodec.js';
import { transitionPage1Locks } from './lockTransitions.js';
import { figureStage, figureThumb } from './duoFigure.js';
import * as Pair from './duoMoment.js';

const controls = getLockControls(), empty = createEmptyLocks(), seeded = seed => createSeededRandom('pair-' + seed);
const through = (previous, next, restoringSelection = false) => transitionPage1Locks({ previousLocks: previous, candidateLocks: next, lockControls: controls, activeLibrary: [], restoringSelection });
const start = seed => through(empty, Pair.followPair(empty, { ...empty, subjectCount: '2' }, { random: seeded(seed) }));
const texts = (locks, seed) => { const [prompt] = generatePrompts(1, locks, [], { random: seeded(seed) }); return ['grokPrompt', 'zImagePrompt', 'midjourneyPrompt', 'nanoBananaPrompt'].map(key => prompt[key]); };
const sound = locks => assert.deepEqual(Pair.pairProblems(Pair.readPair(locks)), []);
const real = (key, id) => { const option = controls.find(control => control.key === key).options.find(item => item.id === id); return option && option.zh !== '全無' ? option.zh : ''; };
const worn = locks => controls.filter(control => /^(specialOutfit|outfitPreset|dress|top|pants|skirt|outerwear|legwear|shoes)[AB]Id$/.test(control.key)).map(control => real(control.key, locks[control.key])).filter(Boolean);

test('every action has a figure and every scene its uses', () => {
  for (const { id } of actions) {
    assert.ok(DUO_FIGURES[id], id);
    for (const lead of ['A', 'B']) assert.doesNotMatch(JSON.stringify([figureThumb(id, lead), figureStage({ action: id, lead, framing: '' })]), /NaN|undefined/, id);
  }
  const scenes = controls.find(control => control.key === 'locationId').options.filter(option => option.zh !== '全無' && option.id && option.id !== 'random');
  assert.deepEqual(scenes.filter(option => !DUO_SCENE_USES[option.id]).map(option => option.zh), []);
  const faces = new Set(controls.find(control => control.key === 'expressionAId').options.map(option => option.id));
  assert.ok(Object.values(DUO_FACE_PHOTOS).every(id => faces.has(id)));
});

test('a draw always uses a two-person action, fits together and never reaches for the intimate options', () => {
  const drawn = new Set();
  let alike = 0;
  for (let seed = 0; seed < 150; seed++) {
    let locks = start(seed);
    for (const id of ['', 'action', 'people', 'scene', 'shot', 'all']) {
      if (id) {
        const outcome = Pair.drawPair(locks, id, seeded(seed + id));
        assert.ok(!outcome.error, outcome.error);
        locks = through(locks, outcome.locks);
      }
      sound(locks);
      assert.ok(locks.duoStudio.action);
      drawn.add(locks.duoStudio.action);
      for (const source of Pair.LEGACY_SOURCES) assert.equal(real(source.key, locks[source.key]), '', source.label);
      assert.doesNotMatch(worn(locks).join('｜'), /情趣|睡衣|內衣|比基尼|泳衣|束縛|膠帶|貼身連體|女僕|兔女郎|制服|Cosplay|吊帶襪|浴巾|胸貼/, 'seed ' + seed);
      if (locks.facialFeaturesAId === locks.facialFeaturesBId || locks.bodyTypeAId === locks.bodyTypeBId) alike++;
    }
  }
  const needy = actions.filter(({ id }) => DUO_FIGURES[id].need).map(({ id }) => id);
  assert.ok(needy.filter(id => drawn.has(id)).length > needy.length * .8, 'actions that need a kitchen or a bench come up too');
  assert.equal(alike, 0, 'the two never look alike by chance');
  assert.ok(drawn.size > 110, 'most actions come up: ' + drawn.size);
});

test('what the screen shows is what the prompt says', () => {
  for (let seed = 0; seed < 25; seed++) {
    const locks = start(seed);
    assert.equal(Pair.needsSettling(locks), false);
    assert.deepEqual(texts(locks, 'one'), texts(locks, 'two'), 'seed ' + seed);
  }
});

test('pins hold through every draw', () => {
  for (let seed = 0; seed < 40; seed++) {
    const locks = start(seed), before = Pair.readPair(locks);
    const pinned = ['scene', 'outfitA', 'personB'].reduce(Pair.togglePairPin, locks);
    const after = Pair.drawPair(pinned, 'all', seeded(seed)).locks;
    assert.equal(Pair.readPair(after).scene, before.scene);
    for (const key of Object.keys(locks).filter(name => /^(top|dress|shoes|pants|skirt|outfitPreset|specialOutfit)AId$|^(facialFeatures|hairstyle|bodyType)BId$/.test(name))) assert.equal(after[key], locks[key], key);
    sound(after);
  }
  const all = Pair.PAIR_PINS.reduce(Pair.togglePairPin, start(1));
  assert.ok(Pair.PAIR_ROLLS.every(({ id }) => !Pair.canRollPair(all, id)));
});

test('a choice takes along only what it must, and says so', () => {
  const locks = start(7);
  for (const { id } of actions) {
    const plan = Pair.planPair(locks, { action: id });
    assert.ok(plan, id);
    assert.deepEqual(Pair.pairProblems(plan.s), []);
    const outcome = Pair.pickPair(locks, { action: id }, id, { plan });
    assert.equal(outcome.locks.duoStudio.action, id);
    assert.equal(Boolean(outcome.note), plan.changed.length > 0, id + ' ' + outcome.note);
  }
  for (const story of DUO_STORIES) {
    const next = through(locks, Pair.pickStory(locks, story.id).locks);
    sound(next);
    assert.equal(Pair.storyOf(next)?.id, story.id);
  }
  for (const { id } of Pair.DUO_MATCHES) assert.equal(Pair.matchOf(through(locks, Pair.pickMatch(locks, id).locks)), id);
});

test('three takes keep people, clothes and place', () => {
  for (let seed = 0; seed < 40; seed++) {
    const { locks } = Pair.startPairBurst(start(seed), seeded(seed)), moments = Pair.pairMoments(locks);
    assert.equal(new Set(moments.map(moment => moment.duoStudio.action)).size, 3);
    for (const moment of moments) {
      sound(moment);
      for (const key of ['locationId', 'lightingId', 'framingId', 'topAId', 'dressBId', 'facialFeaturesAId']) assert.equal(moment[key], locks[key], key);
    }
    assert.deepEqual(normalizeLocks(locks).duoMoment.burst.map(take => take.action), moments.map(moment => moment.duoStudio.action));
    assert.equal(Pair.pairMoments(Pair.endPairBurst(locks)).length, 0);
  }
});

test('one person gets the open settings back, and the pair finds its own again', () => {
  const pair = start(3);
  const single = through(pair, Pair.followPair(pair, { ...pair, subjectCount: '1' }));
  for (const key of ['locationId', 'lightingId', 'framingId', 'orbitId', 'lensId', 'angleId', 'styleId', 'filmId', 'earringsId']) assert.equal(single[key] || '', empty[key] || '', key);
  const back = through(single, Pair.followPair(single, { ...single, subjectCount: '2' }));
  assert.deepEqual(texts(back, 'x'), texts(pair, 'x'));
});

test('a saved pair comes back word for word', () => {
  for (const extra of [{}, { duoPoseId: 'shopping-day' }, { duoStudio: { action: 'stand', faceA: 'smile' } }]) for (let seed = 0; seed < 12; seed++) {
    const [saved] = generatePrompts(1, { ...empty, subjectCount: '2', ...extra }, [], { random: seeded(seed) });
    const locks = through(empty, normalizeLocks(buildRestoreLocks(saved.selection, controls)), true);
    const restored = through(empty, Pair.followPair(empty, locks, { restoring: true, random: seeded('other') }), true);
    assert.deepEqual(texts(restored, 'a'), texts(locks, 'a'));
  }
});

test('stored extras are checked and stay out of the prompt', () => {
  const locks = start(5);
  const kept = normalizeLocks({ ...locks, duoMoment: { pins: ['scene', 'nope'], match: 'evil', burst: [{ action: 'x' }], filled: { styleId: '', 'a b': 1 }, junk: 1 } }).duoMoment;
  assert.deepEqual(kept, { pins: ['scene'], filled: { styleId: '' } });
  assert.equal(normalizeLocks({ ...locks, duoMoment: 'x' }).duoMoment, undefined);
  const [prompt] = generatePrompts(1, Pair.togglePairPin(locks, 'scene'), [], { random: seeded(1) });
  assert.equal(Object.hasOwn(prompt.selection, 'duoMoment'), false);
  assert.equal(Object.hasOwn(createEmptyLocks(), 'duoMoment'), false);
});
