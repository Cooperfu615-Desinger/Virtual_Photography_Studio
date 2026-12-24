// DLL_PIC Pro gallery check. Uses the isolated development simulator only.
// Set STUDIO_EVIDENCE to a folder to save screenshots.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = new URL(process.env.STUDIO_URL || 'http://127.0.0.1:5175/Virtual_Photography_Studio/?dllAcceptance=1');
const cards = fileURLToPath(new URL('../webapp/public/character-cards/', import.meta.url));
const sources = readdirSync(cards, { recursive: true }).filter(name => name.endsWith('.avif')).slice(0, 12)
  .map(name => `${url.pathname}character-cards/${name}`);
const TASKS = 72;
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {});

// Every ninth record has no picture, every third has two. Sizes vary.
async function seed(page) {
  await page.evaluate(async ({ sources, total, path }) => {
    const { summarizeTask } = await import(`${path}src/lib/dllWorkspaceStorage.js`);
    const db = await new Promise(resolve => { const open = indexedDB.open('dll_pic_acceptance_v1'); open.onsuccess = () => resolve(open.result); });
    const images = await Promise.all(sources.map(async src => {
      const blob = await (await fetch(src)).blob();
      const bitmap = await createImageBitmap(blob);
      const data = await new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsDataURL(blob); });
      return { src: data, width: bitmap.width, height: bitmap.height, mimeType: blob.type };
    }));
    const tx = db.transaction(['tasks', 'summaries'], 'readwrite');
    for (let i = 0; i < total; i++) {
      const failed = i % 9 === 4, count = i % 3 === 0 ? 2 : 1;
      const task = { owner: 'anonymous', id: `seed-${String(i).padStart(3, '0')}`, createdAt: Date.now() - i * 7.3 * 3600e3, status: failed ? 'failed' : 'succeeded',
        message: failed ? '服務回報忙線' : '',
        images: failed ? [] : Array.from({ length: count }, (_, k) => ({ ...images[(i * 2 + k) % images.length], meta: { seed: 1000 + i } })),
        snapshot: { modelKey: 'comfySeedream5Pro', prompt: `Still life study ${i}`, sourceId: 'custom', sourceLabel: '自訂', workspace: '完整版', aspectRatio: '1:1', resolution: '2K', count, seed: '' } };
      tx.objectStore('tasks').put(task); tx.objectStore('summaries').put(summarizeTask(task));
    }
    await new Promise(resolve => { tx.oncomplete = resolve; });
  }, { sources, total: TASKS, path: url.pathname });
}
const stored = (page, id) => page.evaluate(async id => {
  const db = await new Promise(resolve => { const open = indexedDB.open('dll_pic_acceptance_v1'); open.onsuccess = () => resolve(open.result); });
  const read = name => new Promise(resolve => { const get = db.transaction(name).objectStore(name).get(['anonymous', id]); get.onsuccess = () => resolve(get.result); });
  const [task, summary] = [await read('tasks'), await read('summaries')];
  db.close();
  const shape = record => record && record.images.map(image => ({ src: Boolean(image.src), deleted: Boolean(image.deleted), starred: Boolean(image.starred) }));
  return { task: shape(task), summary: shape(summary) };
}, id);

