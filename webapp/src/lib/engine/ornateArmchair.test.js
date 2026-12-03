import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLockControls, getSceneDependentOptions, normalizeLocks } from '../engine.js';
import { transitionPage1Locks } from '../../features/page1/lockTransitions.js';
import { buildMarkdownExport, buildRestoreLocks, deserializeFavoritePrompt, parseExportedMarkdownPrompt, serializeFavoritePrompt } from '../../features/saved-cards/cardCodec.js';
import { createSavedCardsArchive, parseSavedCardsArchive } from '../../features/saved-cards/savedCardArchive.js';
import { withGrokImagineForSave } from '../grokImagineResult.js';
import { indoorSeatingModel } from './indoorSeating.js';
import { seatFixture } from './indoorSeatFixtures.js';
import { SPECIFIED_ACTION_CONCRETE_OPTIONS } from './specifiedActions.js';

const controls = getLockControls();
const option = (key, name) => controls.find(control => control.key === key).options.find(item => item.zh === name);
const room = '室內：英倫復古窗邊房間';
const full = option('framingId', '全身鏡頭 (Full Body Shot)').id;
const medium = option('framingId', '中景鏡頭 (Medium Shot)').id;
const seat = 'ornate-velvet-armchair';
const phrase = 'in an ornate carved velvet armchair';
const seatedActions = SPECIFIED_ACTION_CONCRETE_OPTIONS.filter(action => action.baseId === 'sitting');
const isCatPose = name => name.startsWith('低坐貓群冷淡氛圍');

test('all sitting actions accept the armchair and share a single seated support across outputs', () => {
  assert.equal(seatedActions.length, 15);
  for (const action of seatedActions) {
    const ground = seatFixture(room, action.zh, full);
    const selected = seatFixture(room, action.zh, full, { indoorSeatId: seat });
    const model = indoorSeatingModel(selected.locks, option('locationId', room), controls);
    assert.equal(model.selectedId, seat, action.zh);
    assert.equal(model.mode, 'portable', action.zh);
    assert.deepEqual(selected.prompt.selection, { ...ground.prompt.selection, indoorSeatId: seat }, action.zh);
    assert.equal(selected.draws, ground.draws, action.zh);
    for (const card of selected.cards) {
      if (card.id === 'chest-up-portrait' && isCatPose(action.zh)) {
        assert.match(card.value, /She is seated with her torso slightly tilted/, action.zh);
        assert.doesNotMatch(card.value, /seated low|velvet armchair|small cats/, action.zh);
      } else if (['full-body-character', 'chest-up-portrait'].includes(card.id)) {
        assert.equal(card.value, ground.cards.find(item => item.id === card.id).value, action.zh + '/' + card.id);
      } else {
        assert.equal(card.value.split(phrase).length - 1, 1, action.zh + '/' + card.id);
        assert.doesNotMatch(card.value, /hips directly on the floor|sits low on the ground|sits with her hips on the ground/, action.zh);
      }
    }
  }
});

test('folded legs, palm support, knee hug and cats resolve against the armchair', () => {
  const cases = [
    ['折腿低坐・雙掌後撐', /both lower legs folded toward her left side.*both palms braced on the chair cushion/s],
    ['單腿屈起・單掌後撐', /right knee raised.*left palm braced on the chair cushion/s],
    ['低坐抱膝', /both knees close together.*both arms wrapping around her shins/s],
    ['低坐貓群冷淡氛圍', /several small cats resting or lingering near the feet of the armchair/],
    ['低坐貓群冷淡氛圍・角度可調', /several small cats resting or lingering near the feet of the armchair/],
  ];
  for (const [name, geometry] of cases) {
    const { cards } = seatFixture(room, name, full, { indoorSeatId: seat });
    assert.match(cards.find(card => card.id === 'gpt').value, geometry, name);
  }
  const base = seatFixture(room, '盤腿坐姿', medium);
  const selected = seatFixture(room, '盤腿坐姿', medium, { indoorSeatId: seat });
  for (const card of selected.cards) {
    if (card.id === 'grok-imagine') assert.ok(card.value.includes(phrase));
    else assert.equal(card.value, base.cards.find(item => item.id === card.id).value, card.id);
  }
});

test('every named indoor and outdoor location offers the manual armchair for all sitting actions', () => {
  const locations = ['indoor', 'outdoor'].flatMap(sceneAttributeId =>
    getSceneDependentOptions([], { subjectCount: '1', sceneAttributeId }).locationOptions
      .filter(location => location.zh !== '全無'));
  assert.ok(locations.some(location => location.zh === '戶外：白漆磚牆'));
  for (const location of locations) for (const action of seatedActions) {
    const locks = { subjectCount: '1', locationId: location.id, specifiedActionId: action.id };
    assert.equal(indoorSeatingModel(locks, location, controls)?.extraSeat?.id, seat, location.zh + '/' + action.zh);
    assert.equal(indoorSeatingModel({ ...locks, indoorSeatId: seat }, location, controls)?.mode, 'portable', location.zh);
  }
});

