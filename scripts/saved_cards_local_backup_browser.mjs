// Serve webapp/public on loopback (BASE_URL) or use the local preview on 5175.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.BASE_URL || 'http://127.0.0.1:5175/Virtual_Photography_Studio/';
const url = new URL('saved-cards-backup.html', base.replace(/\/?$/, '/'));
assert.ok(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname));
const out = process.env.STUDIO_EVIDENCE;
if (out) await mkdir(out, { recursive: true });
const keys = ['vps.favorites', 'vps.prompts', 'vps.viewMode', 'vps.savedCardsMigration', 'vps.savedCardsPersistence'];
const rows = Array.from({ length: 156 }, (_, i) => ({ i: String(i), g: 'private-合成📷\n', extra: [i] }));
const sample = { 'vps.favorites': ' ' + JSON.stringify(rows) + '\n', 'vps.prompts': '[]',
  'vps.viewMode': 'cards', 'vps.savedCardsMigration': 'feed-to-favorites-v1' };
const scenarios = {
  populated: sample, empty: {}, malformed: { 'vps.favorites': '[private-broken', 'vps.prompts': '' },
  marked: { 'vps.savedCardsPersistence': 'v1' },
  denied: sample, changed: sample,
};

async function check(browser, viewport, scenario, data) {
  const page = await browser.newPage({ viewport, serviceWorkers: 'block' });
  const problems = [];
  page.on('console', msg => { if (msg.type() === 'error') problems.push(msg.text()); });
  page.on('pageerror', err => problems.push(err.message));
  await page.route('**/*', route => {
    if (route.request().url() === url.href && route.request().isNavigationRequest() && page.url() === 'about:blank') {
      return route.continue();
    }
    problems.push(route.request().url());
    return route.abort();
  });
  await page.addInitScript(({ data, scenario }) => {
    const storage = localStorage;
    for (const [key, value] of Object.entries(data)) storage.setItem(key, value);
    const reads = window.reads = [];
    const unexpected = window.unexpected = [];
    const watched = new Proxy(storage, {
      get(_, method) {
        if (method !== 'getItem') return unexpected.push(String(method));
        return key => {
          reads.push(key);
          if (scenario === 'denied') throw new DOMException('Denied', 'SecurityError');
          if (scenario === 'changed' && key === 'vps.favorites' && reads.indexOf(key) !== reads.length - 1) return '[]';
          return storage.getItem(key);
        };
      },
      set: (_, key) => !!unexpected.push(key),
      deleteProperty: (_, key) => !!unexpected.push(key),
    });
    Object.defineProperty(window, 'localStorage', { value: watched });
    Object.defineProperty(window, 'indexedDB', { get: () => unexpected.push('indexedDB') });
  }, { scenario, data: { ...data, 'vps.unrelated': 'private-excluded' } });
  const downloads = [];
  page.on('download', download => downloads.push(download));
  await page.goto(url.href);
  const button = page.getByRole('button', { name: '下載本機備份', exact: true });
  await button.waitFor();
  assert.deepEqual(await page.evaluate(() => window.reads), []);
  if (scenario === 'denied' || scenario === 'changed') {
    await button.click();
    const message = scenario === 'denied' ? /無法讀取本機資料/ : /讀取期間資料已變更/;
    await page.getByRole('status').filter({ hasText: message }).waitFor();
    assert.equal(downloads.length, 0);
  } else {
    const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
    assert.match(download.suggestedFilename(), /^vps-local-backup-.+\.json$/);
    const json = await readFile(await download.path(), 'utf8');
    assert.ok(!json.includes('private-excluded'));
    const backup = JSON.parse(json);
    assert.equal(backup.format, 'vps-local-backup-v1');
    assert.equal(backup.origin, url.origin);
    assert.ok(Number.isFinite(Date.parse(backup.exportedAt)));
    assert.deepEqual(backup.entries, keys.map(key => {
      const raw = data[key] ?? null;
      const sha256 = raw === null ? null : createHash('sha256').update(raw).digest('hex');
      return { key, raw, bytes: Buffer.byteLength(raw ?? ''), sha256 };
    }));
    assert.equal(downloads.length, 1);
    const warning = { populated: /156 筆/, empty: /未找到本機收藏/, malformed: /格式異常/, marked: /新版儲存標記/ };
    assert.match(await page.getByRole('status').innerText(), warning[scenario]);
    assert.deepEqual(await page.evaluate(() => window.reads), [...keys, ...keys]);
  }
  assert.ok(await button.isEnabled());
  assert.doesNotMatch(await page.locator('body').innerText(), /private-/);
  assert.deepEqual(await page.evaluate(() => window.unexpected), []);
  assert.ok((await page.evaluate(() => window.reads)).every(key => keys.includes(key)));
  assert.ok(await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const el = document.querySelector('button');
    const { left, right } = el.getBoundingClientRect();
    return document.documentElement.scrollWidth <= width && left >= 0 && right <= width && el.scrollWidth <= el.clientWidth;
  }));
  if (out) await page.screenshot({ path: join(out, 'local-backup-' + viewport.width + '-' + scenario + '.png'), fullPage: true });
  assert.deepEqual(problems, []);
  await page.close();
}

const browser = await chromium.launch();
try {
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 900 }]) {
    for (const [name, data] of Object.entries(scenarios)) await check(browser, viewport, name, data);
    console.log(viewport.width, 'read-only Saved Cards backup passed', Object.keys(scenarios));
  }
} finally {
  await browser.close();
}
