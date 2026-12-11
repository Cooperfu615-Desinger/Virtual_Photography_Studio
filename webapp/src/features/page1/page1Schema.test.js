import { OPTIONAL_MIDJOURNEY_KEYS } from '../../lib/engine/midjourneyParameterContract.js';
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SINGLE_POSE_CONTROL_KEYS,
  SECTION_SUBPANELS,
  WORKSPACE_SECTIONS,
  getSectionKeys,
} from './page1Schema.js';
import { RETIRED_POSE_COMPOSER_KEYS } from './retiredPoseLocks.js';

test('PAGE1 workspace schema defines every navigation section and unique panel ids', () => {
  assert.deepEqual(WORKSPACE_SECTIONS.map((section) => section.id), [
    'character',
    'pose',
    'wardrobe',
    'scene',
    'photography',
    'midjourney',
  ]);

  WORKSPACE_SECTIONS.forEach(({ id }) => {
    const panelIds = SECTION_SUBPANELS[id].map((panel) => panel.id);
    assert.ok(panelIds.length > 0);
    assert.equal(new Set(panelIds).size, panelIds.length);
    assert.ok(getSectionKeys(id).length > 0);
  });
});

test('MJ parameters have a dedicated F section and stay outside engine random controls', () => {
  assert.deepEqual(getSectionKeys('midjourney'), [
    'mjVersionId',
    'mjAspectRatio',
    'mjRawMode',
    'mjStylize',
    'mjChaos',
    'mjWeirdness',
    'mjResolution',
    ...OPTIONAL_MIDJOURNEY_KEYS,
  ]);
  assert.equal(SECTION_SUBPANELS.midjourney[0].randomization, 'excluded');
});

test('Z-Image exact visible text has a dedicated opt-in scene panel', () => {
  const panel = SECTION_SUBPANELS.scene.find((entry) => entry.id === 'visible-text');

  assert.ok(panel);
  assert.equal(panel.randomization, 'excluded');
  assert.deepEqual(panel.keys, [
    'zImageVisibleTextEnabled',
    'zImageVisibleTextContent',
    'zImageVisibleTextLanguage',
    'zImageVisibleTextPlacement',
  ]);
});

// expression-pose-v2 P5a (2026-10-20): the single B panel keys replace the free composer.
test('single pose keys are the action, gesture, prop, head and gaze; the seven composer layers are retired', () => {
  assert.deepEqual(SINGLE_POSE_CONTROL_KEYS, ['specifiedActionId', 'gestureId', 'propId', 'headPostureId', 'gazeId']);
  assert.deepEqual(RETIRED_POSE_COMPOSER_KEYS, [
    'poseBaseId', 'poseOrientationId', 'poseArrangementId', 'poseHandId', 'posePropId', 'poseHeadId', 'poseAnchorId',
  ]);
  const singlePanelKeys = SECTION_SUBPANELS.pose.find((panel) => panel.id === 'single').keys;
  for (const key of RETIRED_POSE_COMPOSER_KEYS) assert.equal(singlePanelKeys.includes(key), false, key);
});

test('duo wardrobe schema exposes both role waist-accessory controls in the accessories panel', () => {
  const accessoryPanel = SECTION_SUBPANELS.wardrobe.find((panel) => panel.id === 'accessories');

  assert.ok(accessoryPanel.keys.includes('waistAccessoryAId'));
  assert.ok(accessoryPanel.keys.includes('waistAccessoryBId'));
});

test('photography navigation omits the retired capture-style control', () => {
  assert.equal(getSectionKeys('photography').includes('captureStyleId'), false);
});
