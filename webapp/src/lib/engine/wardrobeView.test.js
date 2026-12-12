import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLockControls } from '../engine.js';
import { resolveWardrobeView, detailVisibility } from './wardrobeView.js';
import { wardrobeAngles, wardrobeLocks, wardrobeExamples, renderWardrobe } from '../../../../scripts/wardrobe_visibility_matrix.mjs';

const controls = getLockControls();
const options = key => controls.find(c => c.key === key).options;
const orbits = wardrobeAngles.map(zh => options('orbitId').find(o => o.zh === zh));
const shot = (degree, extra = {}) => ({ orbit: orbits[degree / 45], ...extra });
const names = view => [view.head.aspect, view.torso.aspect, view.pelvis.aspect];

function fromEngine(overrides, degrees = 180) {
  const locks = wardrobeLocks({ ...wardrobeExamples.punk, orbitId: wardrobeAngles[degrees / 45] }, overrides);
  const { prompt } = renderWardrobe(locks, 'v2-resolved-views');
  const pose = prompt.structured.Character.find(x => x.meta?.tags?.includes('pose_composer'))?.meta;
  const context = {
    orbit: prompt.structured.Framing.find(x => orbits.some(o => o.id === x.id)),
    lyingCamera: options('lyingCameraId').find(x => x.id === prompt.selection.lyingCameraId),
    lyingActionActive: pose?.specifiedActionId?.startsWith('specified-lying-'),
    fixedCompositionSet: options('fixedCompositionSetId').find(x => x.id === locks.fixedCompositionSetId),
    rawLocks: locks,
  };
  return { view: resolveWardrobeView(context, pose), prompt };
}

test('the eight actual orbits retain side and quarter direction at all camera heights', () => {
  const expected = [
    ['front', ''], ['front-quarter', 'left'], ['profile', 'left'], ['rear-quarter', 'left'],
    ['rear', ''], ['rear-quarter', 'right'], ['profile', 'right'], ['front-quarter', 'right'],
  ];
  for (const [i, orbit] of orbits.entries()) {
    for (const angle of options('angleId')) {
      const view = resolveWardrobeView({ orbit, angle });
      const [aspect, side] = expected[i];
      assert.deepEqual(names(view), [aspect, aspect, aspect]);
      assert.equal(view.torso.side, side);
      assert.ok(Object.isFrozen(view) && Object.isFrozen(view.torso));
    }
  }
});

test('resolved orbit is authoritative, with neither text mining nor stale selection fallback', () => {
  const rear = { id: 'custom', en: 'front pocket', meta: { tags: ['back_view', 'rear_three_quarter'] } };
  assert.deepEqual(resolveWardrobeView({ orbit: rear }).torso, { aspect: 'rear-quarter', side: '' });
  for (const orbit of [null, { zh: '背面 180 度', en: 'rear view' },
    { meta: { tags: ['back_view', 'front_view'] } }, options('orbitId').find(o => o.zh === '男友／閨蜜視角')]) {
    assert.equal(resolveWardrobeView({ orbit, rawLocks: { orbitId: orbits[4].id } }).torso.aspect, 'unknown');
  }
  assert.deepEqual(names(resolveWardrobeView(shot(180, { fixedCompositionSet: { allowsCameraVariation: false } }))),
    ['unknown', 'unknown', 'unknown']);
});

test('a head turn reveals the face without turning the jacket or belt', () => {
  for (const degree of [135, 180, 225]) {
    const { view, prompt } = fromEngine({ specifiedActionId: 'specified-standing-natural', gazeId: 'gaze-back' }, degree);
    assert.match(prompt.grokPrompt, /head turned back toward the camera/i);
    const body = degree === 180 ? 'rear' : 'rear-quarter';
    assert.deepEqual(names(view), ['front-quarter', body, body]);
    assert.equal(detailVisibility(view, { location: 'front', region: 'head' }), 'visible');
    for (const region of ['neck', 'torso', 'pelvis', 'legs']) {
      assert.equal(detailVisibility(view, { region, location: 'front' }), 'hidden');
    }
  }
  assert.deepEqual(names(resolveWardrobeView(shot(180), { poseHeadId: 'head-away-profile' })),
    ['profile', 'rear', 'rear']);
  assert.deepEqual(names(resolveWardrobeView(shot(180), { headPostureId: 'chin-slightly-raised' })),
    ['rear', 'rear', 'rear']);
});

