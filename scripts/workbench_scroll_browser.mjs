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
  for (const width of [1920, 1440, 1280, 1101, 1100, 821, 820, 819, 390, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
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
      const layout = await columns.evaluateAll(nodes => nodes.map(node => ({
        top: node.getBoundingClientRect().top,
        height: node.getBoundingClientRect().height,
        overflow: getComputedStyle(node).overflowY,
      })));
      for (const column of layout) {
        assert.ok(Math.abs(column.top - layout[0].top) < 1);
        assert.ok(Math.abs(column.height - layout[0].height) < 1);
        assert.equal(column.overflow, 'scroll');
      }
      for (let index = 0; index < 4; index++) {
        const before = await columns.evaluateAll(nodes => nodes.map(node => node.scrollTop));
        await columns.nth(index).hover();
        await page.mouse.wheel(0, 500);
        await page.waitForTimeout(200);
        const after = await columns.evaluateAll(nodes => nodes.map(node => node.scrollTop));
        for (let other = 0; other < 4; other++) if (other !== index) assert.equal(after[other], before[other]);
        const canScroll = await columns.nth(index).evaluate(node => node.scrollHeight > node.clientHeight + 1);
        if (canScroll) assert.ok(after[index] > before[index]);
      }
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
      assert.ok(await trigger.evaluate(node => document.activeElement === node));
      await page.getByRole('button', { name: '放大閱讀' }).click();
      await page.keyboard.press('Escape');
      assert.ok(await page.getByRole('button', { name: '放大閱讀' }).evaluate(node => document.activeElement === node));
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(errors, []);
    if (evidence) await page.screenshot({ path: join(evidence, width + '.png') });
    console.log(width, 'independent scroll passed');
    await page.close();
  }
} finally {
  await browser.close();
}
