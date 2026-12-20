// Default (localStorage) Saved Cards, using only a fresh local browser context.
// Start Vite on 127.0.0.1:5175, then run node scripts/saved_cards_clear_browser.mjs.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const JSZip = createRequire(new URL('../webapp/package.json', import.meta.url))('jszip');
const origin = 'http://127.0.0.1:5175';
const url = origin + '/Virtual_Photography_Studio/';
const out = process.env.STUDIO_EVIDENCE;
if (out) await mkdir(out, { recursive: true });
const makeCard = (i, o, b) => ({
  v: 4, i, o, b, d: '2026-12-12T10:00:00.000Z',
  s: b + ' · ' + i, g: 'Studio test [' + i + ']', extension: { keep: i },
});
const matched = Array.from({ length: 41 }, (_, i) => makeCard('local-' + i, 'page1', 'Prompt 工作台'));
const others = [makeCard('人像', 'page2', '角色建模'), makeCard('街景', 'page3', '場景建模')];
const cards = [others[0], ...matched, others[1]];
const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('vps.favorites')));
const button = (root, name) => root.getByRole('button', { name, exact: true });

async function checkBackup(page, dialog, expected) {
  const [download] = await Promise.all([page.waitForEvent('download'), button(dialog, '先下載備份').click()]);
  assert.equal(await download.failure(), null);
  const zip = await JSZip.loadAsync(await readFile(await download.path()));
  const { items } = JSON.parse(await zip.file('manifest.json').async('string'));
  assert.deepEqual(items.map(item => item.sourceId), expected.map(row => row.i));
  assert.equal(Object.keys(zip.files).filter(key => key.endsWith('.md')).length, expected.length);
  for (const [i, entry] of items.entries()) {
    assert.equal(entry.source, expected[i].o);
    assert.ok((await zip.file(entry.file).async('string')).includes(expected[i].g));
  }
  assert.ok(await dialog.isVisible());
  assert.deepEqual(await stored(page), cards);
}

async function checkLayout(page, state) {
  const width = page.viewportSize().width;
  assert.equal(await page.evaluate(() => {
    const { clientWidth, scrollWidth } = document.documentElement;
    if (scrollWidth > clientWidth) return 'page overflow';
    const region = document.querySelector('dialog[open]') || document.querySelector('.saved-cards-toolbar');
    for (const el of region.querySelectorAll('button')) {
      const { left, right } = el.getBoundingClientRect();
      if (left < 0 || right > clientWidth || el.scrollWidth > el.clientWidth + 1) return el.innerText;
    }
    return null;
  }), null, width + ' ' + state);
  if (out) await page.screenshot({ path: join(out, 'clear-' + width + '-' + state + '.png'), animations: 'disabled' });
}

async function checkClear(page, dialog) {
  const toolbar = page.locator('.saved-cards-toolbar');
  const all = button(toolbar, /^清除全部收藏/);
  const filtered = button(toolbar, /^清除目前篩選/);
  const cancel = button(dialog, '取消');
  await button(toolbar, 'Download').waitFor();
  await button(toolbar, 'Import').waitFor();
  await button(page, '全部來源 (43)').waitFor();
  assert.ok(await filtered.isDisabled());
  await button(page, '刪除這張收藏').first().click();
  await button(dialog, '確認刪除').waitFor();
  await cancel.click();
  assert.deepEqual(await stored(page), cards);

  await button(page, '動作姿勢 (0)').click();
  await button(page, '查看全部收藏').waitFor();
  assert.ok(await filtered.isDisabled());
  assert.ok(await all.isEnabled());
  await button(page, 'Prompt 工作台 (41)').click();
  await button(page, 'Load More (1)').waitFor();
  assert.match(await filtered.innerText(), /41/);
  assert.match(await all.innerText(), /43/);
  await checkLayout(page, 'toolbar');
  // The all action must include the other two sources even with a filter active.
  await all.click();
  await button(dialog, '確認清空全部').waitFor();
  assert.match(await dialog.innerText(), /43/);
  await checkBackup(page, dialog, cards);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await all.evaluate(el => el.matches(':focus')));
  if (page.viewportSize().width === 1440) {
    for (const width of [320, 375, 480, 481, 700, 701, 768, 820, 821, 1100, 1101]) {
      await page.setViewportSize({ width, height: width === 320 ? 540 : 820 });
      await toolbar.scrollIntoViewIfNeeded();
      await checkLayout(page, 'toolbar');
      await all.click();
      await dialog.waitFor();
      await checkLayout(page, 'all');
      await cancel.click();
    }
    await page.setViewportSize({ width: 390, height: 640 });
    await page.locator('html').evaluate(el => {
      el.dataset.theme = 'dark';
      el.style.fontSize = '125%';
    });
    await toolbar.scrollIntoViewIfNeeded();
    await checkLayout(page, 'large-toolbar');
    await filtered.click();
    await dialog.waitFor();
    await checkLayout(page, 'large-dialog');
    await cancel.click();
    await page.locator('html').evaluate(el => {
      el.dataset.theme = 'light';
      el.style.removeProperty('font-size');
    });
    await page.setViewportSize({ width: 1440, height: 1000 });
    console.log('Toolbar and dialog breakpoints, short phone and dark enlarged text passed');
  }

  await button(page, 'Detail').click();
  await filtered.click();
  await dialog.waitFor();
  assert.ok(await cancel.evaluate(el => el.matches(':focus')));
  assert.match(await dialog.innerText(), /Prompt 工作台/);
  assert.match(await dialog.innerText(), /41/);
  await checkLayout(page, 'filtered');
  await checkBackup(page, dialog, matched);
  await button(dialog, '確認清除篩選').click();
  await button(page, '全部來源 (2)').waitFor();
  assert.deepEqual(await stored(page), others, 'retain exact non-targets including extensions');
  await page.reload();
  await button(page, '全部來源 (2)').waitFor();
  assert.deepEqual(await stored(page), others);
  await all.click();
  await button(dialog, '確認清空全部').click();
  await button(page, '全部來源 (0)').waitFor();
  assert.deepEqual(await stored(page), []);
  assert.ok(await filtered.isDisabled() && await all.isDisabled());
  await checkLayout(page, 'empty');
}

