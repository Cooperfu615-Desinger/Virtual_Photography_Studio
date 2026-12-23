import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { getLockControls } from '../../lib/engine.js';
import { accessoryCatalog, offered } from '../page1/wornAccessories.js';
import { withPicture } from './jewelry.js';

test('every offered jewelry style has a picture that exists', () => {
  const catalog = accessoryCatalog(getLockControls());
  const items = new Map(Object.values(catalog.groups).flatMap(group => group.slots.flatMap(slot => offered(catalog, slot))).map(item => [item.id, item]));
  assert.equal(items.size, 170);
  for (const item of items.values()) assert.ok(existsSync(new URL('../../../public/'+withPicture(item).image, import.meta.url)), item.zh);
  const retired = { id:'retired-style', zh:'舊款' };
  assert.equal(withPicture(retired), retired);
  assert.equal(withPicture(undefined), undefined);
});
