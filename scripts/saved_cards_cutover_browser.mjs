// Run with the default build on loopback, no Firebase configuration or shared profile.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyRecovery } from '../webapp/src/features/saved-cards/durableRecovery.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'http://127.0.0.1:' + Number(process.env.STUDIO_PORT || 5175);
const base = origin + '/Virtual_Photography_Studio/';
const url = base + 'saved-cards-migrate.html';
const out = process.env.STUDIO_EVIDENCE;
if (out) await mkdir(out, { recursive: true });
const cards = Array.from({ length: 147 }, (_, i) => ({
  v: 4, i: 'test-' + i, o: 'page1', b: 'Prompt 工作台', d: '2026-12-12T10:00:00.000Z',
  s: '合成卡片 ' + i, g: 'private-合成📷\n' + i, extension: { keep: i },
}));
const original = {
  'vps.favorites': ' ' + JSON.stringify(cards) + '\n', 'vps.prompts': null,
  'vps.viewMode': null, 'vps.savedCardsMigration': 'feed-to-favorites-v1',
};
const seed = Object.entries({ ...original, 'vps.pageMode': 'page4' })
  .filter(([, value]) => value !== null).map(([name, value]) => ({ name, value }));

async function run(browser, viewport, stale) {
  const page = await browser.newPage({
    viewport, serviceWorkers: 'block',
    storageState: { cookies: [], origins: [{ origin, localStorage: seed }] },
  });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  await page.route('**/*', route => {
    const request = route.request();
    const target = new URL(request.url());
    if (target.origin === origin && request.method() === 'GET' &&
        !(page.url() === url && /firebase/i.test(target.pathname))) return route.continue();
    errors.push(request.url());
    return route.abort();
  });
  const file = page.locator('input[type=file]');
  const checkbox = page.getByRole('checkbox');
  const button = page.getByRole('button', { name: '只切換此瀏覽器', exact: true });
  const status = text => page.getByRole('status').filter({ hasText: text }).waitFor();
  const storage = () => page.evaluate(async keys => ({
    raw: Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])),
    marker: localStorage.getItem('vps.savedCardsPersistence'),
    db: (await indexedDB.databases()).filter(d => d.name === 'vps_saved_cards'),
  }), Object.keys(original));
  const untouched = { raw: original, marker: null, db: [] };
  async function capture(name) {
    assert.equal(page.url(), url);
    assert.doesNotMatch(await page.locator('body').innerText(), /private-/);
    assert.ok(await page.evaluate(() => {
      const { clientWidth, scrollWidth } = document.documentElement;
      return scrollWidth <= clientWidth && [...document.querySelectorAll('input,button')].every(el => {
        const box = el.getBoundingClientRect();
        return box.left >= 0 && box.right <= clientWidth && box.width > 0;
      });
    }));
    if (out) await page.screenshot({ path: join(out, 'cutover-' + viewport.width + '-' + name + '.png'), fullPage: true });
  }
  async function download(name) {
    const [item] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name, exact: true }).click()]);
    assert.equal(await item.failure(), null);
    return { name: item.suggestedFilename(), mimeType: 'application/json', buffer: await readFile(await item.path()) };
  }

  await page.goto(base + 'saved-cards-backup.html');
  const backup = await download('下載本機備份');
  await page.goto(url);
  assert.ok(await checkbox.isDisabled() && await button.isDisabled());
  assert.deepEqual(await storage(), untouched);
  await capture('initial');
  const bad = JSON.parse(backup.buffer);
  bad.entries[0].sha256 = '0'.repeat(64);
  await file.setInputFiles({ ...backup, buffer: Buffer.from(JSON.stringify(bad)) });
  await status('無法切換');
  assert.ok(await checkbox.isDisabled() && await button.isDisabled());
  assert.deepEqual(await storage(), untouched);
  await capture('invalid');

  await file.setInputFiles(backup);
  await status('核對通過，共 ' + cards.length + ' 張');
  assert.ok(await button.isDisabled());
  await checkbox.check();
  assert.ok(await button.isEnabled());
  assert.deepEqual(await storage(), untouched);
  await capture('confirmed');
  if (stale) {
    await page.evaluate(() => localStorage.setItem('vps.viewMode', 'changed'));
    await button.click();
    await status('無法切換');
    assert.deepEqual(await storage(), { ...untouched, raw: { ...original, 'vps.viewMode': 'changed' } });
    await capture('changed');
  } else {
    await button.click();
    await status('切換完成，本機已核對 ' + cards.length + ' 張');
    assert.ok(await button.isDisabled());
    const activated = await storage();
    assert.deepEqual(activated.raw, original);
    assert.deepEqual(activated.db, [{ name: 'vps_saved_cards', version: 1 }]);
    const marker = JSON.parse(activated.marker);
    assert.equal(marker.state, 'ready');
    await capture('ready');
    await page.reload();
    await file.setInputFiles(backup);
    await status('無法切換');
    assert.ok(await button.isDisabled());
    assert.deepEqual(await storage(), activated);
    await capture('existing');

    await page.goto(base);
    await page.getByRole('button', { name: '全部來源 (' + cards.length + ')', exact: true }).waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    const copy = await verifyRecovery(new Blob([(await download('下載核對備份')).buffer]));
    const meta = new Map(copy.entries.meta);
    assert.equal(meta.get('activeGeneration'), marker.generation);
    assert.equal(meta.get('library').status, 'ready');
    assert.deepEqual(copy.source.raw, original);
    assert.deepEqual(copy.source.hashes, marker.sourceHashes);
    assert.deepEqual(new Map(copy.entries.snapshots).get(meta.get('library').snapshotId), copy.source);
    assert.deepEqual(copy.entries.cards.map(([, row]) => row).sort((a, b) => a.orderKey - b.orderKey).map(row => row.payload), cards);
    for (const name of ['syncOutbox', 'syncBaselines', 'tombstones']) assert.deepEqual(copy.entries[name], []);
    assert.deepEqual(await storage(), activated);
  }
  assert.deepEqual(errors, []);
  await page.close();
}

const browser = await chromium.launch();
try {
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 900 }]) {
    await run(browser, viewport, true);
    await run(browser, viewport, false);
    console.log(viewport.width, 'backup, invalid, source drift, opt-in, reopen and isolated readback passed');
  }
} finally { await browser.close(); }
