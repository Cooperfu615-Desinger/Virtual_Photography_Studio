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

test('color thumbnails and detail images match every issued hair filename', () => {
  const atlas = JSON.parse(readFileSync(new URL('./hairAtlas.json', import.meta.url), 'utf8'));
  assert.equal(atlas['character:髮型-hairstyle:蓬鬆高馬尾:23'], 'C02.webp');
  for (const level of ['thumb', 'hd']) {
    const dir = new URL('../../../public/visual-atlas/hair-v1/' + level + '/', import.meta.url);
    assert.deepEqual(readdirSync(dir).sort(), Object.values(atlas).sort());
    for (const file of Object.values(atlas)) {
      const data = readFileSync(new URL(file, dir));
      assert.equal(data.toString('ascii', 8, 12), 'WEBP', file);
      assert.ok(data.length <= 512 * 1024, file);
    }
  }
});
