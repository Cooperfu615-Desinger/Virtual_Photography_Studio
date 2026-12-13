// A pre-v1 browser cannot tell a deleted cloud card from a local-only draft.
// Exercise the user confirmation path with synthetic local data and stubbed IO.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'https://legacy.example.test';
const { outputFiles } = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL('.', import.meta.url)),
    contents: [
      "import { StrictMode, createElement } from 'react';",
      "import { createRoot } from 'react-dom/client';",
      "import { useFavoritesWorkspace } from './useFavoritesWorkspace.js';",
      "import LibraryStatus from '../../components/LibraryStatus.jsx';",
      'const toast = message => window.toasts.push(message);',
      'function Harness() {',
      '  const workspace = useFavoritesWorkspace({ showToast: toast }); window.workspace = workspace;',
      '  return createElement(LibraryStatus, {library:workspace.libraryState, cloudLabel:workspace.cloudLabel});',
      '}',
      "const root = createRoot(document.getElementById('root'));",
      'root.render(createElement(StrictMode, null, createElement(Harness)));',
    ].join('\n'),
  },
  plugins: [{
    name: 'local-test',
    setup(builder) {
      builder.onLoad({ filter: /favoritesRepository\.js$/ }, () => ({ contents: [
        'export function subscribeToFavoriteAuth(fn) { window.login = uid => fn({status:"signed-in", user:{uid,email:uid+"@example.test"}}); window.login("A");return ()=>{}; }',
        'export async function loadCloudFavorites(uid, remember) { remember(new Map()); return []; }',
        'export async function saveCloudFavorite() { window.sent.push("unexpected"); }',
        'export async function saveCloudFavorites() { window.sent.push("unexpected-batch"); }',
        'export async function deleteCloudFavorite() { window.sent.push("unexpected-delete"); }',
      ].join('\n') }));
      builder.onLoad({ filter: /firebase\.js$/ }, () => ({ contents: 'export const firebaseDb = {};' }));
      builder.onLoad({ filter: /favoriteTransactions\.js$/ }, () => ({ contents: [
        'export function createFavoriteGateway() { return {sendRemote:async(uid,op,guard)=>{',
        'if (!guard() || op.targetUid !== uid || op.expectedRemoteHash !== null) throw Error("stale");',
        'window.sent.push([uid, op.payload.i, op.payload.custom]);return {status:"ack"};}}; }',
      ].join('\n') }));
    },
  }],
  jsx: 'automatic', format: 'esm', bundle: true, write: false, outdir: 'in-memory',
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => route.request().url() === origin + '/'
    ? route.fulfill({ contentType: 'text/html', body: '<div id="root"></div>' }) : route.abort());
  await page.goto(origin);
  await page.evaluate(() => {
    window.sent = [];
    window.toasts = [];
    localStorage.setItem('vps.favorites', JSON.stringify(['A-1', 'A-2'].map(i =>
      ({ i, s: i, v: 4, o: 'page1', g: 'test', custom: 'preserve' }))));
  });
  await page.addScriptTag({ type: 'module', content: outputFiles.find(file => file.path.endsWith('.js')).text });
  const review = page.getByRole('button', { name: '核對這張' }).first();
  const confirm = page.getByRole('button', { name: '確認新增' });
  await page.locator('summary').click();
  await review.click();
  await page.keyboard.press('Escape');
  await review.click();
  await page.evaluate(() => window.login('B'));
  await page.waitForFunction(() => window.workspace.cloudAuth.user.uid === 'B' && window.workspace.libraryState.review.length === 2);
  assert.ok(await confirm.isDisabled());
  await page.keyboard.press('Escape');
  if (!await review.isVisible()) await page.locator('summary').click();
  assert.deepEqual(await page.evaluate(() => window.sent), []);
  await review.click();
  await confirm.click();
  await page.waitForFunction(() => window.workspace.libraryState.review.length === 1);
  assert.deepEqual(await page.evaluate(() => window.sent), [['B', 'A-1', 'preserve']]);
  await review.click();
  await page.evaluate(() => localStorage.setItem('vps.savedCardsPersistence', 'new-generation'));
  await confirm.click();
  await page.waitForFunction(() => !document.querySelector('dialog'));
  assert.equal(await page.evaluate(() => window.sent.length), 1);
  assert.deepEqual(errors, []);
  console.log('Legacy review: no silent recreation, dismiss, account change, exact fields and switched origin passed');
} finally { await browser.close(); }
