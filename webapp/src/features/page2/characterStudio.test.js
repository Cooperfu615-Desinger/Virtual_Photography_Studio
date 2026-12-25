import assert from 'node:assert/strict';
import test from 'node:test';
import { CHARACTER_CARD_LAYER_KEYS, buildCharacterCardPromptBundle, buildCharacterCardScenePerson, buildPage1LocksFromCharacterCardVariant,
  getCharacterCardOptions, normalizeCharacterCardVariant } from '../../lib/characterCardLab.js';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls, normalizeLocks } from '../../lib/engine.js';
import { OUTFIT_NAMES } from './characterNames.js';
import * as studio from './characterStudio.js';

const controls = getLockControls(), cards = getCharacterCardOptions(controls);
const rika = normalizeCharacterCardVariant({ characterProfileId: 'character-rika' }, cards);
const card = cards.find(item => item.id === 'character-rika');
const id = (key, test) => controls.find(control => control.key === key).options.find(option => test.test(option.zh)).id;
const output = (composed, name) => composed.bundle.outputs.find(item => item.id === name).value;
const look = (...picks) => picks.reduce((current, [cat, value]) => studio.pickGarment(current, cat, value), studio.emptyLook('l', '造型 1'));
const cheongsam = () => look(['top', id('topId', /素色緞面旗袍上衣/)]);

test('no look leaves every output of every character byte for byte', () => {
  for (const item of cards) {
    const profile = normalizeCharacterCardVariant({ characterProfileId: item.id, includedWardrobeLayers: Object.keys(item.defaultWardrobeLayers),
      outputMode: 'included-wardrobe', promptOverrideText: 'soft rain' }, cards);
    assert.deepEqual(studio.composeCharacter(cards, profile, null).bundle, buildCharacterCardPromptBundle(cards, profile));
    assert.deepEqual(studio.characterWorkbenchLocks(createEmptyLocks(), profile, null, cards),
      buildPage1LocksFromCharacterCardVariant(createEmptyLocks(), profile, cards));
  }
});

test('a swapped top replaces only that layer and reaches every output that shows clothes', () => {
  const composed = studio.composeCharacter(cards, rika, cheongsam());
  for (const name of ['gpt', 'grok-z-image', 'ai', 'four-view', 'full-body-reference']) {
    assert.match(output(composed, name), /cheongsam-style top/, name);
    assert.ok(!output(composed, name).includes(card.defaultWardrobeLayers.top.prompt), name + ' drops the original top');
    assert.ok(output(composed, name).includes(card.defaultWardrobeLayers.bottom.prompt), name + ' keeps the original bottom');
  }
  assert.doesNotMatch(output(composed, 'headshot'), /cheongsam/);
  assert.match(buildCharacterCardScenePerson(composed.bundle).text, /cheongsam-style top/);
  assert.equal(composed.pieces.find(piece => piece.layer === 'top').zh, '素色緞面旗袍上衣');
});

test('whole outfits and removed pieces leave no original garment behind', () => {
  const preset = studio.composeCharacter(cards, rika, look(['preset', id('outfitPresetId', /套裝：素色緞面旗袍/)]));
  for (const key of ['top', 'bottom']) assert.ok(!output(preset, 'full-body-reference').includes(card.defaultWardrobeLayers[key].prompt), key);
  const bare = studio.composeCharacter(cards, rika, { ...studio.emptyLook('l', 'a'), gone: ['shoes'] });
  assert.ok(!output(bare, 'gpt').includes(card.defaultWardrobeLayers.shoes.prompt));
});

test('colour belongs to the look and can be changed back', () => {
  const white = studio.setDetail(cheongsam(), 'topColorId', 'white');
  assert.match(studio.lookLayerText(white, 'top'), /white/);
  assert.equal(studio.setDetail(white, 'topColorId', 'none').locks.topColorId, undefined);
});

