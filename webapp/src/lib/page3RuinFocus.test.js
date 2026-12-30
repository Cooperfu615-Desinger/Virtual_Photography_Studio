import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PAGE3_WORLD_SCENE_FIELD_OPTIONS,
  buildPage3WorldScenePrompt,
  buildPage3WorldSceneCinematicPrompt,
  buildPage3WorldSceneWorldPrompt,
} from './page3WorldScene.js';

const sceneBuilders = [buildPage3WorldScenePrompt, buildPage3WorldSceneCinematicPrompt, buildPage3WorldSceneWorldPrompt];

test('indoor ruins without framing never borrow street framing words', () => {
  const focusOptions = PAGE3_WORLD_SCENE_FIELD_OPTIONS.sceneFocus.filter(option => option.id && option.id !== 'none');
  for (const specialLocation of ['special-ruins-school', 'special-ruins-hospital', 'special-ruins-hotel']) {
    for (const { id: sceneFocus, en: street } of focusOptions) {
      for (const build of sceneBuilders) {
        const text = build({ specialLocation, sceneFocus });
        assert.ok(!text.includes(street), `${specialLocation} ${sceneFocus}`);
        assert.doesNotMatch(text, /storefront|shop lights|road markings|rain reflections|sidewalk|landmark or district/i);
      }
    }
  }
});
