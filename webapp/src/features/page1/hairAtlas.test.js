import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { getLockControls } from '../../lib/engine.js';

test('hair atlas covers the same issued styles for single and both duo controls', () => {
  const atlas = JSON.parse(readFileSync(new URL('./hairAtlas.json', import.meta.url), 'utf8'));
  const controls = getLockControls();
  for (const key of ['hairstyleId', 'hairstyleAId', 'hairstyleBId']) {
    const { options } = controls.find(control => control.key === key);
    const ids = options.filter(option => !['全無', '隨機'].includes(option.zh)).map(option => option.id);
    assert.deepEqual(Object.keys(atlas).sort(), ids.sort(), key);
  }
  const files = readdirSync(new URL('./hairAtlas/', import.meta.url)).filter(file => file.endsWith('.webp'));
  assert.deepEqual(Object.values(atlas).sort(), files.sort());
});
