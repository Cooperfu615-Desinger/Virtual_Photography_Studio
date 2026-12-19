// Isolated local browser validation. Provider requests and real collections are blocked.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'http://127.0.0.1:5175';
const browser = await chromium.launch();
const evidence = process.env.STUDIO_EVIDENCE;
if (evidence) await mkdir(evidence, { recursive: true });
try {
  for (const width of [1920, 1514, 1440, 1280, 1101, 1100, 821, 820, 819, 390, 360, 320]) {
    const page = await browser.newPage({ viewport: { width, height: width === 1514 ? 1283 : width === 1280 ? 720 : 900 }, serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.route('**/*', route => new URL(route.request().url()).origin === origin && route.request().method() === 'GET'
      ? route.continue() : route.abort());
    await page.goto(origin + '/Virtual_Photography_Studio/');
    const columns = page.locator('.page1-workspace-shell > *');
    await columns.first().waitFor();
    await page.locator('.page1-section-card').nth(2).click();
    if (width > 1100) {
      assert.deepEqual(await page.locator('.workbench-brand').evaluate(node => {
        const style = getComputedStyle(node);
        return [style.fontSize, style.fontWeight];
      }), ['20px', '900']);
      const desk = page.locator('.page1-workspace-shell');
      const bar = page.locator('.capture-mode-bar');
      const preview = page.locator('.output-sheet textarea');
      const positions = () => columns.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top));
      const fixed = (await bar.boundingBox()).y;
      const start = await positions();
      assert.equal(start.length, 4);
      assert.ok(start.every(y => Math.abs(y - start[0]) < 1));
      assert.ok(await preview.evaluate(node => node.scrollHeight <= node.clientHeight + 1));
      for (const column of await columns.all()) {
        await desk.evaluate(node => { node.scrollTop = 0; });
        const rect = await column.boundingBox();
        await page.mouse.move(rect.x + rect.width / 2, rect.y + 25);
        await page.mouse.wheel(0, 240);
        await page.waitForFunction(() => document.querySelector('.page1-workspace-shell').scrollTop > 0);
        const after = await positions();
        assert.ok(after.every(y => y < start[0] && Math.abs(y - after[0]) < 1));
        assert.equal((await bar.boundingBox()).y, fixed);
        assert.ok(await columns.evaluateAll(nodes => nodes.every(node => !node.scrollTop)));
      }
      await desk.evaluate(node => { node.scrollTop = 0; });
      await preview.hover();
      const before = await desk.evaluate(node => node.scrollTop);
      await page.mouse.wheel(0, 150);
      await page.waitForFunction(y => document.querySelector('.page1-workspace-shell').scrollTop > y, before);
      assert.equal(await preview.evaluate(node => node.scrollTop), 0);
      await desk.evaluate(node => { node.scrollTop = 0; });
      await page.keyboard.press('Tab');
      await columns.nth(1).focus();
      assert.ok(await columns.nth(1).evaluate(node => node.matches(':focus-visible')));
    } else {
      assert.ok(await page.locator('.studio-jumps').isVisible());
      await page.getByRole('button', { name: '看預覽', exact: true }).click();
      await page.getByRole('button', { name: '回到編輯', exact: true }).click();
    }
    if (width === 1440 || width === 390) {
      const trigger = page.getByRole('button', { name: '套裝：隨機' });
      await trigger.click();
      const dialog = page.getByRole('dialog', { name: '套裝' });
      await dialog.waitFor();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      await page.waitForFunction(node => document.activeElement === node, await trigger.elementHandle(), { timeout: 2000 });
      await page.getByRole('button', { name: '放大閱讀' }).click();
      await page.keyboard.press('Escape');
      assert.ok(await page.getByRole('button', { name: '放大閱讀' }).evaluate(node => document.activeElement === node));
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    if (evidence) await page.screenshot({ path: join(evidence, width + '.png') });
    if (width === 1440 || width === 390) {
      const shortcuts = page.getByRole('group', { name: '圖鑑快捷入口' });
      const open = name => shortcuts.getByRole('button', { name, exact: true }).click();
      const locks = await page.evaluate(() => localStorage.getItem('vps.locks'));
      await open('上身');
      await page.locator('.page1-subpanel-tab-active').filter({ hasText: '上下身單件' }).waitFor();
      for (const label of ['表情', '眼神', '髮型']) {
        await open(label);
        await page.locator('dialog[open]').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('dialog[open]').waitFor({ state: 'hidden' });
      }
      assert.equal(await page.evaluate(() => localStorage.getItem('vps.locks')), locks);
      await open('世界地點');
      await page.locator('.page3-shell').waitFor();
    }
    assert.deepEqual(errors, []);
    console.log(width, 'shared scroll and navigation passed');
    await page.close();
  }
} finally {
  await browser.close();
}
