// Large source images live in IndexedDB. The tiny pending marker is written
// synchronously before a paid request and never contains prompts or URLs.
const DB = 'dll_video_workspace_v1';
export const pendingKey = uid => `dll_video_pending_v1:${uid}`;
function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 2);
    request.onupgradeneeded = event => {
      if (event.oldVersion === 0) request.result.createObjectStore('workspaces');
      // Leave v1 snapshots intact until the next successful atomic save.
      request.result.createObjectStore('media');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('無法開啟影片儲存空間'));
  });
}
async function transact(mode, operation) {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(['workspaces', 'media'], mode);
      tx.onerror = tx.onabort = () => reject(new Error('影片資料無法保存，請確認瀏覽器儲存空間'));
      try {
        const finish = operation(tx.objectStore('workspaces'), tx.objectStore('media'));
        tx.oncomplete = () => resolve(finish?.());
      } catch (error) { tx.abort(); reject(error); }
    });
  } finally { db.close(); }
}

// Source and reference objects are immutable across draft edits and polls.
// Register them only after a transaction commits; a failed write remains dirty.
const stored = new WeakMap();
async function thumbnail(src) {
  if (!src?.startsWith('data:image/')) return src;
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 128 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.75);
  } catch { return ''; } // The original remains available even without a preview.
}

export async function prepareVideoWrite(uid, state, preview = thumbnail) {
  const { source, sources, referenceVideo, ...settings } = state;
  const changed = [];
  const summaries = {};
  for (const [id, image] of Object.entries(sources)) {
    if (image.summaryOnly) { summaries[id] = image; continue; }
    const prior = stored.get(image);
    if (prior?.uid === uid) { summaries[id] = prior.summary; continue; }
    const summary = { id, summaryOnly: true, name: image.name, index: image.index, width: image.width, height: image.height,
      src: await preview(image.src) };
    summaries[id] = summary;
    changed.push({ key: [uid, 'image', id], value: image, summary });
  }
  if (referenceVideo && stored.get(referenceVideo)?.uid !== uid) {
    changed.push({ key: [uid, 'reference'], value: referenceVideo });
  }
  const record = { ...settings, mediaVersion: 2, sourceId: source?.id, referenceId: referenceVideo?.id, sources: summaries };
  return { record, changed, committed: () => {
    for (const { value, summary } of changed) stored.set(value, { uid, summary });
  } };
}

async function save(uid, state) {
  const write = await prepareVideoWrite(uid, state);
  await transact('readwrite', (workspaces, media) => {
    for (const { key, value } of write.changed) media.put(value, key);
    if (!state.referenceVideo) media.delete([uid, 'reference']);
    workspaces.put(write.record, uid);
  });
  write.committed();
}

async function load(uid) {
  const { record, source, reference } = await transact('readonly', (workspaces, media) => {
    const request = workspaces.get(uid);
    let image, file;
    request.onsuccess = () => {
      const data = request.result;
      if (data?.mediaVersion !== 2) return;
      if (data.sourceId) image = media.get([uid, 'image', data.sourceId]);
      if (data.referenceId) file = media.get([uid, 'reference']);
    };
    return () => ({ record: request.result, source: image?.result, reference: file?.result });
  });
  if (record?.mediaVersion !== 2) return record;
  if ((record.sourceId && source?.id !== record.sourceId) || (record.referenceId && reference?.id !== record.referenceId)) {
    throw new Error('影片素材缺失，請保留原始資料並重新開啟工作區');
  }
  if (source) stored.set(source, { uid, summary: record.sources[source.id] });
  if (reference) stored.set(reference, { uid });
  return { draft: record.draft, selected: record.selected, results: record.results,
    sources: record.sources, source: source || null, referenceVideo: reference || null };
}

export const videoStorage = {
  load,
  save,
  async readSource(uid, summary) {
    const source = await transact('readonly', (_, media) => {
      const request = media.get([uid, 'image', summary.id]);
      return () => request.result;
    });
    if (source?.id !== summary.id || !source?.src) throw new Error('此紀錄的來源圖片已無法取得，請重新上傳圖片');
    stored.set(source, { uid, summary });
    return source;
  },
  pending: uid => {
    const raw = localStorage.getItem(pendingKey(uid));
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (!/^[a-f0-9-]{36}$/.test(value.requestId || '') || value.uid !== uid) throw new Error('影片追蹤資料格式不符，請保留資料並確認雲端作業');
    return value;
  },
  setPending: (uid, value) => value ? localStorage.setItem(pendingKey(uid), JSON.stringify(value)) : localStorage.removeItem(pendingKey(uid)),
};
