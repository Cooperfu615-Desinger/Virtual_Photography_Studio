// Exercise the real React hook, card codec and IndexedDB on an isolated origin.
// The auth observer and cloud transport are local substitutes. No Firebase
// configuration or credentials are needed. The bundle is kept in memory.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'https://hook.example.test';
const bundle = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('.', import.meta.url)),
    contents: [
      "import { StrictMode, createElement } from 'react';",
      "import { createRoot } from 'react-dom/client';",
      "import { useDurableFavorites } from './useDurableFavorites.js';",
      "import { compareRemote } from './durableRecords.js';",
      "import { registerGrokImagineResult } from '../../lib/grokImagineResult.js';",
      'window.register = registerGrokImagineResult;',
      'window.compareRemote = compareRemote;',
      "import LibraryStatus from '../../components/LibraryStatus.jsx';",
      'function Harness() {',
      '  const w = useDurableFavorites({ showToast: window.toast, connectCloud: window.connectCloud });',
      '  window.workspace = w;',
      '  return createElement(LibraryStatus, { library:w.libraryState, cloudLabel:w.cloudLabel, cloudStatus:w.cloudSyncStatus });',
      '}',
      "const root = createRoot(document.getElementById('root'));",
      'root.render(createElement(StrictMode, null, createElement(Harness)));',
    ].join('\n'),
  },
  define: { 'import.meta.env': '{}', 'process.env.NODE_ENV': '"development"' },
  jsx: 'automatic', format: 'esm', write: false, outdir: 'in-memory', bundle: true, platform: 'browser',
});
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await context.route('**/*', async route => {
    const url = route.request().url();
    if (url === origin + '/') return route.fulfill({ contentType: 'text/html', body: '<div id="root"></div>' });
    errors.push('unexpected request');
    return route.abort();
  });
  await page.goto(origin);
  await page.evaluate(async () => {
    globalThis.toasts = [];
    globalThis.toast = message => toasts.push(message);
    globalThis.remote = new Map();
    globalThis.writes = [];
    globalThis.sign = uid => auth(uid ? { status: 'signed-in', user: { uid, email: uid + '@example.test' } } :
      { status: 'signed-out', user: null });
    globalThis.connectCloud = async () => ({
      subscribeToFavoriteAuth(callback) { globalThis.auth = callback; sign(null); return () => {}; },
      loadRemote: async uid => {
        if (uid === 'denied') throw Object.assign(new Error('no permission'), { code: 'permission-denied' });
        if (globalThis.offline) throw new Error('simulated offline');
        return [...remote.values()];
      },
      sendRemote: async (uid, op, valid) => {
        if (!valid()) throw new Error('stale session');
        if (globalThis.offline) throw new Error('simulated offline');
        const current = remote.get(op.cardId) ?? null;
        const status = await compareRemote(op, current);
        if (status !== 'write') return { status, remote: current };
        writes.push([uid, op.type, op.cardId]);
        if (op.type === 'delete') remote.delete(op.cardId);
        else remote.set(op.cardId, op.payload);
        return { status: 'ack' };
      },
    });
    globalThis.card = id => ({ id, grokPrompt: id + '\n原文', summary: id, structured: {}, source: 'page1' });
  });
  await page.addScriptTag({ content: bundle.outputFiles.find(file => file.path.endsWith('.js')).text, type: 'module' });
  await page.waitForFunction(() => globalThis.workspace?.libraryState.status === 'ready' && workspace.cloudAuth.status === 'signed-out');
  console.log('PASS strict-mode mount');
  assert.equal(await page.evaluate(() => workspace.addFavoritePrompt(register(card('a'), 'Grok Imagine\n原文'))), true);
  await page.waitForFunction(() => workspace.libraryState.savedCount === 1);
  assert.equal(await page.evaluate(() => workspace.favoritePrompts[0].extraPrompts[0].text), 'Grok Imagine\n原文');
  await page.evaluate(() => {
    globalThis.previous = workspace.favoritePrompts;
    sign('A');
  });
  await page.waitForFunction(() => workspace.cloudSyncStatus === 'synced');
  assert.equal(await page.evaluate(() => workspace.clearFavoritePrompts(previous)), false);
  for (const status of ['unauthorized', 'disabled']) {
    await page.evaluate(status => auth({ status, user: status === 'unauthorized' ? { uid: 'B' } : null }), status);
    await page.waitForFunction(status => workspace.cloudAuth.status === status, status);
    assert.equal(await page.evaluate(() => workspace.libraryState.canClear), false);
    assert.equal(await page.evaluate(() => workspace.deleteFavoritePrompt('a')), false);
  }
  await page.evaluate(() => sign('denied'));
  await page.waitForFunction(() => workspace.cloudSyncStatus === 'error');
  assert.equal(await page.evaluate(() => workspace.libraryState.uid), null);
  assert.equal(await page.evaluate(() => workspace.libraryState.canDelete), false);
  await page.evaluate(() => sign('A'));
  await page.waitForFunction(() => workspace.cloudSyncStatus === 'synced');
  assert.equal(await page.evaluate(() => workspace.addFavoritePrompts([card('b'), card('c')])), true);
  await page.waitForFunction(() => workspace.libraryState.savedCount === 3 && workspace.cloudSyncStatus === 'synced');
  assert.deepEqual(await page.evaluate(() => workspace.favoritePrompts.map(item => item.id)), ['b', 'c', 'a']);
  console.log('PASS add and import');
  assert.equal(await page.evaluate(async () => {
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (value, key) {
      if (this.name === 'syncOutbox' && value.cardId === 'draft') {
        this.transaction.abort();
        throw new DOMException('Quota injection', 'QuotaExceededError');
      }
      return add.call(this, value, key);
    };
    try { return await workspace.addFavoritePrompt(card('draft')); }
    finally { IDBObjectStore.prototype.add = add; }
  }), false);
  await page.waitForFunction(() => workspace.libraryState.draftCount === 1);
  assert.deepEqual(await page.evaluate(() => [
    workspace.libraryState.canClear, workspace.libraryState.savedCount, workspace.favoritePrompts.length, remote.size,
  ]), [false, 3, 4, 3]);
  const download = page.waitForEvent('download');
  console.log('PASS quota protection');
  assert.equal(await page.evaluate(() => workspace.libraryState.backup()), true);
  const file = await download;
  assert.match(file.suggestedFilename(), /backup-only.*\.json$/);
  const chunks = [];
  for await (const chunk of await file.createReadStream()) chunks.push(chunk);
  const pack = JSON.parse(Buffer.concat(chunks).toString());
  assert.equal(pack.drafts[0].prompts[0].id, 'draft');
  assert.equal(pack.entries.cards.length, 3);
  console.log('PASS backup');
  await page.evaluate(() => {
    globalThis.remoteA = remote;
    globalThis.remote = new Map();
    sign('B');
  });
  await page.waitForFunction(() => workspace.libraryState.uid === 'B' && workspace.cloudSyncStatus === 'synced');
  assert.equal(await page.evaluate(() => workspace.libraryState.retry()), false);
  assert.equal(await page.evaluate(() => writes.some(([uid]) => uid === 'B')), false);
  await page.evaluate(() => {
    globalThis.remote = remoteA;
    sign('A');
  });
  await page.waitForFunction(() => workspace.libraryState.uid === 'A' && workspace.cloudSyncStatus === 'synced');
  assert.equal(await page.evaluate(() => workspace.libraryState.retry()), true);
  await page.waitForFunction(() => !workspace.libraryState.warning && workspace.libraryState.savedCount === 4);
  await page.evaluate(async () => {
    remote.set('a', { ...remote.get('a'), g: '不同' });
    await workspace.libraryState.retry();
  });
  await page.waitForFunction(() => workspace.libraryState.conflicts.length === 1);
  const choose = page.getByRole('button', { name: '採用雲端版本' });
  await choose.click();
  assert.ok(await page.getByRole('button', { name: '取消' }).evaluate(el => el.matches(':focus')));
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => workspace.libraryState.conflicts.length), 1);
  await choose.click();
  await page.getByRole('button', { name: '確認處理' }).click();
  await page.waitForFunction(() => workspace.favoritePrompts.some(card => card.grokPrompt === '不同'));
  assert.equal(await page.evaluate(() => workspace.deleteFavoritePrompt('draft')), true);
  await page.waitForFunction(() => workspace.libraryState.savedCount === 3 && workspace.cloudSyncStatus === 'synced');
  await page.evaluate(async () => {
    globalThis.offline = true;
    await workspace.libraryState.retry();
  });
  await page.waitForFunction(() => workspace.cloudSyncStatus === 'error' && workspace.libraryState.canClear);
  assert.equal(await page.evaluate(() => workspace.clearFavoritePrompts(workspace.favoritePrompts)), true);
  await page.waitForFunction(() => workspace.libraryState.pending === 3 && !workspace.favoritePrompts.length);
  assert.equal(await page.evaluate(() => remote.size), 3);
  await page.evaluate(async () => {
    globalThis.offline = false;
    await workspace.libraryState.retry();
  });
  await page.waitForFunction(() => !workspace.favoritePrompts.length && workspace.cloudSyncStatus === 'synced');
  assert.equal(await page.evaluate(() => remote.size), 0);

  // Keep another owner's card visible while B clears a subset of B's collection.
  assert.equal(await page.evaluate(() => workspace.addFavoritePrompt(card('keep-A'))), true);
  await page.waitForFunction(() => remote.has('keep-A') && workspace.cloudSyncStatus === 'synced');
  await page.evaluate(() => {
    globalThis.remoteA = remote;
    globalThis.remote = new Map();
    sign('B');
  });
  await page.waitForFunction(() => workspace.libraryState.uid === 'B' && workspace.cloudSyncStatus === 'synced');
  assert.equal(await page.evaluate(() => workspace.addFavoritePrompts([card('x'), card('keep-B'), card('y')])), true);
  await page.waitForFunction(() => remote.size === 3 && workspace.cloudSyncStatus === 'synced');
  await page.evaluate(() => { globalThis.beforeClear = workspace.favoritePrompts; });
  const invalid = await page.evaluate(async () => {
    const results = [];
    for (const ids of [[], null, undefined, 'x', ['x', 'x'], ['x', 'absent'], ['x', 'keep-A']]) {
      results.push(await workspace.clearFavoritePrompts(beforeClear, ids));
    }
    return results;
  });
  assert.deepEqual(invalid, Array(7).fill(false));
  assert.equal(await page.evaluate(() => workspace.libraryState.savedCount), 4);
  assert.equal(await page.evaluate(() => workspace.addFavoritePrompt(card('added'))), true);
  await page.waitForFunction(() => remote.size === 4 && workspace.cloudSyncStatus === 'synced');
  assert.equal(await page.evaluate(() => workspace.clearFavoritePrompts(beforeClear, ['x', 'y'])), false);
  await page.evaluate(async () => {
    globalThis.offline = true;
    await workspace.libraryState.retry();
  });
  await page.waitForFunction(() => workspace.cloudSyncStatus === 'error' && workspace.libraryState.canClear);
  assert.equal(await page.evaluate(() => workspace.clearFavoritePrompts(workspace.favoritePrompts, ['y', 'x'])), true);
  await page.waitForFunction(() => workspace.libraryState.pending === 2);
  assert.deepEqual(await page.evaluate(() => workspace.favoritePrompts.map(row => row.id)), ['added', 'keep-B', 'keep-A']);
  assert.equal(await page.evaluate(() => remote.size), 4);
  await page.evaluate(async () => {
    globalThis.offline = false;
    await workspace.libraryState.retry();
  });
  await page.waitForFunction(() => workspace.cloudSyncStatus === 'synced');
  assert.deepEqual(await page.evaluate(() => [...remote.keys()].sort()), ['added', 'keep-B']);
  assert.deepEqual(await page.evaluate(() => [...remoteA.keys()]), ['keep-A']);
  assert.deepEqual(await page.evaluate(() => writes.filter(([uid, type]) => uid === 'B' && type === 'delete')
    .map(([, , id]) => id).sort()), ['x', 'y']);
  console.log('PASS filtered clear keeps other owners and out-of-scope IDs, rejects invalid or stale targets, synchronizes only confirmed deletes');
  assert.deepEqual(errors, []);
  console.log('PASS StrictMode, real codec, single/batch adds, stale confirmation, quota draft, backup download, account fencing, retry, conflict resolution and scoped removal');
} finally {
  await browser.close();
}
