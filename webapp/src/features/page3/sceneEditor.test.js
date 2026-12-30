import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_SCENE_HISTORY, SCENE_GROUPS, SCENE_LABELS, SCENE_PLACES, canRandomizeLocation, chosenSceneKeys, clearScene,
  normalizeSceneProfile, randomizeLocation, randomizeShot, recordScene, sceneCarryOver, sceneChoice, sceneConflict,
  sceneLocationId, sceneOptions, sceneWarnings, setSceneChoice, setScenePerson, stepScene, toggleScenePin,
} from './sceneEditor.js';
import { getPage3PausedReason } from '../../lib/page3WorldScene.js';

const keys = SCENE_GROUPS.flatMap(group => group.keys);
const taipei = 'taipei-xinyi-taipei101-street-corner';
const scene = (profile, pins = []) => ({ profile: normalizeSceneProfile(profile), pins });
const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

test('every place is in one gallery, and no option list offers unspecified or none', () => {
  assert.equal(SCENE_PLACES.length, 81);
  assert.equal(new Set(SCENE_PLACES.map(item => item.id)).size, 81);
  assert.ok(SCENE_PLACES.every(item => item.zh && item.group));
  for (const key of keys) {
    assert.ok(SCENE_LABELS[key], key);
    const options = sceneOptions({ worldLocation: taipei }, key);
    assert.ok(options.length > 1, key);
    assert.ok(options.every(option => option.id && !['none', 'style-none'].includes(option.id) && option.zh), key);
  }
});

test('old saved choices are cleaned without losing the one none that changes the result', () => {
  const profile = normalizeSceneProfile({ worldLocation: taipei, sceneMode: 'street-only', cameraSystem: 'none',
    photographerStyle: 'style-none', sceneFocus: 'none', position: '1', weather: 'nope', person: { source: 'default' }, extra: 1 });
  assert.equal(profile.cameraSystem, '');
  assert.equal(profile.photographerStyle, '');
  assert.equal(sceneChoice(profile, 'sceneFocus').zh, '全無');
  assert.equal(profile.position, '1');
  assert.ok(!('weather' in profile));
  assert.deepEqual(profile.person, { source: 'default' });
  assert.equal(profile.extra, 1);
  assert.deepEqual(normalizeSceneProfile(profile), profile);
  for (const bad of [null, undefined, 'x', []]) assert.deepEqual(chosenSceneKeys(normalizeSceneProfile(bad)), []);
  assert.equal(normalizeSceneProfile({ specialLocation: 'special-forest-trail', worldLocation: taipei }).worldLocation, '');
});

test('one place at a time; a new place or mode drops the position and its pin', () => {
  let state = setSceneChoice(scene({ worldLocation: taipei }), 'position', '1');
  assert.equal(state.profile.sceneMode, 'street-only');
  state = toggleScenePin(state, 'position');
  const same = setSceneChoice(state, 'location', taipei);
  assert.equal(same.profile.position, '1');
  const moved = setSceneChoice(state, 'location', 'special-forest-trail');
  assert.equal(sceneLocationId(moved.profile), 'special-forest-trail');
  assert.equal(moved.profile.worldLocation, '');
  assert.ok(!('position' in moved.profile));
  assert.deepEqual(moved.pins, []);
  assert.ok(!('position' in setSceneChoice(state, 'sceneMode', 'cityscape').profile));
  assert.equal(sceneLocationId(setSceneChoice(state, 'location', '').profile), '');
});

test('drawing keeps pins, avoids contradictions and never adds weather, season or crowd', () => {
  const random = seeded(7);
  let state = scene({ worldLocation: taipei, ambientLight: 'golden-hour' }, ['ambientLight']);
  for (let i = 0; i < 400; i += 1) {
    const place = sceneLocationId(state.profile);
    state = randomizeShot(state, random);
    assert.equal(sceneLocationId(state.profile), place);
    assert.equal(state.profile.ambientLight, 'golden-hour');
    for (const key of ['weather', 'season', 'crowd']) assert.ok(!state.profile[key], key);
    for (const key of ['sceneMode', 'cameraSystem', 'imagingStyle', 'photographerStyle']) assert.ok(state.profile[key], key);
    assert.deepEqual(sceneWarnings(state.profile), [], JSON.stringify(state.profile));
    assert.ok(!getPage3PausedReason(state.profile, 'position'));
    state = randomizeLocation(state, random);
    assert.notEqual(sceneLocationId(state.profile), place);
    assert.deepEqual(sceneWarnings(state.profile), []);
  }
  const weather = scene({ worldLocation: taipei, weather: 'snow', season: 'winter' });
  for (let i = 0; i < 100; i += 1) {
    const next = randomizeShot(weather, random).profile;
    assert.ok(next.weather && next.season);
    assert.deepEqual(sceneWarnings(next), []);
  }
});

