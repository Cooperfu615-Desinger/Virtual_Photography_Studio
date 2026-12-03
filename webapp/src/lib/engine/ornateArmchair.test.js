import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLockControls, normalizeLocks } from '../engine.js';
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

test('all sitting actions accept the armchair and share a single seated support across outputs', () => {
  assert.equal(seatedActions.length, 15);
  for (const action of seatedActions) {
    const ground = seatFixture(room, action.zh, full);
    const selected = seatFixture(room, action.zh, full, { indoorSeatId: seat });
    const model = indoorSeatingModel(selected.locks, option('locationId', room), controls);
    assert.equal(model.selectedId, seat, action.zh);
    assert.deepEqual(selected.prompt.selection, { ...ground.prompt.selection, indoorSeatId: seat }, action.zh);
    assert.equal(selected.draws, ground.draws, action.zh);
    for (const card of selected.cards) {
      if (['full-body-character', 'chest-up-portrait'].includes(card.id)) {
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
    ['低坐貓群冷淡氛圍', /several small cats resting or lingering close around her/],
    ['低坐貓群冷淡氛圍・角度可調', /several small cats resting or lingering close around her/],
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

test('selected armchair coexists with a hand prop and restores through Saved Cards, Markdown and ZIP', async () => {
  const prop = controls.find(control => control.key === 'propId').options.find(item => item.zh === '拿著打開的書');
  const { locks, prompt } = seatFixture(room, '自然坐姿', full, { indoorSeatId: seat, propId: prop.id });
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
  assert.equal(transition({ locationId: option('locationId', '其他：白色床鋪').id }).indoorSeatId, undefined);
  assert.equal(transition({ specifiedActionId: 'specified-standing-side-kick-fists' }).indoorSeatId, undefined);
  assert.equal(normalizeLocks({ ...locks, subjectCount: '2' }).indoorSeatId, undefined);
  assert.equal(normalizeLocks({ ...locks, locationId: '' }).indoorSeatId, undefined);
});