test('both cat poses keep the armchair in waist-up and place the cats by its feet in full outputs', () => {
  for (const action of seatedActions.filter(action => isCatPose(action.zh))) {
    for (const name of [room, '戶外：白漆磚牆', '其他：草地']) {
      const { cards } = seatFixture(name, action.zh, medium, { indoorSeatId: seat });
      for (const card of cards) {
        if (card.id === 'grok-imagine') {
          assert.ok(card.value.includes(phrase));
          assert.match(card.value, /small cats resting or lingering near the feet of the armchair/);
        } else if (['gpt', 'grok', 'ai', 'nano-banana-2.1'].includes(card.id)) {
          assert.ok(card.value.includes(phrase), name + '/' + action.zh + '/' + card.id);
          assert.doesNotMatch(card.value, /seated low|small cats/);
        }
        if (card.id !== 'full-body-character') {
          assert.equal(card.value.includes('looks upward toward the camera'), action.ownsHead, card.id);
        }
      }
      const ground = seatFixture(name, action.zh, medium);
      assert.match(ground.prompt.grokPrompt, /She is seated low/);
      assert.doesNotMatch(ground.prompt.grokPrompt, /velvet armchair/);
    }
  }
});

test('the original cat pose can select and retain its seat while an eye-height camera pauses the action', () => {
  const name = '低坐貓群冷淡氛圍';
  const location = option('locationId', room);
  const angleId = option('angleId', '平視高度鏡頭').id;
  const highAngleId = option('angleId', '高位俯視鏡頭').id;
  const overrides = { angleId, orbitId: option('orbitId', '正面 0 度').id, indoorSeatId: seat };
  const { locks, prompt, cards } = seatFixture(room, name, full, overrides);
  const model = indoorSeatingModel(locks, location, controls);
  assert.equal(model.extraSeat?.id, seat);
  assert.equal(model.pausedSeatId, seat);
  assert.equal(model.selectedId, undefined);
  assert.equal(normalizeLocks(locks, controls).indoorSeatId, seat);
  assert.equal(prompt.selection.indoorSeatId, undefined);
  for (const card of cards) assert.doesNotMatch(card.value, /velvet armchair|small cats/);

  const resumed = seatFixture(room, name, full, { ...overrides, angleId: highAngleId });
  assert.equal(resumed.prompt.selection.indoorSeatId, seat);
  assert.match(resumed.prompt.grokPrompt, /small cats resting or lingering near the feet of the armchair/);
  assert.ok(resumed.prompt.grokPrompt.includes(phrase));
  const alternate = seatFixture(room, name + '・角度可調', full, overrides);
  assert.equal(alternate.prompt.selection.indoorSeatId, seat);
  assert.ok(alternate.prompt.grokPrompt.includes(phrase));
});

test('selected armchair coexists with a hand prop and restores through Saved Cards, Markdown and ZIP', async () => {
  const prop = controls.find(control => control.key === 'propId').options.find(item => item.zh === '拿著打開的書');
  const { locks, prompt } = seatFixture('戶外：白漆磚牆', '自然坐姿', full, { indoorSeatId: seat, propId: prop.id });
  assert.ok(prompt.grokPrompt.includes(phrase) && prompt.grokPrompt.includes(prop.en));
  const card = withGrokImagineForSave({ ...prompt, id: 'armchair-test', source: 'page1' });
  const [archived] = await parseSavedCardsArchive(await createSavedCardsArchive([card], 0, 'uint8array'), controls);
  for (const restoredCard of [
    deserializeFavoritePrompt(serializeFavoritePrompt(card)),
    parseExportedMarkdownPrompt(buildMarkdownExport(card), controls, card.id),
    archived,
  ]) {
    const restored = normalizeLocks(buildRestoreLocks(restoredCard.selection, controls));
    assert.equal(restored.indoorSeatId, seat);
    assert.equal(restored.propId, prop.id);
    assert.equal(restoredCard.grokPrompt, card.grokPrompt);
  }
  const transition = patch => transitionPage1Locks({ previousLocks: locks, candidateLocks: { ...locks, ...patch }, lockControls: controls });
  assert.equal(transition({ specifiedActionId: 'specified-sitting-hug-knees' }).indoorSeatId, seat);
  assert.equal(transition({ locationId: option('locationId', '其他：白色床鋪').id }).indoorSeatId, seat);
  assert.equal(transition({ indoorSeatId: '' }).indoorSeatId, undefined);
  assert.equal(transition({ specifiedActionId: 'specified-standing-side-kick-fists' }).indoorSeatId, undefined);
  assert.equal(normalizeLocks({ ...locks, subjectCount: '2' }).indoorSeatId, undefined);
  assert.equal(normalizeLocks({ ...locks, locationId: '' }).indoorSeatId, undefined);
});
