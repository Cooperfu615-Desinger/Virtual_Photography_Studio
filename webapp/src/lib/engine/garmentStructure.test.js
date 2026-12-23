import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import database from '../../data/database.json' with { type: 'json' };
import { getCompiledCatalogForTesting, getLockControls } from '../engine.js';
import { createGarmentIndex } from './garmentStructure.js';
import history from '../../../../scripts/lib/wardrobeVisibilityHistory.json' with { type: 'json' };
import { preWardrobeVisibilitySource } from '../../../../scripts/lib/wardrobeVisibilityReplay.mjs';
import { pinPresentationSource } from '../../../../scripts/lib/presentationReplay.mjs';
import { reverseReviewedSource } from '../../../../scripts/lib/reverseReviewedSource.mjs';
import { renderWardrobe, wardrobeExamples, wardrobeLocks } from '../../../../scripts/wardrobe_visibility_matrix.mjs';

const rows = Object.values(database.Wardrobe).flat();
const jacket = rows.find(row => row.zh === '龐克風皮衣');

test('every reviewed garment has reversible, ordered literal features and an identity', () => {
  const lookup = createGarmentIndex(rows);
  const { entries } = getCompiledCatalogForTesting();
  for (const [category, items] of Object.entries(database.Wardrobe)) {
    for (const [i, row] of items.entries()) {
      const record = lookup(row.stableId);
      if (!row.garmentStructure) {
        assert.equal(record, undefined);
        continue;
      }
      assert.deepEqual(record.structure, row.garmentStructure);
      assert.equal(record.source, entries.wardrobe[category][i].en);
      assert.equal(record.parts.map(p => p.text).join(''), record.source);
      assert.deepEqual(record.parts.filter(p => p.feature).map(p => p.feature), row.garmentStructure.features ?? []);
      assert.equal(lookup(row.stableId + ':a'), record);
      assert.equal(lookup(row.stableId + ':b'), record);
      assert.equal(lookup(row.stableId + ':unknown'), undefined);
      assert.ok(Object.isFrozen(record.structure));
      assert.ok(Object.isFrozen(record.parts));
    }
  }
  assert.deepEqual(lookup(jacket.stableId).parts.map(p => p.text),
    ['punk leather jacket with ', 'metal studs', ' ', 'and prominent zipper hardware']);
});

test('custom, mismatched and ambiguous sources cannot reuse a default garment record', () => {
  const current = createGarmentIndex(rows);
  const original = structuredClone(jacket);
  const cabinet = [original];
  const local = createGarmentIndex(cabinet);
  original.garmentStructure.features[0].location = 'back';
  assert.equal(local(jacket.stableId).structure.features[0].location, 'unspecified');
  assert.equal(createGarmentIndex(cabinet)(jacket.stableId).structure.features[0].location, 'back');
  for (const item of [
    { ...jacket, en: 'unrelated coat' }, { ...jacket, garmentStructure: undefined },
    { ...jacket, en: jacket.en + ' metal studs' },
    { ...jacket, garmentStructure: { ...jacket.garmentStructure, features: [...jacket.garmentStructure.features].reverse() } },
  ]) assert.equal(createGarmentIndex([item])(jacket.stableId), undefined);
  assert.equal(createGarmentIndex([jacket, { ...jacket, en: 'other coat' }])(jacket.stableId), undefined);
  assert.equal(current(jacket.stableId).structure.features[0].location, 'unspecified');
  assert.equal(current(jacket.legacyIds?.[0]), undefined);
  assert.equal(current(''), undefined);
});

test('the source annotations are absent from locks and serialized selections', () => {
  const locks = wardrobeLocks({ ...wardrobeExamples.punk, orbitId: '背面 180 度' });
  const { prompt } = renderWardrobe(locks, 'punk-orbit-20261212');
  assert.equal(prompt.selection.outerwearId, jacket.stableId);
  assert.doesNotMatch(JSON.stringify([getLockControls(), prompt]), /garmentStructure|whenHidden/);
});