async function checkProtection(page, dialog) {
  // Fail a browser download without simulating any network or provider errors.
  await page.evaluate(() => {
    window.originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = () => { throw new Error('Synthetic ZIP failure'); };
  });
  await button(page, /^清除全部收藏/).click();
  await button(dialog, '先下載備份').click();
  await dialog.getByText(/備份失敗/).waitFor();
  assert.ok(await dialog.isVisible());
  assert.ok(await button(dialog, '確認清空全部').isDisabled());
  assert.deepEqual(await stored(page), cards);
  await page.evaluate(() => { URL.createObjectURL = window.originalCreateObjectURL; });
  await checkBackup(page, dialog, cards);
  assert.ok(await button(dialog, '確認清空全部').isEnabled());
  await button(dialog, '取消').click();
  assert.deepEqual(await stored(page), cards);

  // A change with the same ID and count must invalidate the old confirmation.
  await button(page, 'Prompt 工作台 (41)').click();
  await button(page, /^清除目前篩選/).click();
  const peer = await page.context().newPage();
  await peer.goto(url);
  const updated = cards.map(row => row.i === 'local-40' ? { ...row, g: 'Updated in another tab' } : row);
  await peer.evaluate(rows => localStorage.setItem('vps.favorites', JSON.stringify(rows)), updated);
  const confirm = button(dialog, '確認清除篩選');
  if (await confirm.isEnabled()) await confirm.click();
  await page.getByText(/其他分頁已變更收藏|帳號或收藏已變動/).first().waitFor();
  assert.deepEqual(await stored(page), updated);
}

async function checkInvalidId(page, dialog) {
  const invalid = makeCard('   ', 'page1', 'Prompt 工作台');
  const mixed = [invalid, ...others];
  await page.evaluate(rows => localStorage.setItem('vps.favorites', JSON.stringify(rows)), mixed);
  await page.reload();
  await button(page, '全部來源 (3)').waitFor();
  await button(page, /^清除全部收藏/).click();
  await dialog.getByText(/識別碼/).waitFor();
  assert.ok(await button(dialog, '確認清空全部').isDisabled());
  assert.ok(await button(dialog, '先下載備份').isDisabled());
  await button(dialog, '取消').click();
  assert.deepEqual(await stored(page), mixed);
  await button(page, '角色建模 (1)').click();
  await button(page, /^清除目前篩選/).click();
  await button(dialog, '確認清除篩選').click();
  await button(page, '全部來源 (2)').waitFor();
  assert.deepEqual(await stored(page), [invalid, others[1]]);
}

const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) for (const check of [checkClear, checkProtection, checkInvalidId]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 900 : 1000 }, serviceWorkers: 'block',
      storageState: { cookies: [], origins: [{ origin, localStorage: [
        { name: 'vps.favorites', value: JSON.stringify(cards) }, { name: 'vps.pageMode', value: 'page4' },
      ] }] },
    });
    const errors = [];
    await context.route('**/*', route => {
      const req = route.request();
      const target = new URL(req.url());
      if (req.method() !== 'GET' || target.origin !== origin) {
        errors.push('Unexpected network request ' + req.method() + ' ' + target.origin);
        return route.abort();
      }
      if (target.pathname.endsWith('/lib/favoritesRepository.js')) {
        return route.fulfill({ contentType: 'text/javascript', body: `
          export function subscribeToFavoriteAuth(fn) { fn({ status: 'signed-out', user: null }); return () => {}; }
          export function loadCloudFavorites() { throw new Error('Unexpected cloud load'); }
        ` });
      }
      return route.continue();
    });
    context.on('page', p => {
      p.on('pageerror', e => errors.push(e.message));
      p.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.goto(url);
    await button(page, '全部來源 (43)').waitFor();
    assert.deepEqual(await page.locator('.saved-cards-hero h2').evaluate(el => [
      el.textContent, getComputedStyle(el).fontSize,
    ]), ['收藏庫', '18px']);
    assert.deepEqual(await page.locator('.saved-cards-stat strong').allTextContents(), ['43','43']);
    assert(await page.locator('.saved-cards-stat').evaluateAll(stats => stats.every(stat => {
      const label = stat.querySelector('span').getBoundingClientRect();
      const count = stat.querySelector('strong').getBoundingClientRect();
      return count.left > label.right && Math.abs(label.y + label.height/2 - count.y - count.height/2) < 1;
    })));
    assert.equal(await page.locator('.saved-cards-hero .lock-subtitle, .library-legacy').count(), 0);
    await check(page, page.getByRole('dialog', { name: '確認刪除收藏' }));
    await context.close();
    assert.deepEqual(errors, []);
    console.log(width, check.name, 'passed');
  }
} finally {
  await browser.close();
}
