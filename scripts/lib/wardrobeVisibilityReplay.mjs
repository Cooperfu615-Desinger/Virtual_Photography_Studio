// Test-only inverse for pre-v2 seals. Remove only the newly authored fields,
// and only from a reviewed snapshot. Unknown bytes reach the old checks intact.
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import history from './wardrobeVisibilityHistory.json' with { type: 'json' };

const hash = value => createHash('sha256').update(value).digest('hex');
const records = new Map();
for (const revision of [history, ...history.revisions]) {
  for (const record of revision.files) {
    const previous = records.get(record.path) ?? [];
    if (previous.length) assert.equal(record.beforeHash, previous[0].afterHash, record.path);
    records.set(record.path, [record, ...previous]);
  }
}
export const wardrobeVisibilityHistoricalPaths = [...records.keys()];
const cache = new Map();

function withoutAnnotations(source, previous = {}) {
  const data = JSON.parse(source.toString());
  if (data.sections) delete data.sections.Wardrobe.properties.garmentStructure;
  else if (data.fields) {
    delete data.fields.garmentStructure;
    for (const key of Object.keys(data.paths)) {
      if (key === 'garmentStructure' || key.startsWith('garmentStructure.')) delete data.paths[key];
    }
  } else {
    for (const row of data.entries ?? Object.values(data.Wardrobe).flat()) {
      const id = row.stableId ?? row.id;
      if (Object.hasOwn(previous, id)) row.garmentStructure = previous[id];
      else delete row.garmentStructure;
    }
  }
  return JSON.stringify(data, null, 2) + '\n';
}

function reverseEdits(source, record) {
  const lines = source.toString().match(/[^\n]*\n|[^\n]+$/g) ?? [];
  for (const { line, before, after } of [...record.edits].reverse()) {
    assert.deepEqual(lines.slice(line, line + after.length), after, record.path);
    lines.splice(line, after.length, ...before);
  }
  return lines.join('');
}

export function preWardrobeVisibilitySource(path, source) {
  const versions = records.get(path);
  if (!versions) return source;
  // A large UTF-8 string can miss every revision. Measure it once while its
  // contents are unchanged. Matching sizes still require the full hash.
  let original = source;
  let bytes;
  for (const record of versions) {
    bytes ??= Buffer.byteLength(original);
    if (bytes !== record.afterBytes || hash(original) !== record.afterHash) continue;
    if (!cache.has(record)) {
      const before = record.edits ? reverseEdits(original, record) : withoutAnnotations(original, record.previousStructures);
      assert.equal(hash(before), record.beforeHash, 'Unreviewed wardrobe difference at ' + path);
      cache.set(record, before);
    }
    original = cache.get(record);
    bytes = undefined;
  }
  if (source === original) return source;
  return Buffer.isBuffer(source) ? Buffer.from(original) : original;
}
