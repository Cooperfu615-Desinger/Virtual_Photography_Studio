import test from 'node:test';
import assert from 'node:assert/strict';
import { getLockControls } from '../../lib/engine.js';
import { getCharacterCardOptions, createEmptyCharacterCardVariant, normalizeCharacterCardVariant } from '../../lib/characterCardLab.js';
import {
  SPECIAL_SCENE_LOCATIONS, WORLD_SCENE_LOCATIONS, buildPage3WorldSceneCinematicPrompt, buildPage3WorldScenePrompt,
  buildPage3WorldSceneWorldPrompt, createEmptyPage3WorldSceneProfile, resolvePage3ScenePerson,
} from '../../lib/page3WorldScene.js';
import { SCENE_ACTIONS, SCENE_DISTANCES, SCENE_GAZES, SCENE_INDOOR_LIGHTS } from '../../data/page3SceneMoments.js';
import { addLook, normalizeStudio, setDetail, updateLook, lookOf } from '../page2/characterStudio.js';
import { sceneCardPerson } from './scenePeople.js';
import {
  normalizeSceneProfile, randomizeMoment, randomizeShot, sceneCarryOver, sceneConflict, sceneOptions, setSceneChoice,
} from './sceneEditor.js';

const builders = [buildPage3WorldScenePrompt, buildPage3WorldSceneCinematicPrompt, buildPage3WorldSceneWorldPrompt];
const at = id => ({ ...createEmptyPage3WorldSceneProfile(), [id.startsWith('special-') ? 'specialLocation' : 'worldLocation']: id });
const withPerson = profile => ({ ...profile, person: { source: 'default' } });
const ids = new Set([...WORLD_SCENE_LOCATIONS, ...SPECIAL_SCENE_LOCATIONS].map(place => place.id));
const home = option => option.at?.[0] || 'taipei-dihua-arcade-red-brick';

test('每個動作與新光線只指向存在的地點，選了會寫進三種 Prompt', () => {
  for (const option of [...SCENE_ACTIONS, ...SCENE_INDOOR_LIGHTS]) for (const id of option.at || []) assert.ok(ids.has(id), id);
  for (const action of SCENE_ACTIONS) for (const build of builders) {
    assert.ok(build({ ...withPerson(at(home(action))), personAction: action.id }).includes(action.en), action.id);
  }
  for (const [key, list] of [['personGaze', SCENE_GAZES], ['personDistance', SCENE_DISTANCES]]) for (const option of list) {
    assert.ok(buildPage3WorldScenePrompt({ ...withPerson(at(home(option))), [key]: option.id }).includes(option.en), option.id);
  }
  for (const light of SCENE_INDOOR_LIGHTS) for (const build of builders) {
    assert.ok(build({ ...at(home(light)), ambientLight: light.id }).toLowerCase().includes(light.en), light.id);
  }
});

test('沒有人物或地點不合時不寫入，選擇保留', () => {
  const shop = { ...at('special-secondhand-bookshop'), personAction: 'browse-book', personGaze: 'away', ambientLight: 'window-daylight' };
  assert.doesNotMatch(buildPage3WorldScenePrompt(shop), /leafing|outside the frame/);
  const moved = { ...shop, specialLocation: 'special-subway-platform', person: { source: 'default' } };
  const text = buildPage3WorldScenePrompt(moved);
  assert.doesNotMatch(text, /leafing|side window/i);
  assert.match(text, /outside the frame/);
  assert.equal(normalizeSceneProfile(moved).personAction, 'browse-book');
  assert.equal(normalizeSceneProfile(moved).ambientLight, 'window-daylight');
});

test('選項依地點過濾，換拍法不動人物，換瞬間避開矛盾', () => {
  const shop = withPerson(at('special-secondhand-bookshop'));
  const offered = key => sceneOptions(shop, key).map(option => option.id);
  assert.equal(offered('personAction')[0], 'browse-book');
  assert.ok(!offered('personAction').includes('umbrella'));
  assert.ok(!offered('ambientLight').includes('dawn-thin'));
  assert.ok(!sceneOptions(at('taipei-dihua-arcade-red-brick'), 'ambientLight').some(option => option.id === 'window-daylight'));
  const chosen = { ...shop, personAction: 'browse-book' };
  assert.equal(randomizeShot({ profile: chosen, pins: [] }, () => 0).profile.personAction, 'browse-book');
  for (let step = 0; step < 40; step += 1) {
    const { profile } = randomizeMoment({ profile: shop, pins: [] }, () => (step * 0.137) % 1);
    for (const key of ['personAction', 'personGaze', 'personDistance']) {
      assert.ok(profile[key]);
      assert.equal(sceneConflict(profile, key, profile[key]), null);
    }
  }
  const cleared = setSceneChoice({ profile: chosen, pins: [] }, 'personAction', '').profile;
  assert.ok(!('personAction' in cleared));
  assert.ok(sceneCarryOver({ ...chosen }).left.includes('翻書'));
});

test('場景頁的選擇蓋過帶入人物原本的動作與表情', () => {
  const person = { source: 'character-lab', label: 'Test', text: 'An adult woman.',
    performance: { pose: { label: '原姿勢', text: 'Original pose.' }, expression: { label: '原表情', text: 'Original expression.' } } };
  const base = { ...at('special-secondhand-bookshop'), person };
  assert.match(buildPage3WorldScenePrompt(base), /Original pose.*Original expression/s);
  const own = resolvePage3ScenePerson({ ...base, personAction: 'browse-book', personGaze: 'away' });
  assert.doesNotMatch(own.text.join(' '), /Original/);
});

test('角色卡直接帶入：沿用記住的造型，不改角色建模目前的人', () => {
  const controls = getLockControls();
  const cards = getCharacterCardOptions(controls);
  const profile = normalizeCharacterCardVariant({ ...createEmptyCharacterCardVariant(cards), characterProfileId: cards[0].id }, cards);
  const empty = normalizeStudio(null);
  const plain = sceneCardPerson({ cards, studio: empty, profile, expressions: [] }, cards[1].id);
  assert.equal(plain.cardId, cards[1].id);
  assert.equal(plain.label, cards[1].label);
  const added = addLook(empty, cards[1].id, 1);
  const top = controls.find(control => control.key === 'topId').options.find(option => /t-shirt|shirt|blouse/i.test(option.en));
  const look = setDetail(lookOf(added, cards[1].id), 'topId', top.id);
  assert.ok(look.locks.topId);
  const studio = updateLook(added, cards[1].id, look);
  const dressed = sceneCardPerson({ cards, studio, profile, expressions: [] }, cards[1].id);
  assert.notEqual(dressed.text, plain.text);
  assert.equal(profile.characterProfileId, cards[0].id);
});
