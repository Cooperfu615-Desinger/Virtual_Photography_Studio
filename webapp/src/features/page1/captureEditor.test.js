import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSeededRandom } from '../../lib/engineRandom.js';
import { CAPTURE_GROUPS, captureConflict, normalizeCaptureProfile, resolveCapture } from '../../lib/observationCaptureMode.js';
import {
  CAPTURE_KEYS, CAPTURE_ROLLS, CAPTURE_SHOTS, CAPTURE_SHOT_KEYS, canRollCapture, captureFrameConflict, captureFramingId, captureMomentIndex, captureMoments,
  captureOption, captureScenePicture, captureSections, captureSentence, captureShot, endCaptureBurst, isCapturePinned, pickCapture, planCapture,
  rollCapture, showCaptureMoment, solveCapture, startCaptureBurst, toggleCapturePin,
} from './captureEditor.js';

const items = selected => Object.fromEntries(Object.entries(selected).map(([key, id]) => [key, captureOption(key, id)]));
const start = (seed = 1, patch = {}) => ({ ...resolveCapture({ seed }).profile, ...patch });
const settled = (profile, extra) => {
  assert.equal(captureConflict(items(profile.selected)), '');
  assert.equal(captureFrameConflict(profile.selected, extra), '');
  // The engine must take the choice as it is, without repairing anything.
  assert.deepEqual(resolveCapture(profile).profile, normalizeCaptureProfile(profile));
};

test('every pick lands on a compatible moment and names exactly what else moved', () => {
  const random = createSeededRandom('capture-picks');
  let profile = start(), sceneMoves = 0;
  for (let round = 0; round < 60; round++) {
    profile = rollCapture(profile, 'all', { random }).profile;
    for (const { key, options } of CAPTURE_GROUPS) {
      const option = options[Math.floor(random() * options.length)];
      if (option.id === profile.selected[key]) continue;
      const plan = planCapture(profile, { [key]: option.id }, {}, random);
      assert.ok(plan, `${key}/${option.id}`);
      assert.equal(plan.selected[key], option.id);
      assert.deepEqual(plan.changed, CAPTURE_KEYS.filter(name => name !== key && plan.selected[name] !== profile.selected[name]));
      settled({ ...profile, selected: plan.selected });
      if (!plan.changed.includes('scene')) continue;
      sceneMoves += 1;
      assert.equal(solveCapture(profile.selected, { force: { [key]: option.id }, pins: ['scene'], random }), null, `${key}/${option.id} could have kept the scene`);
    }
  }
  assert.ok(sceneMoves > 0);
});

test('a compatible pick changes nothing else and every entry can be reached', () => {
  const profile = start(3, { selected: { scene: 'cafe-corner', action: 'cafe-looking-outside', discovery: 'unaware', position: 'across-the-table',
    foreground: 'none', lens: 'human-scale-35mm', lighting: 'window-side-daylight', texture: 'none' } });
  settled(profile);
  assert.deepEqual(pickCapture(profile, { lighting: 'night-interior-lamps' }, '夜晚室內燈').profile.selected, { ...profile.selected, lighting: 'night-interior-lamps' });
  for (const { key, options } of CAPTURE_GROUPS) for (const option of options) assert.ok(planCapture(profile, { [key]: option.id }), `${key}/${option.id}`);
});

test('pins survive every draw and block only what they must', () => {
  const random = createSeededRandom('capture-pins');
  for (let round = 0; round < 80; round++) {
    let profile = rollCapture(start(round + 1), 'all', { random }).profile;
    const kept = CAPTURE_KEYS.filter(() => random() < .35);
    for (const key of kept) profile = toggleCapturePin(profile, key);
    for (const roll of CAPTURE_ROLLS) {
      const result = rollCapture(profile, roll.id, { random });
      if (!canRollCapture(profile, roll)) { assert.ok(result.error); continue; }
      if (result.error) continue;
      settled(result.profile);
      for (const key of kept) assert.equal(result.profile.selected[key], profile.selected[key], `${roll.id}/${key}`);
    }
  }
  const pinned = toggleCapturePin(start(2, { selected: solveCapture(start().selected, { force: { scene: 'park-path' } }).selected }), 'scene');
  assert.match(pickCapture(pinned, { action: 'cafe-using-laptop' }, '坐著用筆電').error, /先放開圖釘/);
});

test('each draw changes its own part, and the shot button leaves the moment alone', () => {
  const random = createSeededRandom('capture-rolls');
  let profile = start(5), moved = 0;
  for (let round = 0; round < 40; round++) {
    const scene = rollCapture(profile, 'scene', { random }).profile;
    assert.notEqual(scene.selected.scene, profile.selected.scene);
    const action = rollCapture(scene, 'action', { random }).profile;
    assert.notEqual(action.selected.action, scene.selected.action);
    const shot = rollCapture(action, 'shot', { random }).profile;
    assert.ok(CAPTURE_SHOT_KEYS.some(key => shot.selected[key] !== action.selected[key]));
    if (shot.selected.scene !== action.selected.scene || shot.selected.action !== action.selected.action) moved += 1;
    profile = shot;
  }
  assert.ok(moved <= 4, String(moved));
});

