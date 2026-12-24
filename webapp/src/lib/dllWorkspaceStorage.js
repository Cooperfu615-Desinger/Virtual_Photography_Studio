let DB = 'dll_pic_workspace_v1';
export function configureDllAcceptanceStorage() { DB = 'dll_pic_acceptance_v1'; }

export function summarizeTask(task) {
  const snapshot = { ...task.snapshot };
  for (const field of ['referenceImages', 'faceReference', 'sourceImage', 'referenceImage', 'mask', 'markup']) delete snapshot[field];
  return { ...task, summaryOnly: true, snapshot, images: (task.images || []).map(image => {
    const metadata = { ...image };
    delete metadata.src;
    return metadata;
  }) };
}

// Polls update only the lightweight record, so its live fields are the latest.
function withLatestProgress(task, latest) {
  if (latest) for (const key of ['status', 'progress', 'queuePosition', 'sequenceIndex', 'requestId']) task[key] = latest[key];
  return task;
}

async function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 2);
    request.onupgradeneeded = event => {
      const db = request.result;
      if (event.oldVersion === 0) {
        db.createObjectStore('tasks', { keyPath: ['owner', 'id'] });
        db.createObjectStore('drafts');
      }
      const summaries = db.createObjectStore('summaries', { keyPath: ['owner', 'id'] });
      db.createObjectStore('previews');
      // Index legacy records one at a time. Originals stay in the same store.
      const cursor = request.transaction.objectStore('tasks').openCursor();
      cursor.onsuccess = () => {
        if (!cursor.result) return;
        summaries.put(summarizeTask(cursor.result.value));
        cursor.result.continue();
      };
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transact(stores, mode, operation) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      const request = operation(tx);
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = tx.onabort = () => reject(new Error('圖片資料存取失敗，請確認瀏覽器儲存空間'));
    });
  } finally { db.close(); }
}
function read(store, key) {
  return transact(store, 'readonly', tx => tx.objectStore(store).get(key));
}
const imageRange = (owner, id) => IDBKeyRange.bound([owner, id, 0], [owner, id, Infinity]);

export const dllWorkspaceStorage = {
  summarizeTask,
  async load(owner) {
    const range = IDBKeyRange.bound([owner, ''], [owner, '\uffff']);
    const tasks = await transact('summaries', 'readonly', tx => tx.objectStore('summaries').getAll(range));
    return { tasks, draft: await read('drafts', owner) };
  },
  async readTask(owner, id) {
    const { original, latest } = await transact(['tasks', 'summaries'], 'readonly', tx => ({
      result: {
        original: tx.objectStore('tasks').get([owner, id]),
        latest: tx.objectStore('summaries').get([owner, id]),
      },
    }));
    const task = original.result;
    if (!task) throw new Error('找不到原始任務，請重新開啟工作區');
    // Keep the original inputs and materialized image bytes from the same
    // transaction, never from a summary.
    return withLatestProgress(task, latest.result);
  },
  saveProgress(task) {
    const summary = summarizeTask(task);
    return transact('summaries', 'readwrite', tx => {
      const store = tx.objectStore('summaries');
      const exists = store.getKey([task.owner, task.id]);
      exists.onsuccess = () => {
        if (exists.result === undefined) { tx.abort(); return; }
        store.put(summary);
      };
    });
  },
  saveTask(task) {
    if (task.summaryOnly) throw new Error('缺少任務原始資料');
    return transact(['tasks', 'summaries', 'previews'], 'readwrite', tx => {
      tx.objectStore('tasks').put(task);
      tx.objectStore('summaries').put(summarizeTask(task));
      tx.objectStore('previews').delete(imageRange(task.owner, task.id));
    });
  },
  // Read, change and write one record in a single transaction. `change` returns
  // the new task, null to delete it, or undefined to leave it untouched.
  async editTask(owner, id, change) {
    const outcome = {};
    await transact(['tasks', 'summaries', 'previews'], 'readwrite', tx => {
      const stores = Object.fromEntries(['tasks', 'summaries', 'previews'].map(name => [name, tx.objectStore(name)]));
      const original = stores.tasks.get([owner, id]);
      const latest = stores.summaries.get([owner, id]);
      latest.onsuccess = () => {
        const next = original.result ? change(withLatestProgress(original.result, latest.result)) : null;
        if (next === undefined) return;
        if (next === null) {
          for (const name of ['tasks', 'summaries']) stores[name].delete([owner, id]);
          stores.previews.delete(imageRange(owner, id));
          outcome.task = null;
          return;
        }
        outcome.task = summarizeTask(next);
        stores.tasks.put(next);
        stores.summaries.put(outcome.task);
        next.images.forEach((image, index) => {
          if (image.deleted) stores.previews.delete(IDBKeyRange.bound([owner, id, index], [owner, id, index, []]));
        });
      };
    });
    return outcome.task;
  },
  saveDraft: (owner, draft) => transact('drafts', 'readwrite', tx => tx.objectStore('drafts').put(draft, owner)),
  remove: (owner, id) => transact(['tasks', 'summaries', 'previews'], 'readwrite', tx => {
    for (const name of ['tasks', 'summaries']) tx.objectStore(name).delete([owner, id]);
    tx.objectStore('previews').delete(imageRange(owner, id));
  }),
  readPreview: key => read('previews', key),
  savePreview: (key, blob) => transact(['previews','tasks'], 'readwrite', tx => {
    const exists = tx.objectStore('tasks').getKey(key.slice(0, 2));
    exists.onsuccess = () => { if (exists.result) tx.objectStore('previews').put(blob, key); };
  }),
};
