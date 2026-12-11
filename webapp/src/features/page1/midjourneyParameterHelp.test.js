import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveMidjourneyOptions } from '../../lib/engine/midjourneyAdvanced.js';
import { normalizeMidjourneyParameterDraft } from './midjourneyParameterUi.js';
import { getMidjourneyParameterHelp } from './midjourneyParameterHelp.js';

function help(values) {
  const settings = Object.freeze(normalizeMidjourneyParameterDraft(values));
  return getMidjourneyParameterHelp(settings, resolveMidjourneyOptions(settings));
}

test('inline hints follow the active model, mode, resolution and image weight limit', () => {
  const v9 = help({ mjVersionId: 'v9', mjRawMode: 'raw', mjResolution: 'sd', mjTile: 'x' });
  assert.equal(v9.versionFlag, '--v 9');
  assert.match(v9.rawMode, /減少/);
  assert.match(v9.resolution, /標準解析度/);
  assert.match(v9.imageWeight, /0–3/);
  assert.match(v9.imageWeight, /網址/);
  assert.match(v9.tile, /水平/);

  const niji = help({ mjVersionId: 'niji-8', mjRawMode: 'standard', mjResolution: 'hd', mjTile: 'x' });
  assert.equal(niji.versionFlag, '--niji 8');
  assert.match(niji.rawMode, /自動美化/);
  assert.match(niji.resolution, /較高解析度/);
  assert.match(niji.imageWeight, /0–2/);
  assert.match(niji.edit, /2 張/);
  assert.doesNotMatch(niji.tile, /水平/);
  const ready = help({ mjVersionId: 'niji-8', mjImageUrls: 'https://example.com/image.jpg' });
  assert.match(ready.imageWeight, /影響越大.*0–2/);
});

test('editing and target restrictions explain why options are paused', () => {
  const edit = help({ mjVersionId: 'v9', mjEditUrls: 'https://example.com/photo.jpg', mjTile: 'y' });
  assert.equal(edit.versionFlag, '--v 8.2');
  assert.match(edit.version, /V8.2 Edit/);
  for (const hint of [edit.tile, edit.draft, edit.thinking]) assert.match(hint, /編輯/);
  const niji = help({ mjVersionId: 'niji-8', mjEditUrls: 'https://example.com/photo.jpg' });
  assert.equal(niji.versionFlag, '--niji 8');
  assert.match(niji.version, /暫停平鋪/);
  const v8 = help({ mjVersionId: 'v8-1' });
  assert.equal(v8.versionFlag, '--v 8.1');
  assert.match(v8.draft, /網頁版/);
  assert.doesNotMatch(help({ mjVersionId: 'v8-2', mjTarget: 'web' }).draft, /切換/);
});

test('aspect ratio and batch hints distinguish effective settings from saved choices', () => {
  const settings = { mjAspectRatio: '7:1', mjRatios: '3:4 4:5' };
  assert.match(help(settings).aspectRatio, /多組/);
  const repeat = help({ ...settings, mjRepeat: 2 });
  assert.match(repeat.ratios, /重複/);
  assert.match(repeat.aspectRatio, /固定/);
  const relax = help({ ...settings, mjResolution: 'hd', mjSpeed: 'relax' });
  assert.match(relax.aspectRatio, /PAGE1/);
  assert.match(relax.ratios, /Relax/);
  assert.match(relax.repeat, /Relax/);
});
