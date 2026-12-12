// Run against an isolated Vite origin with VITE_SAVED_CARDS_V1=true.
// No persistent browser profile, external calls, or real account access.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { digest, payloads } from './studio_flow_sample.mjs';
import { verifyRecovery } from '../webapp/src/features/saved-cards/durableRecovery.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const JSZip = createRequire(new URL('../webapp/package.json', import.meta.url))('jszip');
const origin = 'http://127.0.0.1:' + Number(process.env.STUDIO_PORT || 5197);
const url = origin + '/Virtual_Photography_Studio/';
const out = process.env.STUDIO_EVIDENCE;
if (out) await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const serialized = JSON.stringify(payloads);
const hash = rows => createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const favoriteKey = 'vps.favorites';
const button = (page, name) => page.getByRole('button', { name, exact: true });
async function newPage(value, denied = false) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 900 }, serviceWorkers: 'block',
    storageState: { cookies: [], origins: [{ origin, localStorage: [{ name: favoriteKey, value }, { name: 'vps.pageMode', value: 'page4' }] }] },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  if (denied) await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Denied', 'SecurityError'); } });
  });
  await page.route('**/*', route => new URL(route.request().url()).origin === origin
    && route.request().method() === 'GET' ? route.continue() : route.abort());
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(url);
  return page;
}
async function download(page, name) {
  const [file] = await Promise.all([page.waitForEvent('download'), button(page, name).click()]);
  assert.equal(await file.failure(), null);
  return readFile(await file.path());
}
async function checkRows(page, extra = 0) {
  await button(page, '全部來源 (' + (payloads.length + extra) + ')').waitFor();
  const rows = await page.evaluate(async key => {
    const { DATABASE, openDatabase } = await import(new URL('./src/features/saved-cards/durableStore.js', location.href));
    const db = await openDatabase(DATABASE, () => {});
    try {
      const all = await new Promise((resolve, reject) => {
        const request = db.transaction('cards').objectStore('cards').getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      return { payloads: all.sort((a, b) => a.orderKey - b.orderKey).map(row => row.payload), original: localStorage.getItem(key) };
    } finally { db.close(); }
  }, favoriteKey);
  assert.equal(rows.original === serialized, true, 'legacy raw snapshot changed');
  assert.equal(rows.payloads.length, payloads.length + extra);
  assert.equal(hash(rows.payloads.slice(extra)), digest);
}
async function capture(page, name) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
  if (out) await page.screenshot({ path: join(out, name + '.png') });
}
try {
  const page = await newPage(serialized);
  await checkRows(page);
  await page.reload();
  await checkRows(page);
  await capture(page, '150-reopened');
  const archive = await download(page, 'Download');
  const zip = await JSZip.loadAsync(archive);
  assert.equal(Object.keys(zip.files).filter(file => file.endsWith('.md')).length, payloads.length);
  const backup = await verifyRecovery(new Blob([await download(page, '下載核對備份')]));
  assert.equal(backup.entries.cards.length, payloads.length);
  assert.equal(backup.source.raw[favoriteKey] === serialized, true);
  await button(page, 'Prompt 工作台').click();
  await button(page, '加入最愛').click();
  await button(page, 'Saved Cards').click();
  await checkRows(page, 1);
  await page.reload();
  await checkRows(page, 1);
  const second = await page.context().newPage();
  await second.route('**/*', route => new URL(route.request().url()).origin === origin
    && route.request().method() === 'GET' ? route.continue() : route.abort());
  second.on('pageerror', error => errors.push(error.message));
  second.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await second.goto(url);
  await checkRows(second, 1);
  await button(page, '清空全部收藏（151）').click();
  await button(second, 'Prompt 工作台').click();
  await button(second, '加入最愛').click();
  await button(second, 'Saved Cards').click();
  await checkRows(second, 2);
  await page.waitForFunction(() => document.querySelector('dialog .danger')?.disabled);
  await page.keyboard.press('Escape');
  await checkRows(page, 2);
  await second.close();
  await page.close();
  console.log('Intact on reopen, ZIP and backup verified, stale confirmation rejected, 152 intact');
  const restored = await newPage('[]');
  await restored.getByText('本機已保存 0 張', { exact: true }).waitFor();
  await restored.locator('input[type="file"][accept*=".zip"]').setInputFiles({
    buffer: archive, mimeType: 'application/zip', name: 'studio-backup.zip',
  });
  await button(restored, '全部來源 (150)').waitFor({ timeout: 60000 });
  const roundtrip = await verifyRecovery(new Blob([await download(restored, '下載核對備份')]));
  const versions = row => ({ g: row.g, z: row.z, m: row.m, nb: row.nb, e: row.e });
  const original = new Map(payloads.map(item => [item.i, versions(item)]));
  for (const [, row] of roundtrip.entries.cards) {
    assert.deepEqual(versions(row.payload), original.get(row.cardId), row.cardId);
    original.delete(row.cardId);
  }
  assert.equal(original.size, 0);
  await restored.close();
  console.log('ZIP reimport verified against all original IDs and output texts');
  const corrupt = await newPage('{bad');
  await corrupt.locator('.studio-warning').waitFor();
  await capture(corrupt, 'corrupt');
  assert.equal(await corrupt.evaluate(key => localStorage.getItem(key), favoriteKey), '{bad');
  assert.ok(await corrupt.locator('.studio-management button').isDisabled());
  const saved = await verifyRecovery(new Blob([await download(corrupt, '下載核對備份')]));
  assert.equal(saved.source.raw[favoriteKey], '{bad');
  await corrupt.close();
  const denied = await newPage('[]', true);
  await button(denied, '加入最愛').waitFor();
  await button(denied, '加入最愛').click();
  await button(denied, 'Saved Cards').click();
  await denied.locator('.studio-warning').waitFor();
  await button(denied, '全部來源 (1)').waitFor();
  assert.ok(await denied.locator('.studio-management button').isDisabled());
  await capture(denied, 'denied');
  const draft = await JSZip.loadAsync(await download(denied, '下載本頁全部收藏'));
  assert.equal(Object.keys(draft.files).filter(file => file.endsWith('.md')).length, 1);
  await denied.close();
  assert.deepEqual(errors, []);
  console.log('Corrupt original preserved, denied storage retained a downloadable draft');
} finally { await browser.close(); }
