// Test-only inverse for pre-v2 seals. Remove only the newly authored fields,
// and only from a reviewed snapshot. Unknown bytes reach the old checks intact.
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import history from './wardrobeVisibilityHistory.json' with { type: 'json' };

const hash = value => createHash('sha256').update(value).digest('hex');
const records = new Map(history.files.map(record => [record.path, record]));
export const wardrobeVisibilityHistoricalPaths = [...records.keys()];
const cache = new Map();

function withoutAnnotations(source) {
  const data = JSON.parse(source.toString());
  if (data.sections) delete data.sections.Wardrobe.properties.garmentStructure;
  else if (data.fields) {
    delete data.fields.garmentStructure;
    for (const key of Object.keys(data.paths)) {
      if (key === 'garmentStructure' || key.startsWith('garmentStructure.')) delete data.paths[key];
    }
  } else {
    for (const row of data.entries ?? Object.values(data.Wardrobe).flat()) delete row.garmentStructure;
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
  const record = records.get(path);
  // Older inverses may revisit this path hundreds of times. Different-sized
  // blobs cannot be this revision. Matching sizes still require the full hash.
  if (!record || Buffer.byteLength(source) !== record.afterBytes || hash(source) !== record.afterHash) return source;
  if (!cache.has(path)) {
    const original = record.edits ? reverseEdits(source, record) : withoutAnnotations(source);
    assert.equal(hash(original), record.beforeHash, 'Unreviewed wardrobe difference at ' + path);
    cache.set(path, original);
  }
  return Buffer.isBuffer(source) ? Buffer.from(cache.get(path)) : cache.get(path);
}
