// Pure helpers for the DLL_PIC Pro gallery. No storage or DOM access.
const WEEKDAYS = '日一二三四五六';
const dayStart = time => { const date = new Date(time); return new Date(date.getFullYear(), date.getMonth(), date.getDate()); };

export function dayLabel(time, now = Date.now()) {
  const date = dayStart(time), today = dayStart(now);
  const days = Math.round((today - date) / 86400000);
  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  const year = date.getFullYear() === today.getFullYear() ? '' : `${date.getFullYear()}/`;
  return `${year}${date.getMonth() + 1}/${date.getDate()}（${WEEKDAYS[date.getDay()]}）`;
}

// One entry per image, newest task first, images inside a task in their own order.
// `hidden` holds the keys of images waiting for a real deletion.
export function galleryImages(tasks, hidden = new Set()) {
  return tasks.flatMap(task => (task.images || []).flatMap((image, index) => {
    const key = `${task.id}:${index}`;
    if (image.deleted || hidden.has(key)) return [];
    const label = task.snapshot.kind === 'upscale' ? `放大版本 · ${task.snapshot.scale} 倍` : `${task.snapshot.sourceLabel || '生成圖片'} · 第 ${index + 1} 張`;
    return [{ ...image, key, task, index, label }];
  }));
}

export function groupByDay(images, now = Date.now()) {
  const groups = [];
  for (const image of images) {
    const day = String(dayStart(image.task.createdAt).getTime());
    if (groups.at(-1)?.day !== day) groups.push({ day, label: dayLabel(image.task.createdAt, now), images: [] });
    groups.at(-1).images.push(image);
  }
  return groups;
}

// Old records can miss the size. Fall back to the requested ratio, then a square.
export function imageRatio({ width, height, task }) {
  let ratio = width / height;
  if (!(ratio > 0)) {
    const [w, h] = String(task.snapshot.aspectRatio || '').split(':').map(Number);
    ratio = w / h;
  }
  return ratio > 0 && Number.isFinite(ratio) ? Math.min(4, Math.max(.25, ratio)) : 1;
}

// After a deletion in the viewer, show the next image, or the previous one at the end.
export function nextKeyAfter(keys, key) {
  const index = keys.indexOf(key);
  return keys[index + 1] ?? keys[index - 1] ?? null;
}

// Turn selected images into one deletion per task.
export function deletionsByTask(images) {
  const byTask = new Map();
  for (const { task, index } of images) {
    const entry = byTask.get(task.id) || { id: task.id, indexes: [] };
    entry.indexes.push(index);
    byTask.set(task.id, entry);
  }
  return [...byTask.values()];
}
