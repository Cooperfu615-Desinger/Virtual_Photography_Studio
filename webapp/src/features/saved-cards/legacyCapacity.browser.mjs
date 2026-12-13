// Real legacy hook, status UI, card codec and storage. All cards and network responses are synthetic.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const evidence = process.env.STUDIO_EVIDENCE;
if (evidence) await mkdir(evidence, { recursive: true });
const origin = 'https://legacy-capacity.example.test/';
const { outputFiles } = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('.', import.meta.url)),
    contents: `
      import { StrictMode, createElement } from 'react';
      import { createRoot } from 'react-dom/client';
      import '../../styles/studioNavigation.css';
      import '../../index.css';
      import { useFavoritesWorkspace } from './useFavoritesWorkspace.js';
      import SavedCardsWorkspace from '../../components/SavedCardsWorkspace.jsx';
      const toast = () => {};
      function Harness() {
        const w = window.workspace = useFavoritesWorkspace({ showToast: toast });
        return createElement(SavedCardsWorkspace, {
          ...w, cloudStatus: w.cloudSyncStatus, displayPrompts: w.favoritePrompts
        });
      }
      createRoot(document.getElementById('root')).render(createElement(StrictMode, null, createElement(Harness)));
    `,
  },
  plugins: [{
    name: 'mock-collection',
    setup(builder) {
      builder.onLoad({ filter: /favoritesRepository\.js$/ }, () => ({ contents: `
        export function subscribeToFavoriteAuth(fn) {
          window.login = uid => fn({status:'signed-in', user:{uid,email:uid+'@example.test'}});
          window.login('A');
          return () => {};
        }
        export async function loadCloudFavorites(uid, remember) {
          window.loads.push(uid);
          if (window.mode === 'offline' && window.loads.length === 1) throw Error('synthetic-offline');
          if (window.mode === 'switch' && uid === 'A') await new Promise(resolve => { window.release = resolve; });
          const rows = uid === 'A' ? window.remote : [];
          if (window.mode !== 'cache') remember?.(new Map(rows.map(row => [row.i, row])));
          return rows;
        }
        export const saveCloudFavorite = uid => window.sent.push(uid);
        export const saveCloudFavorites = saveCloudFavorite;
        export const deleteCloudFavorite = saveCloudFavorite;
      ` }));
      builder.onLoad({ filter: /firebase\.js$/ }, () => ({ contents: 'export const firebaseDb = {};' }));
      builder.onLoad({ filter: /favoriteTransactions\.js$/ }, () => ({ contents: `
        const send = uid => window.sent.push(uid);
        export const createFavoriteGateway = () => ({ sendRemote:send, clearConfirmed:send });
      ` }));
    },
  }],
  jsx: 'automatic', format: 'esm', bundle: true, write: false, outdir: 'in-memory',
});

async function harness(browser, mode) {
  const page = await browser.newPage({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(10000);
  const problems = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    if (mode === 'offline' && message.text().includes('synthetic-offline')) return;
    problems.push(message.text());
  });
  await page.route('**/*', route => {
    if (route.request().url() === origin && route.request().isNavigationRequest()) {
      return route.fulfill({ contentType: 'text/html', body: '<div class="container" id="root"></div>' });
    }
    problems.push(route.request().url());
    return route.abort();
  });
  await page.clock.install();
  await page.goto(origin);
  const sizes = await page.evaluate(mode => {
    const large = mode === 'budget';
    const rows = Array.from({ length: large ? 156 : 2 }, (_, n) => ({
      v: 3, i: 'fixture-' + n, d: '2026-12-01T00:00:00.000Z', o: 'page1',
      s: '合成樣本 ' + n, g: 'Synthetic ' + n, nb: '第三方輸出 ' + n,
      extension: { sequence: n, value: '甲'.repeat(large ? 4900 : 1) },
    }));
    window.mode = mode;
    window.localRaw = JSON.stringify(rows.slice(0, large ? 147 : 1));
    window.fullRaw = JSON.stringify(rows);
    window.remote = rows.slice(large ? 5 : 0).map(row => ({ ...row, cloudUpdatedAt: '2026-12-02T00:00:00.000Z' }));
    window.loads = [];
    window.sent = [];
    window.writes = [];
    window.blocked = mode === 'quota';
    localStorage.setItem('vps.favorites', window.localRaw);
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      window.writes.push(key);
      if (window.blocked) throw new DOMException('simulated storage quota', 'QuotaExceededError');
      set.call(this, key, value);
    };
    window.guarded = () => !dispatchEvent(new Event('beforeunload', { cancelable: true }));
    const size = raw => new TextEncoder().encode(raw).length;
    return [size(window.localRaw), size(window.fullRaw)];
  }, mode);
  if (mode === 'budget') assert.ok(sizes[0] < 2250000 && sizes[1] > 2250000);
  await page.addStyleTag({ content: outputFiles.find(file => file.path.endsWith('.css')).text });
  await page.addScriptTag({ type: 'module', content: outputFiles.find(file => file.path.endsWith('.js')).text });
  await page.waitForFunction(() => window.loads.length && window.workspace.cloudAuth.user?.uid === 'A');
  return { page, problems };
}

