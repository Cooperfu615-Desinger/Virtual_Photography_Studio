// This index is local to one catalog. The selection model, stored cards and
// controls retain their existing data shapes, including legacy aliases.
function compileGarment({ en: source, garmentStructure: data }) {
  if (!source || typeof source !== 'string' || !data?.layer || !data.region) return;
  if (data.features !== undefined && !Array.isArray(data.features)) return;
  const structure = { ...data };
  const parts = [];
  let cursor = 0;
  if (data.features) {
    const features = [];
    for (const item of data.features) {
      const text = item?.text;
      if (!item?.type || !item.location || typeof text !== 'string' || !text.trim()) return;
      const start = source.indexOf(text);
      // Ambiguous, missing or overlapping text cannot be safely projected.
      if (start < cursor || start !== source.lastIndexOf(text)) return;
      if (start > cursor) parts.push(Object.freeze({ text: source.slice(cursor, start) }));
      const feature = Object.freeze({ ...item });
      features.push(feature);
      parts.push(Object.freeze({ text, feature }));
      cursor = start + text.length;
    }
    structure.features = Object.freeze(features);
  }
  if (cursor < source.length) parts.push(Object.freeze({ text: source.slice(cursor) }));
  return Object.freeze({ source, structure: Object.freeze(structure), parts: Object.freeze(parts) });
}

export function createGarmentIndex(rows) {
  const records = new Map();
  for (const item of rows) {
    const id = item?.stableId;
    if (typeof id !== 'string' || !id) continue;
    records.set(id, records.has(id) ? undefined : compileGarment(item));
  }
  return id => {
    if (typeof id !== 'string') return;
    return records.get(records.has(id) ? id : id.replace(/:[ab]$/, ''));
  };
}
