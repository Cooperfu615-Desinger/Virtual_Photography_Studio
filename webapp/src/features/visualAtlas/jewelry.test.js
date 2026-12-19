import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import pictures from '../../data/jewelryThumbnails.json' with {type:'json'};
import { jewelrySource } from './jewelry.js';

test('jewelry respects eligible slots and keeps a resolved random preview separate from the selection', () => {
  const options = Object.keys(pictures).map(id => ({id}));
  const all = jewelrySource(options[0],'random',options,false,assert.fail);
  assert.equal(all.items.length,170);
  for (const item of all.items) assert.ok(existsSync(new URL('../../../public/'+item.image,import.meta.url)));
  assert.equal(all.value,'random');
  assert.equal(all.preview.id,options[0].id);
  const locked = jewelrySource(options[0],options[0].id,options.slice(0,1),true,assert.fail);
  assert.equal(locked.items.length,1);
  assert.ok(locked.disabled);
});