async function check(viewport) {
  const phone = viewport.width <= 820;
  const context = await browser.newContext({ viewport, hasTouch: phone, serviceWorkers: 'block', acceptDownloads: true });
  await context.route('**/*', route => new URL(route.request().url()).origin === url.origin && ['GET', 'HEAD'].includes(route.request().method())
    ? route.continue() : route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const evidence = name => process.env.STUDIO_EVIDENCE && page.screenshot({ path: `${process.env.STUDIO_EVIDENCE}/gallery-${viewport.width}-${name}.png` });
  const button = name => page.getByRole('button', { name, exact: true });
  const picked = name => page.getByRole('group', { name: '已選圖片' }).getByRole('button', { name, exact: true });
  const gallery = page.getByRole('dialog', { name: '圖庫' });
  const viewer = page.getByRole('dialog', { name: '檢視大圖' });
  const results = page.getByRole('region', { name: '圖片成果' });
  const opener = page.locator('.dll-gallery-open:visible');
  const wall = gallery.locator('.dll-gallery-wall');
  const tiles = gallery.locator('.dll-tile');
  const noOverflow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const open = async () => { await button('DLL_PIC Pro').click(); await page.locator('#dll-full-prompt').waitFor(); if (phone) await button('成果').click(); };

  await page.goto(url.href);
  await open();
  assert.equal(await opener.textContent(), '圖庫 0');
  assert.equal(await page.locator('.dll-tasks').count(), 0);
  await opener.click();
  await gallery.getByText('還沒有圖片', { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await seed(page);
  await page.reload();
  await open();
  const total = Array.from({ length: TASKS }, (_, i) => i % 9 === 4 ? 0 : i % 3 === 0 ? 2 : 1).reduce((a, b) => a + b);
  assert.equal(await opener.textContent(), `圖庫 ${total}`);

  // Recent results
  const recent = results.getByRole('group', { name: '最近成果' }).getByRole('button');
  assert.equal(await recent.count(), 12);
  await recent.nth(2).click();
  assert.equal(await recent.nth(2).getAttribute('aria-pressed'), 'true');
  await results.getByText('查看實際生成設定').click();
  assert.equal(await results.locator('pre').innerText(), 'Still life study 1');
  await results.locator('.dll-image-open img').waitFor();
  await noOverflow();
  await evidence('results');

  // Gallery: one tile per picture, grouped by day, thumbnails only near the view
  let clicks = 0;
  await opener.click(); clicks++;
  await gallery.getByText(`${total} 張`, { exact: true }).waitFor();
  assert.equal(await tiles.count(), total);
  await wall.locator('h3').first().waitFor();
  assert.match(await wall.locator('h3').first().innerText(), /^今天/);
  const loadedInView = () => page.waitForFunction(() => {
    const area = document.querySelector('.dll-gallery-wall').getBoundingClientRect();
    const seen = [...document.querySelectorAll('.dll-tile')].filter(tile => { const box = tile.getBoundingClientRect(); return box.bottom > area.top && box.top < area.bottom; });
    return seen.length && seen.every(tile => tile.querySelector('img')?.naturalWidth);
  });
  const started = Date.now();
  await loadedInView();
  const firstLoad = Date.now() - started;
  const view = await page.evaluate(() => {
    const area = document.querySelector('.dll-gallery-wall').getBoundingClientRect();
    const all = [...document.querySelectorAll('.dll-tile')];
    return { full: all.filter(tile => { const box = tile.getBoundingClientRect(); return box.top >= area.top && box.bottom <= area.bottom; }).length,
      images: document.querySelectorAll('.dll-tile img').length };
  });
  assert.ok(view.images < total, 'far tiles must not hold thumbnails');
  const bar = gallery.locator('.dll-gallery-bar');
  assert.ok(await bar.evaluate(element => element.scrollWidth <= element.clientWidth), 'gallery bar fits');
  await evidence('wall');

  // The 36th picture: open, close, return to the same place
  const target = tiles.nth(35);
  await target.scrollIntoViewIfNeeded();
  const key = await target.getAttribute('data-tile');
  await target.locator('.dll-tile-open').click(); clicks++;
  await viewer.getByText(`36 / ${total}`, { exact: true }).waitFor();
  await viewer.locator('.dll-picture-pane img[draggable=false]').waitFor();
  await evidence('viewer');
  const pane = viewer.locator('.dll-picture-pane');
  await viewer.getByRole('button', { name: '放大' }).click();
  await page.waitForFunction(() => { const box = document.querySelector('.dll-picture-pane'); return box.scrollWidth > box.clientWidth || box.scrollHeight > box.clientHeight; });
  await viewer.getByRole('button', { name: '符合畫面' }).click();
  assert.ok(await pane.evaluate(box => box.scrollWidth <= box.clientWidth + 1 && box.scrollHeight <= box.clientHeight + 1));
  await page.keyboard.press('ArrowRight');
  await viewer.getByText(`37 / ${total}`, { exact: true }).waitFor();
  await page.keyboard.press('ArrowLeft');
  await viewer.getByText(`36 / ${total}`, { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await viewer.waitFor({ state: 'hidden' });
  assert.ok(await gallery.isVisible(), 'Escape closes only the top layer');
  await page.waitForFunction(key => document.activeElement?.dataset.open === key, key);
  assert.ok(await gallery.locator('.dll-tile.last').evaluate((tile, key) => tile.dataset.tile === key, key));

  // Star: saved with the record, survives a reload
  const [taskId, index] = [key.slice(0, key.lastIndexOf(':')), Number(key.slice(key.lastIndexOf(':') + 1))];
  await target.hover();
  await target.getByRole('button', { name: '加星號' }).click();
  await target.getByRole('button', { name: '取消星號' }).waitFor();
  assert.equal((await stored(page, taskId)).task[index].starred, true);
  assert.equal((await stored(page, taskId)).task[index].src, true);
  await button('只看星號').click();
  assert.equal(await tiles.count(), 1);
  await button('只看星號').click();

  // Sizes, date jump, unfinished records
  for (const name of ['大', '小', '中']) {
    await button(name).click();
    await loadedInView();
    if (name !== '中') await evidence(name === '大' ? 'large' : 'small');
  }
  if (phone) await gallery.getByRole('combobox', { name: '跳到日期' }).selectOption({ index: 5 });
  else await gallery.getByRole('navigation', { name: '日期' }).getByRole('button').nth(4).click();
  await page.waitForFunction(() => { const area = document.querySelector('.dll-gallery-wall'); return Math.abs(area.querySelectorAll('[data-day]')[4].offsetTop - area.scrollTop) < 2; });
  const failed = Array.from({ length: TASKS }, (_, i) => i % 9 === 4).filter(Boolean).length;
  await gallery.getByRole('button', { name: `未完成 ${failed}` }).click();
  assert.equal(await gallery.locator('.dll-unfinished > div').count(), failed);
  await evidence('unfinished');
  await gallery.locator('.dll-unfinished').getByRole('button', { name: '刪除' }).first().click();
  await gallery.getByText('已刪除 1 筆紀錄').waitFor();
  await gallery.getByRole('button', { name: '復原' }).click();
  await gallery.getByRole('button', { name: `未完成 ${failed}` }).click();

  // Select, compare, download, delete one picture of a pair, undo, then delete for real
  await button('選取').click();
  await tiles.nth(0).locator('.dll-tile-open').click();
  await tiles.nth(1).locator('.dll-tile-open').click();
  await gallery.getByText('已選 2', { exact: true }).waitFor();
  await evidence('picking');
  await picked('比較').click();
  const compare = page.getByRole('dialog', { name: '圖片檢視與比較' });
  await compare.waitFor();
  await page.keyboard.press('Escape');
  await compare.waitFor({ state: 'hidden' });
  assert.ok(await gallery.getByText('已選 2', { exact: true }).isVisible(), 'comparison keeps the selection');
  await tiles.nth(1).locator('.dll-tile-open').click();
  const [file] = await Promise.all([page.waitForEvent('download'), picked('下載').click()]);
  assert.match(file.suggestedFilename(), /^dll_pic_pro_/);
  await picked('刪除').click();
  await gallery.getByText(`${total - 1} 張`, { exact: true }).waitFor();
  assert.deepEqual((await stored(page, 'seed-000')).task.map(image => image.deleted), [false, false], 'nothing is deleted during the undo time');
  await evidence('undo');
  await button('復原').click();
  await gallery.getByText(`${total} 張`, { exact: true }).waitFor();
  await tiles.nth(0).locator('.dll-tile-open').click();
  await picked('刪除').click();
  await picked('完成').click();
  await page.waitForTimeout(7600);
  assert.equal(await page.locator('.dll-undo').count(), 0);
  const half = await stored(page, 'seed-000');
  assert.deepEqual(half.task, [{ src: false, deleted: true, starred: false }, { src: true, deleted: false, starred: false }]);
  assert.equal(half.summary[0].deleted, true);

  // Delete in the viewer goes to the next picture. Leaving the page area applies it.
  await tiles.nth(0).locator('.dll-tile-open').click();
  await viewer.getByRole('button', { name: '刪除' }).click();
  await viewer.getByText(`1 / ${total - 2}`, { exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await viewer.waitFor({ state: 'hidden' });
  await button('返回').click();
  await button('Prompt 工作台').click();
  // Read until the write is done, a busy computer can need a moment.
  for (let i = 0; i < 40 && (await stored(page, 'seed-000')).task; i++) await page.waitForTimeout(100);
  assert.equal((await stored(page, 'seed-000')).task, undefined, 'the record goes away with its last picture');
  await page.reload();
  await open();
  assert.equal(await opener.textContent(), `圖庫 ${total - 2}`);
  await opener.click();
  // Closing the page during the undo time: the next visit continues, and undo still works
  const reopen = async () => { await page.goto('about:blank'); await page.goto(url.href); await open(); };
  const removeFirst = async () => { await tiles.nth(0).locator('.dll-tile-open').click(); await viewer.getByRole('button', { name: '刪除' }).click(); };
  await removeFirst();
  await reopen();
  assert.equal(await opener.textContent(), `圖庫 ${total - 3}`);
  await button('復原').click();
  assert.equal(await opener.textContent(), `圖庫 ${total - 2}`);
  await page.reload();
  await open();
  assert.equal(await opener.textContent(), `圖庫 ${total - 2}`);
  await opener.click();
  await button('只看星號').click();
  assert.equal(await tiles.count(), 1);

  // Reuse from the large view closes everything and restores the text
  await tiles.first().locator('.dll-tile-open').click();
  await viewer.getByRole('button', { name: '沿用設定' }).click();
  await viewer.waitFor({ state: 'hidden' });
  assert.equal(await gallery.count(), 0);
  assert.match(await page.locator('#dll-full-prompt').inputValue(), /^Still life study \d+$/);

  assert.equal(await page.locator('body > [inert]').count(), 0, 'closing two layers together must release the page');

  // Task list under the generation buttons
  const tasks = page.locator('.dll-tasks');
  await button('加入待生成').click();
  await tasks.getByText('待執行 1 筆', { exact: true }).waitFor();
  await tasks.locator('summary').click();
  await evidence('tasks');
  await button('加入待生成').click();
  await tasks.getByText('待執行 2 筆', { exact: true }).waitFor();
  await tasks.getByRole('button', { name: '移除待生成' }).first().click();
  await tasks.getByText('待執行 1 筆', { exact: true }).waitFor();
  if (phone) await button('成果').click();
  await recent.nth(5).click();
  await tasks.getByRole('button', { name: '開始清單' }).click();
  await tasks.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.querySelector('.dll-recent button')?.getAttribute('aria-pressed') === 'true');
  assert.equal(await opener.textContent(), `圖庫 ${total - 1}`);
  await noOverflow();

  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await opener.click();
  await loadedInView();
  await evidence('dark');
  await tiles.nth(3).locator('.dll-tile-open').click();
  await viewer.locator('.dll-picture-pane img[draggable=false]').waitFor();
  await evidence('dark-viewer');
  assert.deepEqual(errors, []);
  await context.close();
  return `${viewport.width}: ${total} pictures, ${view.full} full tiles on the first screen (${firstLoad} ms to build), the 36th in ${clicks} clicks, star, compare, download, undo, partial and full deletion, reuse and task list passed`;
}

try {
  const outcomes = await Promise.allSettled([{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }].map(check));
  for (const { value, reason } of outcomes) console.log(value ?? reason.stack);
  assert.ok(outcomes.every(({ status }) => status === 'fulfilled'), 'gallery check failed');
} finally {
  await browser.close();
}
