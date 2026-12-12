import test from 'node:test';
import assert from 'node:assert/strict';
import { characterHandoff, sceneHandoff, workbenchContext } from '../components/modelNavigation.js';
import { createEmptyLocks, getLockControls } from './engine.js';
import { createEmptyCharacterCardVariant, getCharacterCardOptions } from './characterCardLab.js';
import { buildPage1WorldSceneArchitecture } from './page3WorldScene.js';

const controls = getLockControls([]);
const cards = getCharacterCardOptions(controls);
const profile = createEmptyCharacterCardVariant(cards);
const option = (key, label) => controls.find(item => item.key === key).options.find(item => item.zh === label).id;
const scene = buildPage1WorldSceneArchitecture({ worldLocation: 'taipei-xinyi-taipei101-street-corner' });

test('the character preview detects actual replaced wardrobe controls without editing the user selection', () => {
  const locks = { ...createEmptyLocks(), subjectCount: '2', topId: option('topId', '襯衫'), eyewearId: option('eyewearId', '粗框眼鏡') };
  const original = structuredClone({ locks, profile });
  const handoff = characterHandoff(locks, controls, { ...profile, includedWardrobeLayers: ['top'] }, cards);
  assert.equal(handoff.before.actor, '雙人');
  assert.deepEqual(handoff.layers, ['上身']);
  assert.deepEqual(handoff.cleared, ['上身「襯衫」']);
  const pure = characterHandoff(locks, controls, { ...profile, outputMode: 'pure-character', includedWardrobeLayers: [] }, cards);
  assert.deepEqual(pure.layers, []);
  assert.deepEqual(pure.cleared, []);
  assert.deepEqual({ locks, profile }, original);
});

test('character previews name special subjects, previous cards and disabled eyewear separately', () => {
  const locks = { ...createEmptyLocks(), specialSubjectId: 'skeleton', eyewearId: option('eyewearId', '粗框眼鏡') };
  const handoff = characterHandoff(locks, controls, { ...profile, eyewearMode: 'glasses-off' }, cards);
  assert.equal(handoff.before.actor, '黑骷髏');
  assert.ok(handoff.cleared.some(label => label.includes('粗框眼鏡')));
  assert.equal(workbenchContext({ ...createEmptyLocks(), characterProfileId: profile.characterProfileId }, controls).actor, cards[0].label);
});

test('scene previews show the existing fixed or imported scene, current lights and capture mode without applying the new location', () => {
  const locks = { ...createEmptyLocks(), importedWorldSceneMode: 'architecture', importedWorldSceneLabel: '咖啡館',
    importedWorldSceneArchitectureText: 'cafe', lightDirectionId: option('lightDirectionId', '柔和順光') };
  const previous = structuredClone(locks);
  assert.ok(scene.text);
  const projection = sceneHandoff(locks, controls, scene);
  assert.equal(projection.scene, '咖啡館');
  assert.match(projection.lighting, /柔和順光/);
  assert.equal(projection.changedLight, '');
  const fixed = { ...locks, fixedCompositionSetId: option('fixedCompositionSetId', '清水模牆面沙發棚') };
  assert.equal(sceneHandoff(fixed, controls, scene).scene, '清水模牆面沙發棚');
  assert.match(sceneHandoff({ ...locks, captureMode: 'observation' }, controls, scene).sceneNote, /一般拍攝/);
  assert.deepEqual(locks, previous);
});
