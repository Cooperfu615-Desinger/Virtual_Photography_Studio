import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PAGE3_SCENE_CONDITION_OPTIONS, SPECIAL_SCENE_LOCATIONS, WORLD_SCENE_LOCATIONS, buildPage1WorldSceneArchitecture,
  buildPage3WorldSceneCinematicPrompt, buildPage3WorldScenePrompt, buildPage3WorldSceneSummary, buildPage3WorldSceneWorldPrompt,
  getPage3PausedReason, getPage3PositionOptions,
} from './page3WorldScene.js';
import { bystanderText } from './page3Bystanders.js';
import { SCENE_POSITION_LABELS } from '../data/page3ScenePositions.js';

const prompts = [buildPage3WorldScenePrompt, buildPage3WorldSceneCinematicPrompt, buildPage3WorldSceneWorldPrompt];
const all = [...prompts, profile => buildPage1WorldSceneArchitecture(profile).text];
const place = item => (item.id.startsWith('special-') ? { specialLocation: item.id } : { worldLocation: item.id });
const taipei = { worldLocation: 'taipei-xinyi-taipei101-street-corner', sceneMode: 'street-only' };

test('every place with several positions has one Chinese name per position, and choosing one changes all four texts', () => {
  const places = [...WORLD_SCENE_LOCATIONS, ...SPECIAL_SCENE_LOCATIONS];
  assert.deepEqual(Object.keys(SCENE_POSITION_LABELS).filter(id => !places.some(item => item.id === id)), []);
  for (const item of places) {
    for (const [sceneMode, field] of [['street-only', 'streetPositions'], ['cityscape', 'cityscapePositions']]) {
      const profile = { ...place(item), sceneMode };
      const options = getPage3PositionOptions(profile);
      const labels = SCENE_POSITION_LABELS[item.id]?.[sceneMode];
      if (!labels) { assert.deepEqual(options, []); assert.ok(item[field].length < 2, item.id); continue; }
      assert.equal(labels.length, item[field].length, `${item.id} ${sceneMode}`);
      assert.equal(new Set(labels).size, labels.length, item.id);
      for (const build of all) {
        const first = build(profile);
        assert.equal(build({ ...profile, position: '0' }), first);
        assert.equal(build({ ...profile, position: '99' }), first);
        for (const option of options.slice(1)) assert.notEqual(build({ ...profile, position: option.id }), first, `${item.id} ${option.zh}`);
      }
    }
  }
});

test('weather, season and crowd reach every text, and leave no trace when they are not chosen', () => {
  for (const [key, options] of Object.entries(PAGE3_SCENE_CONDITION_OPTIONS)) {
    for (const option of options) for (const build of all) {
      const text = build({ ...taipei, [key]: option.id });
      // 路人位置沒有配人潮時不寫入。
      if (!option.id || key === 'crowdPosition') assert.equal(text, build(taipei));
      // 有人的人潮在場景三版改寫成具體路人(page3Bystanders.test.js);帶回工作台仍是短句。
      else if (key === 'crowd' && option.id !== 'empty' && build !== all[3]) assert.ok(text.includes(bystanderText({ ...taipei, crowd: option.id }, taipei.worldLocation, false)), `${key} ${option.id}`);
      else assert.ok(text.toLowerCase().includes((build === all[3] && option.withPerson) || option.en), `${key} ${option.id}`);
    }
  }
});

test('a chosen crowd replaces the stock pedestrian and occupancy sentences', () => {
  const laundry = { specialLocation: 'special-self-service-laundry', sceneMode: 'street-only' };
  for (const build of prompts) {
    for (const scene of [taipei, laundry]) {
      assert.doesNotMatch(build({ ...scene, crowd: 'packed' }), /incidental|no visible people|no other people/i);
      assert.match(build({ ...scene, crowd: 'empty' }), /no people in view/i);
      const populated = build({ ...scene, crowd: 'empty', person: { source: 'default' } });
      assert.match(populated, /no other people in view/i);
      assert.doesNotMatch(populated, /no people in view/i);
    }
  }
});

test('choices that cannot apply stay stored but are not written', () => {
  const cases = [
    [{ specialLocation: 'special-subway-platform' }, 'weather', 'snow'],
    [{ specialLocation: 'special-ruins-school' }, 'season', 'winter'],
    [{ specialLocation: 'special-ruins-city' }, 'crowd', 'packed'],
    [{ ...taipei, sceneMode: 'aerial-high-view' }, 'position', '1'],
  ];
  for (const [profile, key, id] of cases) {
    const chosen = { ...profile, [key]: id };
    assert.ok(getPage3PausedReason(chosen, key), key);
    assert.equal(getPage3PausedReason(profile, key), '');
    for (const build of [...all, buildPage3WorldSceneSummary]) assert.equal(build(chosen), build(profile), key);
  }
  assert.equal(getPage3PausedReason({ ...taipei, weather: 'snow' }, 'weather'), '');
});

test('no photographer style writes the same text as the explicit none', () => {
  for (const build of prompts) {
    const text = build(taipei);
    assert.doesNotMatch(text, /editorial photography mood/i);
    assert.equal(text, build({ ...taipei, photographerStyle: 'style-none' }));
  }
});

test('the summary lists chosen names only', () => {
  assert.equal(buildPage3WorldSceneSummary({}), '');
  const summary = buildPage3WorldSceneSummary({ ...taipei, position: '1', weather: 'drizzle', cameraSystem: 'none' });
  assert.match(summary, /小雨/);
  assert.ok(summary.includes(SCENE_POSITION_LABELS[taipei.worldLocation]['street-only'][1]));
  assert.doesNotMatch(summary, /未指定|全無/);
});