async function checkBudget(page) {
  await page.waitForFunction(() => window.workspace.favoritePrompts.length === 156 && window.guarded());
  const state = await page.evaluate(() => {
    const { cloudLabel, libraryState: library, favoritePrompts } = window.workspace;
    return {
      cloudLabel, warning: library.warning, review: library.review.map(card => card.id),
      bytes: new TextEncoder().encode(window.fullRaw).length,
      ids: favoritePrompts.map(card => card.id), canClear: library.canClear, canDelete: library.canDelete,
    };
  });
  assert.match(state.cloudLabel, /已讀取/);
  assert.doesNotMatch(state.cloudLabel, /失敗/);
  assert.match(state.warning, /上限/);
  assert.ok(state.warning.includes(state.bytes.toLocaleString('zh-TW')));
  assert.ok(state.warning.includes('2,250,000'));
  assert.deepEqual(state.ids, Array.from({ length: 156 }, (_, n) => 'fixture-' + n));
  assert.deepEqual(state.review, state.ids.slice(0, 5));
  assert.ok(!state.canClear && !state.canDelete);
  const status = page.locator('.library-legacy');
  assert.match(await status.innerText(), /本機已保存 147 張/);
  assert.match(await status.innerText(), /已讀取 151 張/);
  assert.match(await status.innerText(), /未找到 5 張/);
  assert.match(await status.innerText(), /9 張只在雲端/);
  assert.ok(await page.getByRole('button', { name: /清除全部收藏/ }).isDisabled());
  assert.ok(await page.getByRole('button', { name: '刪除這張收藏' }).first().isDisabled());
  await page.getByRole('button', { name: '重試保存' }).click();
  assert.ok(await page.evaluate(() => window.guarded() && localStorage.getItem('vps.favorites') === window.localRaw));
  assert.ok((await page.locator('.studio-warning').innerText()).includes(state.bytes.toLocaleString('zh-TW')));
  assert.deepEqual(await page.evaluate(() => window.writes), []);
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.evaluate(() => window.scrollTo(0, 0));
    assert.ok(await status.evaluate(node => {
      const { left, right, top, bottom } = node.getBoundingClientRect();
      return document.documentElement.scrollWidth <= innerWidth && left >= 0 && right <= innerWidth &&
        node.scrollWidth <= node.clientWidth && top >= node.previousElementSibling.getBoundingClientRect().bottom &&
        bottom <= node.nextElementSibling.getBoundingClientRect().top;
    }));
    if (evidence) await page.screenshot({ path: join(evidence, 'legacy-budget-' + viewport.width + '.png') });
  }
}

