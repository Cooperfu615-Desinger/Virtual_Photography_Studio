// Invoked by studio_sync_emulator.mjs --browser with the default Vite server
// on 5175. Replace credentials and the login event only. All reads, writes,
// and deletion transactions use the app's repository against loopback.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { doc, setDoc } from '../webapp/node_modules/firebase/firestore/dist/index.mjs';

const origin = 'http://127.0.0.1:5175';
const key = 'vps.favorites';
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const row = (i, o = 'page1') => ({
  v: 3, i, o, d: '2026-12-13', s: i, g: i, extension: { original: true },
  cloudUpdatedAt: '2026-12-13T00:00:00Z',
});

export async function checkCloudClear({ projectId, port, permitted, client }) {
  assert.match(projectId, /^demo-vps-sync-/);
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch();
  const out = process.env.STUDIO_EVIDENCE;
  if (out) await mkdir(out, { recursive: true });
  try {
    for (const width of [1440, 390]) {
      const uid = 'clear-ui-' + width;
      const token = { sub: uid, email: permitted };
      const peer = client(uid, token);
      const put = payload => setDoc(doc(peer.db, 'users', uid, 'favorites', encodeURIComponent(payload.i)), payload);
      const remoteIds = async () => (await peer.loadRemote(uid)).map(record => record.i).sort();
      const a = row('a/人物');
      const b = row('b', 'page2');
      await Promise.all([put(a), put(b)]);
      const context = await browser.newContext({
        viewport: { width, height: width === 390 ? 900 : 1000 }, serviceWorkers: 'block',
        storageState: { cookies: [], origins: [{ origin, localStorage: [
          { name: 'vps.pageMode', value: 'page4' },
          { name: key, value: JSON.stringify([row('local')]) },
        ] }] },
      });
      const failures = [];
      await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin === 'http://127.0.0.1:' + port) return route.continue();
        if (url.origin !== origin || route.request().method() !== 'GET') {
          failures.push('Unexpected network request ' + url.origin);
          return route.abort();
        }
        if (url.pathname.endsWith('/lib/firebase.js')) {
          const source = await (await route.fetch({ maxRedirects: 0 })).text();
          const sdk = name => JSON.stringify(source.match(new RegExp('from "([^"]+/firebase_' + name + '[.]js[^"]*)"'))[1]);
          return route.fulfill({ contentType: 'text/javascript', body: [
            'import { initializeApp } from ' + sdk('app'),
            'import { initializeFirestore, connectFirestoreEmulator } from ' + sdk('firestore'),
            'export const firebaseApp = initializeApp({projectId: ' + JSON.stringify(projectId) + '})',
            'export const firebaseDb = initializeFirestore(firebaseApp, {host:"127.0.0.1:' + port + '",ssl:false})',
            'connectFirestoreEmulator(firebaseDb,"127.0.0.1",' + port + ', {mockUserToken:' + JSON.stringify(token) + '})',
            'export const firebaseAuth=null, googleAuthProvider=null, isEmailAllowed=()=>true, isFirebaseConfigured=true',
          ].join('\n') });
        }
        if (url.pathname.endsWith('/lib/favoritesRepository.js') && !url.searchParams.has('real')) {
          return route.fulfill({ contentType: 'text/javascript', body: [
            'export * from "' + url.pathname + '?real"',
            'export function subscribeToFavoriteAuth(fn) {',
            ' window.testLogout = () => fn({status:"signed-out",user:null});',
            ' fn({status:"signed-in",user:{uid:"' + uid + '",email:"test@example.test"}});',
            ' return () => {};',
            '}',
          ].join('\n') });
        }
        return route.continue();
      });
      const page = await context.newPage();
      page.setDefaultTimeout(20000);
      page.on('pageerror', error => failures.push(error.message));
      page.on('console', msg => { if (msg.type() === 'error') failures.push(msg.text()); });
      try {
        await page.goto(origin + '/Virtual_Photography_Studio/');
        const connected = page.getByText(/收藏雲端已連線/).first();
        await connected.waitFor();
        await button(page, 'Prompt 工作台 (2)').click();
        const all = button(page, /^清除全部收藏/);
        const filtered = button(page, /^清除目前篩選/);
        const confirm = button(page, '確認清空全部');
        await filtered.click();
        await put(row('other-device'));
        await button(page, '確認清除篩選').click();
        await button(page, '全部來源 (1)').waitFor();
        assert.deepEqual(await remoteIds(), ['b', 'other-device']);
        assert.deepEqual((await saved(page)).map(r => r.i), ['b']);
        assert.deepEqual((await saved(page))[0].extension, b.extension);

        // A new workbench card uses the actual asynchronous write receipt.
        await button(page, 'Prompt 工作台').click();
        await button(page, '加入最愛').click();
        await button(page, 'Saved Cards').click();
        await connected.waitFor();
        assert.equal((await remoteIds()).length, 3);
        await all.click();
        assert.match(await page.getByRole('dialog').innerText(), /test@example\.test/);
        if (out) await page.screenshot({ path: join(out, 'cloud-' + width + '.png'), animations: 'disabled' });
        await confirm.click();
        await button(page, '全部來源 (0)').waitFor();
        assert.deepEqual(await remoteIds(), ['other-device']);

        // The exact same text was re-saved by a peer after confirmation opened.
        await page.reload();
        await connected.waitFor();
        await all.click();
        await put({ ...row('other-device'), cloudUpdatedAt: '2026-12-13T00:01:00Z' });
        await confirm.click();
        await page.getByText(/雲端版本已變更/).waitFor();
        assert.deepEqual(await remoteIds(), ['other-device']);
        assert.deepEqual((await saved(page)).map(r => r.i), ['other-device']);
        await all.click();
        await page.evaluate(() => window.testLogout());
        await page.getByText(/帳號或收藏已變動/).waitFor();
        assert.ok(await confirm.isDisabled());
        await page.keyboard.press('Escape');
        assert.equal((await saved(page)).length, 1);
        assert.deepEqual(await remoteIds(), ['other-device']);
        assert.deepEqual(failures, []);
        console.log('PASS', width, 'signed-in scope, guest, late arrival, new upload, version conflict and logout');
      } catch (error) {
        console.error(failures, (await page.locator('body').innerText()).slice(0, 450));
        throw error;
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
}
