import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeededRandom, generatePrompts, getLockControls, getSceneDependentOptions, normalizeLocks } from '../engine.js';
import { naturalFixtureLocks } from './midjourneyNaturalFixtures.js';
import { buildPage1GenerationPromptCards } from '../page1PromptOutputs.js';
import { buildMarkdownExport, parseExportedMarkdownPrompt, parseLocksFromStandardPrompt } from '../../features/saved-cards/cardCodec.js';

import { WALL_COLORS, colorOutdoorWall, recoverOutdoorWall } from './outdoorWalls.js';
import { indoorSeatingModel } from './indoorSeating.js';
import { indoorLeaningModel } from './indoorLeaning.js';
import { indoorKneelingModel } from './indoorKneeling.js';

const controls = getLockControls();
const walls = [
  ['淺灰清水模牆', 'cast-concrete exterior wall', 'pale gray'],
  ['白漆磚牆', 'painted exterior brick wall', 'white'],
  ['米白粗灰泥牆', 'rough exterior plaster wall', 'warm off-white'],
];

for (const [name, material, original] of walls) {
  test(name + ' retains independent framing and color across outputs and restore', () => {
    const places = attr => getSceneDependentOptions([], { sceneAttributeId: attr }).locationOptions;
    const location = places('outdoor').find(item => item.zh === '戶外：' + name);
    assert.ok(location);
    assert.ok(!places('indoor').some(item => item.id === location.id));
    for (const [color, expected, count, framing, ratio] of [
      ['', original, '1', '全身鏡頭 (Full Body Shot)', '9:16'],
      ['sage-green', 'sage green', '1', '中景鏡頭 (Medium Shot)', '16:9'],
      ['dusty-pink', 'dusty pink', '2', '大頭照', '4:5'],
    ]) {
      const locks = naturalFixtureLocks({ subjectCount: count, framingId: { byZh: framing }, aspectRatio: ratio,
        sceneAttributeId: 'outdoor', locationId: location.id, wallColorId: color,
        orbitId: { byZh: color === 'sage-green' ? '右側 270 度' : '正面 0 度' },
        lightingId: { byZh: '月光夜色' }, apertureId: { byZh: 'f/11 深焦清晰' }, lightDirectionId: { byZh: '側向柔光' } });
      const [result] = generatePrompts(1, locks, [], { random: createSeededRandom('wall-portrait') });
      assert.equal(result.selection.wallColorId, color || undefined);
      for (const key of ['locationId','aspectRatio','framingId','orbitId','lightingId','lightDirectionId','apertureId']) assert.equal(result.selection[key], locks[key]);
      for (const { id, value } of buildPage1GenerationPromptCards(result)) {
        if (id === 'full-body-character') continue; // Dedicated character output owns its background.
        assert.doesNotMatch(value, /vending machine|sparse street lamps|softly lit windows/i);
        assert.ok(value.toLowerCase().includes(material + ' in ' + expected), id + ': ' + value);
      }
      const restored = parseExportedMarkdownPrompt(buildMarkdownExport(result), controls);
      assert.equal(restored.selection.wallColorId, color || undefined);
      const prose = parseLocksFromStandardPrompt(result.grokPrompt, controls).locks;
      assert.equal(prose.locationId, location.id);
      assert.equal(prose.wallColorId, color || undefined);
      assert.equal(normalizeLocks({ ...locks, locationId: '' }).wallColorId, undefined);
    }
  });
}

test('each wall retains its surface under all palette colors and offers only existing physical supports', () => {
  const locations = getSceneDependentOptions([], { sceneAttributeId: 'outdoor' }).locationOptions;
  assert.equal(WALL_COLORS.length, 6);
  for (const [name, material, original] of walls) {
    const location = locations.find(item => item.zh === '戶外：' + name);
    for (const color of WALL_COLORS) {
      const colored = colorOutdoorWall(location, color);
      assert.equal(colored.en, location.en.replace(material + ' in ' + original, material + ' in ' + color.en));
      assert.equal(recoverOutdoorWall(colored.en, locations).color.id, color.id);
    }
    const locks = { subjectCount: '1', locationId: location.id, wallColorId: 'charcoal' };
    for (const [action, model, support] of [
      ['specified-sitting-natural', indoorSeatingModel, 'ground'],
      ['specified-kneeling-seiza', indoorKneelingModel, 'ground'],
      ['specified-standing-back-lean', indoorLeaningModel, 'wall'],
      ['specified-standing-shoulder-lean', indoorLeaningModel, 'wall'],
    ]) {
      const choices = model({ ...locks, specifiedActionId: action }, location, controls);
      assert.deepEqual(choices.options.map(option => option.id), [support]);
      assert.equal(choices.selectedId, '');
    }
    assert.equal(normalizeLocks({ ...locks, importedWorldSceneMode: 'architecture', importedWorldSceneArchitectureText: 'A hallway.' }).wallColorId, undefined);
    assert.equal(normalizeLocks({ ...locks, importedWorldSceneMode: 'architecture', importedWorldSceneArchitectureText: '' }).wallColorId, 'charcoal');
    assert.equal(normalizeLocks({ ...locks, fixedCompositionSetId: 'japan-carriage-bench-front' }).wallColorId, undefined);
    assert.equal(normalizeLocks({ ...locks, wallColorId: 'unknown' }).wallColorId, undefined);
  }
});
