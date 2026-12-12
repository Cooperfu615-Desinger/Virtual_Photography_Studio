// Optional integration check: node webapp/src/lib/generationStorage.browser.mjs
// Playwright and Chromium may be provided externally via NODE_PATH. This test
// owns an ephemeral context and intercepts every request, including localhost.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<main>Storage fixture</main>' });
    if (!['/dllWorkspaceStorage.js', '/videoWorkspaceStorage.js'].includes(path)) return route.abort();
    return route.fulfill({ path: fileURLToPath(new URL('.' + path, import.meta.url)), contentType: 'text/javascript' });
  });
  await page.goto('http://127.0.0.1:5175/');
  const result = await page.evaluate(async () => {
    const legacy = await new Promise((resolve, reject) => {
      const request = indexedDB.open('dll_video_workspace_v1', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('workspaces');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 800;
    const src = canvas.toDataURL('image/png');
    const a = { src, id: 'a', name: 'A', originalSrc: 'old input' };
    const b = { src, id: 'b', name: 'B' };
    const tx = legacy.transaction('workspaces', 'readwrite');
    tx.objectStore('workspaces').put({
      source: a, sources: { a, b }, draft: { motion: 'motion' }, referenceVideo: { id: 'r', blob: new Blob(['ref']) },
      results: [{ requestId: 't', sourceId: 'b', status: 'queued' }],
    }, 'user1');
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
    legacy.close();
    const { videoStorage } = await import('/videoWorkspaceStorage.js');
    const writes = [];
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'media' || this.name === 'tasks') writes.push(this.name);
      return put.apply(this, args);
    };
    const old = await videoStorage.load('user1');
    await videoStorage.save('user1', old);
    const loaded = await videoStorage.load('user1');
    const original = await videoStorage.readSource('user1', loaded.sources.b);
    const firstWrites = writes.splice(0);
    await videoStorage.save('user1', { ...loaded, results: [{ requestId: 't', sourceId: 'b', status: 'running' }] });
    const again = await videoStorage.load('user1');
    const pollWrites = writes.splice(0);
    const missing = await videoStorage.readSource('other', loaded.sources.b).catch(() => null);

    const { dllWorkspaceStorage: images } = await import('/dllWorkspaceStorage.js');
    const task = { id: 't1', owner: 'u', createdAt: 1, status: 'submitting', images: [{ src }],
      snapshot: { referenceImages: [src], prompt: 'keep' } };
    await images.saveTask(task);
    writes.length = 0;
    await images.saveProgress({ ...task, status: 'running', requestId: 'id-2', sequenceIndex: 2 });
    const full = await images.readTask('u', 't1');
    const summary = (await images.load('u')).tasks[0];
    const orphanBlocked = await images.saveProgress({ ...task, id: 'other' }).then(() => false, () => true);
    return {
      legacy: old.source.src === src, migrated: loaded.source.src === src && loaded.referenceVideo.blob.size === 3,
      lazy: loaded.sources.b.summaryOnly && loaded.sources.b.src.startsWith('data:image/jpeg') && !loaded.sources.a.originalSrc,
      full: original.src === src && again.source.src === src, poll: again.results[0].status,
      firstWrites, pollWrites, isolated: !missing && !await videoStorage.load('other'),
      imagePollWrites: writes, imageStatus: full.status, secondId: full.requestId,
      summaryOK: summary.status === 'running' && !summary.snapshot.referenceImages && !summary.images[0].src,
      taskFull: full.snapshot.referenceImages[0] === src && full.images[0].src === src, orphanBlocked,
    };
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(result, {
    legacy: true, migrated: true, lazy: true, full: true, poll: 'running',
    firstWrites: ['media', 'media', 'media'], pollWrites: [], isolated: true, imagePollWrites: [],
    imageStatus: 'running', secondId: 'id-2', summaryOK: true, taskFull: true, orphanBlocked: true,
  });
  console.log('Generation IndexedDB checks passed', result);
} finally {
  await browser.close();
}
