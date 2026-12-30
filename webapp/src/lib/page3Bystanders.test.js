import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPECIAL_SCENE_LOCATIONS, WORLD_SCENE_LOCATIONS, buildPage3WorldSceneCinematicPrompt, buildPage3WorldScenePrompt,
  buildPage3WorldSceneWorldPrompt, getPage3PausedReason,
} from './page3WorldScene.js';
import { bystanderText, pickBystanders } from './page3Bystanders.js';
import { BYSTANDER_TYPES, PRIVATE_PLACES, bystanderType } from '../data/page3Bystanders.js';

const builds = [buildPage3WorldScenePrompt, buildPage3WorldSceneCinematicPrompt, buildPage3WorldSceneWorldPrompt];
const places = [...WORLD_SCENE_LOCATIONS, ...SPECIAL_SCENE_LOCATIONS];
const at = item => (item.id.startsWith('special-') ? { specialLocation: item.id } : { worldLocation: item.id });
const populated = places.filter(item => bystanderType(item.id));

test('every place has a pool unless it is a ruin or a private room', () => {
  for (const item of places) {
    const type = bystanderType(item.id);
    if (item.id.startsWith('special-ruins-') || PRIVATE_PLACES[item.id]) assert.equal(type, null);
    else assert.ok(BYSTANDER_TYPES[type], item.id);
  }
});

test('a populated crowd writes the picked people once, with the main-subject guard only when there is a person', () => {
  for (const item of populated) for (const crowd of ['few', 'everyday', 'packed']) for (const crowdPosition of ['', 'far', 'near']) {
    for (const person of [null, { source: 'default' }]) for (const build of builds) {
      const profile = { ...at(item), sceneMode: 'street-only', crowd, crowdPosition, ...(person && { person }) };
      const text = bystanderText(profile, item.id, Boolean(person));
      const prompt = build(profile);
      assert.ok(prompt.includes(text), `${item.id} ${crowd} ${crowdPosition}`);
      assert.equal(prompt.split(text).length, 2);
      assert.doesNotMatch(prompt, /no visible people|no other people|incidental|passersby in the distance|everyday flow of people/i);
      if (!person) assert.doesNotMatch(text, /\b(?:her|She)\b/);
      else assert.match(text, /^She is the main subject/);
    }
  }
});

test('the foreground only ever holds a blurred part of someone', () => {
  const profile = { crowd: 'everyday', crowdPosition: 'near' };
  assert.match(bystanderText(profile, 'special-subway-platform', true), /Only .+, blurred and partly cut off, enters one side of the frame\./);
  assert.equal(pickBystanders({ crowd: 'everyday' }, 'special-subway-platform').near.length, 0);
});

test('the same choices give the same people and a new seed changes them', () => {
  const profile = { crowd: 'packed' };
  const first = bystanderText(profile, 'special-secondhand-bookshop', true);
  assert.equal(bystanderText({ ...profile }, 'special-secondhand-bookshop', true), first);
  const others = [2, 3, 4].map(crowdSeed => bystanderText({ ...profile, crowdSeed }, 'special-secondhand-bookshop', true));
  assert.ok(others.some(text => text !== first));
});

test('high views keep people far away; rooms and ruins take none', () => {
  const high = { worldLocation: 'taipei-xinyi-taipei101-street-corner', sceneMode: 'aerial-high-view', crowd: 'everyday', crowdPosition: 'near' };
  assert.equal(getPage3PausedReason(high, 'crowdPosition'), '高視角只看得到遠景');
  assert.equal(pickBystanders(high, high.worldLocation).near.length + pickBystanders(high, high.worldLocation).mid.length, 0);
  for (const specialLocation of Object.keys(PRIVATE_PLACES)) {
    const room = { specialLocation, crowd: 'packed' };
    assert.ok(getPage3PausedReason(room, 'crowd'));
    for (const build of builds) assert.equal(build(room), build({ specialLocation }));
    assert.equal(getPage3PausedReason({ specialLocation, crowd: 'empty' }, 'crowd'), '');
  }
});