test('lying cameras use the body plane, with a separate pelvic turn only when authored', () => {
  const prone = 'specified-lying-prone-forearms-one-knee-up';
  const supine = 'specified-lying-supine-raised-crossed-legs';
  const side = 'specified-lying-left-side-forearm';
  for (const [id, overhead, high] of [[prone, 'rear', 'rear-quarter'], [supine, 'front', 'front-quarter'], [side, 'profile', 'unknown']]) {
    for (const [camera, aspect] of [['lying-overhead', overhead], ['lying-high-side', high], ['lying-from-feet', 'unknown'], ['lying-from-head', 'unknown']]) {
      const { view, prompt } = fromEngine({ specifiedActionId: id, lyingCameraId: camera });
      assert.equal(prompt.selection.orbitId, orbits[4].id, 'paused orbit preserved for restore');
      assert.equal(view.torso.aspect, aspect, id + '/' + camera);
      assert.equal(view.pelvis.aspect, aspect);
    }
  }
  const pose = { poseOrientationId: 'lying-supine', poseArrangementId: 'lying-body-supine-side-crossed' };
  assert.deepEqual(names(resolveWardrobeView(shot(180, { lyingActionActive: true, lyingCamera: { id: 'lying-overhead' } }), pose)),
    ['front', 'front', 'profile']);
  assert.equal(resolveWardrobeView(shot(180, { lyingActionActive: true }), pose).torso.aspect, 'unknown');
});

test('phone capture ignores a paused rear lock, while fixed sets use the final permitted camera', () => {
  for (const propId of ['selfie-natural-right-arm', 'selfie-mirror-phone-visible']) {
    const { view, prompt } = fromEngine({ propId, specifiedActionId: 'specified-standing-natural' });
    assert.equal(prompt.selection.orbitId, orbits[4].id);
    assert.equal(view.torso.aspect, 'unknown');
    assert.equal(resolveWardrobeView(shot(180), { posePropId: propId }).torso.aspect, 'unknown');
  }
  for (const [fixedCompositionSetId, aspect] of [
    ['japan-carriage-bench-front', 'front'], ['japan-carriage-side-aisle', 'front-quarter'],
    ['japan-carriage-rush-hour', 'rear'], ['seaside-slope-railway-crossing', 'unknown'],
    ['concrete-wall-chesterfield-sofa', 'rear'], ['nyc-subway-bench-platform', 'rear'],
  ]) assert.equal(fromEngine({ fixedCompositionSetId }).view.torso.aspect, aspect, fixedCompositionSetId);
});

test('a restored legacy lying pose that actually speaks its orbit still uses it', () => {
  for (const poseOrientationId of ['lying-supine', 'lying-side', 'lying-prone']) {
    const { prompt, view } = fromEngine({ poseBaseId: 'lying', poseOrientationId });
    assert.match(prompt.grokPrompt, /back view/i);
    assert.equal(view.torso.aspect, 'rear');
  }
  assert.equal(resolveWardrobeView(shot(180, { observationCapture: { position: { id: 'behind-wall' } } })).torso.aspect, 'unknown');
});

test('role-specific pose input is isolated and does not reinterpret posture, eye direction or leg positions', () => {
  const context = shot(135, { subject: { count: 2 }, poseResolution: { gaze: { id: 'gaze-camera', headId: '' } } });
  const a = resolveWardrobeView(context, { poseHeadId: 'head-over-shoulder' });
  const b = resolveWardrobeView(context, { poseArrangementId: 'sitting-legs-to-side' });
  assert.deepEqual(names(a), ['front-quarter', 'rear-quarter', 'rear-quarter']);
  assert.deepEqual(names(b), ['rear-quarter', 'rear-quarter', 'rear-quarter']);
  assert.equal(fromEngine({ subjectCount: '2', duoPoseId: 'strangers-passing' }).view.torso.aspect, 'rear');
  assert.deepEqual(names(resolveWardrobeView({}, { poseArrangementId: 'standing-back-facing-turn' })),
    ['unknown', 'unknown', 'rear']);
  assert.equal(resolveWardrobeView({}, { specifiedActionId: 'specified-standing-narrow-side' }).torso.aspect, 'profile');
  assert.equal(resolveWardrobeView({}, { specifiedActionId: 'specified-standing-back-lean' }).torso.aspect, 'unknown');
});

test('front, back, wrap and side visibility stay distinct, including unlocated hardware', () => {
  const front = ['visible', 'visible', 'partial', 'hidden', 'hidden', 'hidden', 'partial', 'visible'];
  for (const [i, orbit] of orbits.entries()) {
    const view = resolveWardrobeView({ orbit });
    const at = location => detailVisibility(view, { location, region: 'torso' });
    assert.equal(at('front'), front[i]);
    assert.equal(at('back'), front[(i + 4) % 8]);
    assert.equal(at('wrap'), 'visible');
    assert.equal(at('neckline'), 'visible');
    assert.equal(at('unspecified'), 'unknown');
    if (view.torso.side) {
      assert.equal(at(view.torso.side), 'visible');
      assert.equal(at(view.torso.side === 'left' ? 'right' : 'left'), 'hidden');
    }
  }
  assert.equal(detailVisibility(resolveWardrobeView(), { location: 'front', region: 'torso' }), 'unknown');
});