const browser = await chromium.launch();
await test('isolated legacy Saved Cards', async t => {
  t.after(() => browser.close());
  for (const mode of ['budget', 'quota', 'cache', 'offline', 'switch', 'stale-import', 'second-save']) await t.test(mode, async sub => {
    const { page, problems } = await harness(browser, mode);
    sub.after(() => page.close());
    if (mode === 'budget') await checkBudget(page);
    if (mode === 'quota' || mode === 'offline') {
      if (mode === 'quota') {
        await page.waitForFunction(() => window.guarded() && window.writes.length === 1);
        assert.doesNotMatch(await page.locator('.studio-warning').innerText(), /上限/);
        await page.evaluate(() => { window.blocked = false; });
      } else await page.waitForFunction(() => window.workspace.cloudSyncStatus === 'error');
      assert.ok(await page.evaluate(() => localStorage.getItem('vps.favorites') === window.localRaw));
      await page.getByRole('button', { name: mode === 'quota' ? '重試保存' : '重試同步' }).click();
      await page.waitForFunction(() => window.workspace.libraryState.canClear && !window.guarded());
      assert.ok(await page.evaluate(() => localStorage.getItem('vps.favorites') === window.fullRaw));
      if (mode === 'offline') assert.deepEqual(await page.evaluate(() => window.loads), ['A', 'A']);
    }
    if (mode === 'cache') {
      await page.waitForFunction(() => window.workspace.favoritePrompts.length === 2 && window.workspace.cloudSyncStatus !== 'loading');
      assert.match(await page.locator('.library-legacy').innerText(), /快取僅供檢視/);
      assert.ok(await page.evaluate(() => {
        const { libraryState, addFavoritePrompts } = window.workspace;
        return !libraryState.canClear && !libraryState.canDelete && !window.writes.length &&
          addFavoritePrompts([{ id: 'added', grokPrompt: 'Synthetic', source: 'page1', date: '2026-12-01' }]);
      }));
      await page.waitForFunction(() => window.workspace.favoritePrompts.length === 3);
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('vps.favorites')).map(row => row.i)),
        ['added', 'fixture-0']);
    }
    if (mode === 'switch') {
      await page.waitForFunction(() => window.release);
      await page.evaluate(() => window.login('B'));
      await page.waitForFunction(() => window.workspace.cloudAuth.user.uid === 'B' && window.workspace.libraryState.canClear);
      await page.evaluate(() => window.release());
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
      assert.deepEqual(await page.evaluate(() => [window.workspace.favoritePrompts.length, window.loads, window.writes]), [1, ['A', 'B'], []]);
    }
    if (mode === 'stale-import') {
      await page.waitForFunction(() => window.workspace.libraryState.canClear);
      await page.evaluate(() => {
        window.oldImport = window.workspace.addFavoritePrompts;
        window.login('B');
      });
      await page.waitForFunction(() => window.workspace.cloudAuth.user.uid === 'B' && window.workspace.libraryState.canClear);
      assert.equal(await page.evaluate(() => window.oldImport([{ id: 'accountA', grokPrompt: 'A' }])), false);
      assert.ok(await page.evaluate(() => localStorage.getItem('vps.favorites') === window.fullRaw));
    }
    if (mode === 'second-save') {
      await page.waitForFunction(() => window.workspace.libraryState.canClear);
      assert.equal(await page.evaluate(() => {
        window.blocked = true;
        return window.workspace.addFavoritePrompt({ id: 'previous', grokPrompt: '1', source: 'page1' });
      }), false);
      await page.waitForFunction(() => window.guarded());
      assert.equal(await page.evaluate(() => {
        window.blocked = false;
        return window.workspace.addFavoritePrompt({ id: 'second', grokPrompt: '2', source: 'page1' });
      }), true);
      await page.waitForFunction(() => window.workspace.libraryState.review.length === 2);
      assert.deepEqual(await page.evaluate(() => window.workspace.libraryState.review.map(row => row.id)), ['second', 'previous']);
    }
    // Let the debounced mutation flush run, including stale work after account changes.
    await page.clock.runFor(1600);
    assert.deepEqual(await page.evaluate(() => window.sent), []);
    assert.deepEqual(problems, []);
  });
});
