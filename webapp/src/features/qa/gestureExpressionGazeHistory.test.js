import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { preWardrobeVisibilitySource } from '../../../../scripts/lib/wardrobeVisibilityReplay.mjs';
import { preClosedEyeGazeSource, preGestureExpressionGazeSource, prePage3FieldActionsSource, prePage3LocationExpansionSource, prePage3LocationPilotSource, prePage3PersonPerformanceSource, prePage3PersonSource, preSubjectFramingSource } from '../../../../scripts/lib/gestureExpressionGazeHistoricalReplay.mjs';
import review from '../../../../scripts/lib/gestureExpressionGazeHistory.json' with { type: 'json' };

import closedEyeReview from '../../../../scripts/lib/closedEyeGazeHistory.json' with { type: 'json' };

import page3PersonReview from '../../../../scripts/lib/page3PersonHistory.json' with { type: 'json' };

import page3FieldActionsReview from '../../../../scripts/lib/page3FieldActionsHistory.json' with { type: 'json' };
import page3LocationPilot from '../../../../scripts/lib/page3LocationPilotHistory.json' with { type: 'json' };
import page3LocationExpansion from '../../../../scripts/lib/page3LocationExpansionHistory.json' with { type: 'json' };
import page3PersonPerformance from '../../../../scripts/lib/page3PersonPerformanceHistory.json' with { type: 'json' };
import subjectFraming from '../../../../scripts/lib/subjectFramingHistory.json' with { type: 'json' };
import subjectFramingCrop from '../../../../scripts/lib/subjectFramingCropHistory.json' with { type: 'json' };
import { preDistressedDenimOverallsSource, preLaceBlindfoldFabricSource, preLaceBlindfoldEyewearSource, preMainSubjectFramingSource, preSubjectFramingCropSource, preThreeHandGesturesSource } from '../../../../scripts/lib/gestureExpressionGazeHistoricalReplay.mjs';
import { preDllWritingVersionsSource, preWritingVersionsSource } from '../../../../scripts/lib/gestureExpressionGazeHistoricalReplay.mjs';
import writingVersions from '../../../../scripts/lib/promptWritingVersionHistory.json' with { type: 'json' };
import mainSubjectFraming from '../../../../scripts/lib/mainSubjectFramingHistory.json' with { type: 'json' };
import laceBlindfoldFabric from '../../../../scripts/lib/laceBlindfoldFabricHistory.json' with { type: 'json' };
import laceBlindfoldEyewear from '../../../../scripts/lib/laceBlindfoldEyewearHistory.json' with { type: 'json' };
import threeHandGestures from '../../../../scripts/lib/threeHandGesturesHistory.json' with { type: 'json' };

const readSource = path => readFileSync(new URL(`../../../../${path}`, import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
test('writing versions reverse only reviewed bytes for historical replay', () => {
  for (const file of writingVersions.files) {
    const source = preDllWritingVersionsSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(preWritingVersionsSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('drift')]);
    assert.equal(preWritingVersionsSource(file.path, unknown), unknown);
  }
});

test('shared main subject framing restores the previous sources exactly', () => {
  for (const file of mainSubjectFraming.files) {
    const source = preWritingVersionsSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(preMainSubjectFramingSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(preMainSubjectFramingSource(file.path, unknown), unknown);
  }
});

test('lace fabric wording reverses to its reviewed source and rejects unreviewed bytes', () => {
  for (const file of laceBlindfoldFabric.files) {
    const source = preWardrobeVisibilitySource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(preLaceBlindfoldFabricSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('unreviewed')]);
    assert.equal(preLaceBlindfoldFabricSource(file.path, unknown), unknown);
  }
});

test('lace blindfold restores the preceding reviewed sources exactly', () => {
  for (const file of laceBlindfoldEyewear.files) {
    const source = preLaceBlindfoldFabricSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(preLaceBlindfoldEyewearSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(preLaceBlindfoldEyewearSource(file.path, unknown), unknown);
  }
});

test('the three added gestures restore the previous reviewed sources exactly', () => {
  for (const file of threeHandGestures.files) {
    const source = preDistressedDenimOverallsSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(preThreeHandGesturesSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(preThreeHandGesturesSource(file.path, unknown), unknown);
  }
});

test('medium and cowboy framing restore the previous runtime sources exactly', () => {
  for (const file of subjectFramingCrop.files) {
    const source = preMainSubjectFramingSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(preSubjectFramingCropSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(preSubjectFramingCropSource(file.path, unknown), unknown);
  }
});

test('subject framing restores its exact previous sources and rejects unknown bytes', () => {
  for (const file of subjectFraming.files) {
    const source = preSubjectFramingCropSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(preSubjectFramingSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(preSubjectFramingSource(file.path, unknown), unknown);
  }
});

test('scene-person performance can restore each previous runtime source byte for byte', () => {
  for (const file of page3PersonPerformance.files) {
    const source = preSubjectFramingSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(prePage3PersonPerformanceSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(prePage3PersonPerformanceSource(file.path, unknown), unknown);
  }
});

test('the twelve-location expansion restores the accepted four-location pilot exactly', () => {
  assert.ok(page3LocationExpansion.files.some(file => file.path === 'webapp/src/data/page3WorldScenes.js'));
  for (const file of page3LocationExpansion.files) {
    const source = prePage3PersonPerformanceSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    const pilot = page3LocationPilot.files.find(item => item.path === file.path);
    assert.equal(file.beforeHash, pilot.afterHash, file.path);
    assert.equal(hash(prePage3LocationExpansionSource(file.path, source)), pilot.afterHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(prePage3LocationExpansionSource(file.path, unknown), unknown);
  }
});

test('the four-location pilot restores the prior PAGE3 locations and renderer exactly', () => {
  for (const file of page3LocationPilot.files) {
    const source = prePage3LocationExpansionSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(prePage3LocationPilotSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(prePage3LocationPilotSource(file.path, unknown), unknown);
  }
});

test('the separate exact inverse reconstructs every pre-addition source without rewriting old seals', () => {
  for (const file of page3FieldActionsReview.files) {
    const source = prePage3LocationPilotSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(prePage3FieldActionsSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(prePage3FieldActionsSource(file.path, unknown), unknown);
  }
  for (const file of page3PersonReview.files) {
    const source = prePage3FieldActionsSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(prePage3PersonSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(prePage3PersonSource(file.path, unknown), unknown);
  }
  for (const file of closedEyeReview.files) {
    const source = prePage3PersonSource(file.path, readSource(file.path));
    assert.equal(hash(source), file.afterHash, file.path);
    assert.equal(hash(preClosedEyeGazeSource(file.path, source)), file.beforeHash, file.path);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(preClosedEyeGazeSource(file.path, unknown), unknown);
  }
  for (const file of review.files) {
    const source = prePage3PersonSource(file.path, readSource(file.path));
    assert.equal(hash(preClosedEyeGazeSource(file.path, source)), file.afterHash, file.path);
    const original = preGestureExpressionGazeSource(file.path, source);
    assert.ok(Buffer.isBuffer(original)); assert.equal(hash(original), file.beforeHash, file.path);
    assert.equal(preGestureExpressionGazeSource(file.path, original), original);
    const unknown = Buffer.concat([source, Buffer.from('\n// unreviewed change\n')]);
    assert.equal(preGestureExpressionGazeSource(file.path, unknown), unknown);
  }
});