test('the workbench receives the same clothes the character page shows', () => {
  const dressed = studio.setDetail(cheongsam(), 'topColorId', 'white');
  const locks = normalizeLocks(studio.characterWorkbenchLocks({ ...createEmptyLocks(), outerwearId: id('outerwearId', /皮衣/) }, rika, dressed, cards), controls);
  assert.deepEqual(locks.characterCardWardrobeLayerIds.includes('top'), false);
  const prompt = generatePrompts(1, locks, [], { random: createSeededRandom('w') })[0].grokPrompt;
  assert.match(prompt, /cheongsam/);
  assert.doesNotMatch(prompt, /leather jacket/, 'clothes left on the workbench are replaced by the look');
  assert.ok(!prompt.includes(card.defaultWardrobeLayers.top.prompt));
});

test('every wardrobe item and accessory the closet offers produces English', () => {
  const base = studio.emptyLook('l', 'a'), model = studio.closetModel(base), silent = [];
  const layerOf = { special: 'dress', preset: 'dress', legwear: 'shoes' };
  for (const cat of studio.GARMENTS) for (const item of model.cats.find(entry => entry.id === cat).items) {
    if (item.random || item.id === 'random') continue;
    if (!studio.lookLayerText(studio.pickGarment(base, cat, item.id), layerOf[cat] || cat)) silent.push(cat + ' ' + item.zh);
  }
  for (const tab of studio.ACCESSORY_TABS) for (const item of studio.accessoryItems(model, tab.id)) {
    const worn = studio.pickAccessory(base, tab.id, item.id);
    if (!CHARACTER_CARD_LAYER_KEYS.some(layer => studio.lookLayerText(worn, layer))) silent.push(tab.label + ' ' + item.zh);
  }
  assert.deepEqual(silent, []);
});

test('a description written for one character never follows to another', () => {
  let state = studio.normalizeStudio(null), profile = { ...rika, promptOverrideText: 'soft rain' };
  ({ studio: state, profile } = studio.switchCharacter(state, profile, 'character-48g', cards));
  assert.equal(profile.promptOverrideText, '');
  assert.equal(profile.scenePoseId, undefined);
  ({ studio: state, profile } = studio.switchCharacter(state, profile, 'character-rika', cards));
  assert.equal(profile.promptOverrideText, 'soft rain', 'and is still there when returning');
});

test('every original garment has a Chinese name', () => {
  for (const item of cards) Object.keys(item.defaultWardrobeLayers).forEach(layer =>
    assert.match(studio.originalName(item, layer), /[\u4e00-\u9fff]{2}/, item.label + ' ' + layer));
  for (const item of cards) assert.equal(OUTFIT_NAMES[item.label].split('|').length, Object.keys(item.defaultWardrobeLayers).length, item.label);
});

test('looks are kept per character, survive storage and drop junk', () => {
  let state = studio.addLook(studio.normalizeStudio(null), 'character-rika', 1);
  state = studio.updateLook(state, 'character-rika', { ...cheongsam(), id: studio.lookOf(state, 'character-rika').id });
  const loaded = studio.normalizeStudio(JSON.parse(JSON.stringify(state)));
  assert.match(studio.lookLayerText(studio.lookOf(loaded, 'character-rika'), 'top'), /cheongsam/);
  assert.equal(studio.lookOf(loaded, 'character-48g'), null);
  assert.deepEqual(studio.normalizeStudio({ byId: { x: { looks: [null, { id: 3 }], lookId: 'gone' } }, favorites: [1, 'a', 'a'] }),
    { byId: { x: { settings: null, looks: [], lookId: '' } }, favorites: ['a'], recent: [] });
});

test('a saved card keeps the dressed prompts and the look', () => {
  const saved = studio.buildCharacterSavedCard(cards, rika, cheongsam());
  assert.match(saved.grokPrompt, /cheongsam/);
  assert.equal(saved.profile.look.locks.topId, id('topId', /素色緞面旗袍上衣/));
  assert.match(saved.summary, /造型 1/);
});