test('a pinned position holds the place and the mode', () => {
  const state = scene({ worldLocation: taipei, sceneMode: 'street-only', position: '1' }, ['position']);
  assert.equal(canRandomizeLocation(state), false);
  assert.equal(randomizeLocation(state), state);
  const next = randomizeShot(state, seeded(3)).profile;
  assert.equal(next.position, '1');
  assert.equal(next.sceneMode, 'street-only');
});

test('contradictions are reported once and never change the choice', () => {
  const profile = normalizeSceneProfile({ worldLocation: taipei, sceneMode: 'street-only', weather: 'snow', season: 'summer', focalViewpoint: 'drone-overhead' });
  const before = structuredClone(profile);
  const warnings = sceneWarnings(profile);
  assert.equal(warnings.length, 2);
  assert.ok(warnings.every(item => keys.includes(item.key) && item.text.endsWith('畫面可能不一致。')));
  assert.deepEqual(profile, before);
  assert.ok(sceneConflict(profile, 'season', 'spring'));
  assert.equal(sceneConflict(profile, 'season', 'winter'), null);
  // 室內不寫入天氣，所以不提醒。
  assert.deepEqual(sceneWarnings(normalizeSceneProfile({ specialLocation: 'special-subway-platform', weather: 'snow', season: 'summer' })), []);
  assert.deepEqual(sceneWarnings({}), []);
});

test('undo and redo restore the exact scene, including people and pins', () => {
  const first = scene({ worldLocation: taipei });
  const second = toggleScenePin(setScenePerson(first, { source: 'default' }), 'location');
  assert.equal(recordScene(EMPTY_SCENE_HISTORY, first, structuredClone(first)), EMPTY_SCENE_HISTORY);
  const history = recordScene(EMPTY_SCENE_HISTORY, first, second);
  const undone = stepScene(history, second, 'undo');
  assert.deepEqual(undone.scene, first);
  const redone = stepScene(undone.history, undone.scene, 'redo');
  assert.deepEqual(redone.scene, second);
  assert.equal(stepScene(EMPTY_SCENE_HISTORY, first, 'undo'), null);
  const cleared = clearScene(second);
  assert.deepEqual(chosenSceneKeys(cleared.profile), []);
  assert.ok(!('person' in cleared.profile));
  assert.deepEqual(cleared.pins, []);
  let long = EMPTY_SCENE_HISTORY;
  for (let i = 0; i < 80; i += 1) long = recordScene(long, { i }, { i: i + 1 });
  assert.equal(long.past.length, 50);
});

test('the hand-off lists what the workbench receives and what stays behind', () => {
  const options = sceneOptions({}, 'photographerStyle');
  const { carried, left } = sceneCarryOver(normalizeSceneProfile({ specialLocation: 'special-subway-platform', weather: 'snow',
    ambientLight: 'golden-hour', photographerStyle: options[0].id }));
  assert.equal(carried.length, 2);
  assert.ok(!carried.includes('下雪'));
  assert.deepEqual(left, [options[0].zh]);
});

test('close people from above, eye-level drone focals and clashing style light are reminded, not changed', () => {
  const styleId = name => sceneOptions({}, 'photographerStyle').find(option => option.zh.startsWith(name)).id;
  const warned = profile => sceneWarnings({ worldLocation: taipei, ...profile }).map(item => item.text).join();
  const person = { person: { source: 'default' }, sceneMode: 'aerial-high-view' };
  for (const personDistance of ['close', 'waist']) assert.match(warned({ ...person, personDistance }), /互相矛盾/);
  assert.equal(warned({ ...person, personDistance: 'small' }), '');
  assert.equal(warned({ sceneMode: 'aerial-high-view', personDistance: 'close' }), '', 'no person, nothing is written');
  assert.match(warned({ cameraSystem: 'drone-camera', focalViewpoint: '35mm-classic' }), /互相矛盾/);
  assert.equal(warned({ cameraSystem: 'drone-camera', focalViewpoint: '135mm-telephoto' }), '');
  assert.deepEqual(sceneWarnings({ specialLocation: 'special-american-diner', cameraSystem: 'drone-camera', focalViewpoint: '35mm-classic' }), [],
    'indoor drone is a handheld gimbal');
  assert.match(warned({ photographerStyle: styleId('艾爾莎・布萊達'), ambientLight: 'clear-morning' }), /互相矛盾/);
  assert.match(warned({ photographerStyle: styleId('青山裕企'), ambientLight: 'neon-mixed-light' }), /互相矛盾/);
  assert.equal(warned({ photographerStyle: styleId('青山裕企'), ambientLight: 'clear-morning' }), '');
});