test('adjacent historical reviews distinguish same-size inputs, mutations and different target hashes', () => {
  const path = 'webapp/src/lib/engine.js';
  const hash = value => createHash('sha256').update(value).digest('hex');
  const prefix = '衣'.repeat(70000) + '\n';
  const entry = value => ({ files: [{
    path, beforeHash: hash(prefix), afterHash: hash(prefix + value),
    edits: [{ line: 1, before: [], after: [value] }],
  }] });
  const approved = entry('a');
  const other = entry('b');
  const input = Buffer.from(prefix + 'b');
  assert.equal(reverseReviewedSource(approved, path, input), input);
  const copy = Buffer.from(input);
  assert.equal(reverseReviewedSource(approved, path, copy), copy);
  assert.deepEqual(reverseReviewedSource(other, path, input), Buffer.from(prefix));
  input[input.length - 1] = 97;
  assert.deepEqual(reverseReviewedSource(approved, path, input), Buffer.from(prefix));
  assert.equal(reverseReviewedSource(approved, path, copy), copy);
  assert.equal(reverseReviewedSource(approved, path, prefix + 'b'), prefix + 'b');
  assert.equal(reverseReviewedSource(other, path, prefix + 'b'), prefix);
  assert.equal(reverseReviewedSource(other, path, prefix + 'a'), prefix + 'a');
  assert.equal(reverseReviewedSource(approved, path, prefix + 'a'), prefix);
  const bad = entry('a');
  bad.files[0].beforeHash = hash(prefix + 'x');
  assert.throws(() => reverseReviewedSource(bad, path, input), assert.AssertionError);
});

test('reviewed wardrobe inverse matches each original Git blob and passes through unrecognized inputs', () => {
  const root = fileURLToPath(new URL('../../../../', import.meta.url));
  const latest = new Map();
  const git = (base, path) => execFileSync('git', ['-C', root, 'show', base + ':' + path], { maxBuffer: 4 * 1024 * 1024 });
  for (const step of [history, ...history.revisions]) {
    for (const file of step.files) {
      const original = git(step.base, file.path);
      assert.equal(createHash('sha256').update(original).digest('hex'), file.beforeHash, file.path);
      // A caller can enter the chain at an intermediate revision, including
      // one with multibyte text. A preceding cache hit cannot bless a mutation.
      if (latest.has(file.path)) {
        const base = git(history.base, file.path);
        for (const value of [original, original.toString()]) {
          const restored = preWardrobeVisibilitySource(file.path, value);
          assert.deepEqual(restored, Buffer.isBuffer(value) ? base : base.toString());
        }
        const changed = original.toString().replace(/\n$/, ' ');
        assert.notEqual(changed, original.toString());
        assert.equal(Buffer.byteLength(changed), original.length);
        assert.equal(preWardrobeVisibilitySource(file.path, changed), changed, file.path);
      }
      latest.set(file.path, file);
    }
  }
  for (const { path, afterBytes } of latest.values()) {
    const current = pinPresentationSource(path, readFileSync(root + path));
    const original = git(history.base, path);
    assert.equal(current.length, afterBytes, path);
    assert.notDeepEqual(current, original);
    assert.deepEqual(preWardrobeVisibilitySource(path, current), original, path);
    assert.equal(preWardrobeVisibilitySource(path, current.toString()), original.toString(), path);
    const mutation = Buffer.concat([current, Buffer.from(' ')]);
    assert.equal(preWardrobeVisibilitySource(path, mutation), mutation);
    const sameLength = Buffer.from(current);
    sameLength[Math.floor(sameLength.length / 2)] ^= 1;
    assert.equal(preWardrobeVisibilitySource(path, sameLength), sameLength);
    const text = current.toString().replace(/\n$/, ' ');
    assert.equal(Buffer.byteLength(text), afterBytes);
    assert.notEqual(text, current.toString());
    assert.equal(preWardrobeVisibilitySource(path, text), text);
    assert.equal(preWardrobeVisibilitySource('unknown/' + path, current), current);
  }
});
