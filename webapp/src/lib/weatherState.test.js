import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePrompts, createSeededRandom, getLockControls, buildLocksFromPrompt } from './engine.js';
import { buildMarkdownExport, parseExportedMarkdownPrompt } from '../features/saved-cards/cardCodec.js';
import { buildWeatherAmbientText, weatherKindByName } from './engine/weatherState.js';

const controls = getLockControls();
const option = (key, prefix) => controls.find(control => control.key === key).options.find(item => item.zh.startsWith(prefix)).id;
const BASE = { subjectCount: '1', lightingId: option('lightingId', '雨天陰濕'), locationId: option('locationId', '戶外：新宿') };
const draw = (locks = {}) => generatePrompts(1, { ...BASE, ...locks }, [], { random: createSeededRandom('weather') })[0];
const chestUp = prompt => prompt.extraPrompts.find(entry => /chest/i.test(entry.id)).text;
const fullBody = prompt => prompt.extraPrompts.find(entry => /full/i.test(entry.id))?.text || '';
const mainTexts = prompt => [prompt.grokPrompt, prompt.zImagePrompt, prompt.midjourneyPrompt, prompt.nanoBananaPrompt];

test('戶外雨天預設寫出下雨與只濕頭髮，四個主輸出與胸上版一致', () => {
  const prompt = draw();
  for (const text of [...mainTexts(prompt), chestUp(prompt)]) {
    assert.match(text, /rain streaks clearly visible/);
    assert.match(text, /her hair is damp with rain/i);
    assert.doesNotMatch(text, /completely drenched/i);
  }
  assert.doesNotMatch(chestUp(prompt), /puddle reflections/);
  assert.doesNotMatch(fullBody(prompt), /rain streaks|damp with rain/i);
  assert.equal(prompt.selection.weatherStateId, undefined);
});

test('三段人物狀態各自寫入，衣物維持不透明', () => {
  for (const text of mainTexts(draw({ weatherStateId: 'none' }))) {
    assert.match(text, /rain streaks/);
    assert.doesNotMatch(text, /damp with rain|drenched/i);
  }
  for (const text of mainTexts(draw({ weatherStateId: 'full' }))) assert.match(text, /completely drenched.*fully opaque/is);
});

test('雪地冷光寫出飄雪與沾雪', () => {
  const lightingId = option('lightingId', '雪地冷光');
  for (const text of mainTexts(draw({ lightingId }))) assert.match(text, /snowflakes drifting[\s\S]*caught in her hair/i);
  for (const text of mainTexts(draw({ lightingId, weatherStateId: 'full' }))) assert.match(text, /hair and on her shoulders/i);
});

test('室內場景與其他環境光維持原字句', () => {
  for (const locks of [{ locationId: option('locationId', '室內：') }, { lightingId: option('lightingId', '雨後反光') }, { lightingId: option('lightingId', '冬季灰冷') }]) {
    for (const text of mainTexts(draw({ ...locks, weatherStateId: 'full' }))) assert.doesNotMatch(text, /rain streaks|drenched|snowflakes/i);
  }
  assert.equal(buildWeatherAmbientText({ lighting: { id: BASE.lightingId }, location: null }), '');
  assert.equal(weatherKindByName('雨後反光'), '');
});

test('雙人拍攝不套用', () => {
  for (const text of mainTexts(draw({ subjectCount: '2' }))) assert.doesNotMatch(text, /rain streaks|her hair is damp/i);
});

test('天氣狀態不改變其他抽選', () => {
  const [a, b] = ['hair', 'full'].map(weatherStateId => ({ ...draw({ weatherStateId }).selection }));
  delete a.weatherStateId; delete b.weatherStateId;
  assert.deepEqual(a, b);
});

test('手動選的狀態可由結果與匯出檔還原', () => {
  const prompt = draw({ weatherStateId: 'full' });
  assert.equal(prompt.selection.weatherStateId, 'full');
  assert.equal(buildLocksFromPrompt(prompt).weatherStateId, 'full');
  const restored = parseExportedMarkdownPrompt(buildMarkdownExport({ ...prompt, source: 'page1' }), controls, "x");
  assert.equal((restored.selection || restored.locks).weatherStateId, 'full');
});