test('the shot pin covers its four parts and a ready-made shot sets them together', () => {
  const profile = toggleCapturePin(start(), 'shot');
  assert.ok(isCapturePinned(profile, 'shot') && CAPTURE_SHOT_KEYS.every(key => profile.fixed[key]));
  const lensOnly = toggleCapturePin(toggleCapturePin(profile, 'shot'), 'lens');
  assert.equal(isCapturePinned(lensOnly, 'shot'), false);
  for (const shot of CAPTURE_SHOTS) {
    const next = pickCapture(start(), shot.set, shot.zh).profile;
    settled(next);
    assert.equal(captureShot(next.selected).id, shot.id);
  }
  const random = createSeededRandom('capture-lens-pin');
  for (let round = 0; round < 30; round++) assert.equal(rollCapture(lensOnly, 'shot', { random }).profile?.selected.lens ?? lensOnly.selected.lens, lensOnly.selected.lens);
});

test('three moments share the place and the shot, and only one of them changes at a time', () => {
  const random = createSeededRandom('capture-burst');
  let tries = 0, ended = 0;
  for (let round = 0; round < 60; round++) {
    const begun = startCaptureBurst(rollCapture(start(round + 1), 'all', { random }).profile, { random });
    if (begun.error) continue;
    let profile = begun.profile;
    for (const [step, kind] of ['action', 'scene', 'action', 'shot', 'all'].entries()) {
      profile = showCaptureMoment(profile, (round + step) % 3);
      const index = captureMomentIndex(profile), result = rollCapture(profile, kind, { random });
      if (result.error) continue;
      tries += 1;
      if (!result.profile.burst) { assert.match(result.note, /已改回一張/); ended += 1; break; }
      const moments = captureMoments(result.profile);
      assert.equal(new Set(moments.map(moment => moment.selected.action)).size, 3);
      for (const moment of moments) {
        settled(moment);
        assert.deepEqual(moment.selected, { ...result.profile.selected, action: moment.selected.action, discovery: moment.selected.discovery });
      }
      assert.equal(captureMomentIndex(result.profile), index);
      if (kind === 'action') result.profile.burst.forEach((moment, at) => (at === index
        ? assert.notEqual(moment.action, profile.burst[at].action) : assert.deepEqual(moment, profile.burst[at])));
      profile = result.profile;
    }
  }
  assert.ok(tries > 150 && ended < tries / 10, `${ended}/${tries}`);
});

test('a burst survives saving, refuses a repeated action and steps back to one', () => {
  const random = createSeededRandom('capture-burst-save');
  const profile = startCaptureBurst(start(4, { selected: { ...solveCapture(start().selected, { force: { scene: 'commercial-street' } }).selected } }), { random }).profile;
  assert.deepEqual(normalizeCaptureProfile(JSON.parse(JSON.stringify(profile))), profile);
  assert.match(pickCapture(profile, { action: profile.burst[2].action }, 'x').error, /第 3 張/);
  assert.equal('burst' in endCaptureBurst(profile), false);
  // Damaged or out-of-step data falls back to a single moment.
  for (const burst of [profile.burst.slice(1), [profile.burst[0], profile.burst[0], profile.burst[1]], [{ action: 'gone' }, ...profile.burst.slice(1)]]) {
    assert.equal('burst' in normalizeCaptureProfile({ ...profile, burst }), false);
  }
  assert.equal('burst' in normalizeCaptureProfile({ ...profile, selected: { ...profile.selected, action: 'pouring-water' } }), false);
});

test('an empty place has no passer-by in front and a shared table never shows the full figure', () => {
  const random = createSeededRandom('capture-extra');
  for (const extra of [{ crowd: 'empty', framing: 'full' }, { crowd: 'packed', framing: 'full' }]) {
    let profile = solveCapture(start().selected, { extra, random });
    profile = start(1, { selected: profile.selected });
    for (let round = 0; round < 60; round++) { profile = rollCapture(profile, 'all', { extra, random }).profile; settled(profile, extra); }
  }
  assert.equal(captureFramingId({ framing: '' }, '全身鏡頭 (Full Body Shot)'), 'full');
  assert.equal(captureFramingId({ framing: 'chest' }, '全身鏡頭'), 'chest');
  assert.equal(captureFramingId({}, ''), '');
});

test('cards are grouped by cost, scenes have pictures and the sentence reads the current choice', () => {
  const profile = start(7), group = CAPTURE_GROUPS.find(({ key }) => key === 'action');
  const entries = group.options.map(option => ({ option, plan: planCapture(profile, { action: option.id }) }));
  const sections = captureSections(entries);
  assert.equal(sections.reduce((sum, section) => sum + section.entries.length, 0), group.options.length);
  assert.equal(sections[0].title, '直接可用');
  for (const scene of CAPTURE_GROUPS[0].options) assert.ok(captureScenePicture(scene.id).sourceLocationId, scene.id);
  const { scene, action } = captureSentence(profile);
  assert.deepEqual([scene, action], [captureOption('scene', profile.selected.scene).zh, captureOption('action', profile.selected.action).zh]);
});

test('three moments start from any unpinned capture, changing only the shot when it has to', () => {
  const random = createSeededRandom('capture-burst-start');
  let moved = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const profile = start(seed), { profile: next, note, error } = startCaptureBurst(profile, { random });
    assert.equal(error, undefined, 'seed ' + seed);
    assert.equal(new Set(next.burst.map(moment => moment.action)).size, 3);
    for (const moment of captureMoments(next)) settled({ ...moment, burst: undefined }, {});
    for (const key of ['scene', 'action', 'discovery']) assert.equal(next.selected[key], profile.selected[key]);
    if (JSON.stringify(next.selected) !== JSON.stringify(profile.selected)) { moved++; assert.match(note, /一起換了/); }
  }
  assert.ok(moved > 0 && moved < 20, String(moved));
});
