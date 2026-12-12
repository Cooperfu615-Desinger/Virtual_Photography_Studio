// Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node scripts/studio_flow_browser.mjs [--baseline]
// Each viewport uses a brand new context. Only localhost static assets can be requested.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const port = Number(process.env.STUDIO_PORT || 5175);
const origin = new URL('http://127.0.0.1:' + port);
const url = new URL('/Virtual_Photography_Studio/', origin);
const out = process.env.STUDIO_EVIDENCE;
const baseline = process.argv.includes('--baseline');
const browser = await chromium.launch();
const errors = [];
if (out) await mkdir(out, { recursive: true });
try {
  for (const width of [1440, 390]) {
    const height = width === 390 ? 900 : 1000;
    const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
    page.setDefaultTimeout(8000);
    await page.route('**/*', route => new URL(route.request().url()).origin === origin.origin
      && route.request().method() === 'GET' ? route.continue() : route.abort());
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
    const capture = async label => {
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].filter(img => img.offsetWidth && img.loading !== 'lazy')
          .map(img => img.decode()));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, label);
      if (out) await page.screenshot({ path: join(out, width + '-' + label + '.png') });
    };
    await page.goto(url.href);
    await button('加入最愛').waitFor();
    await capture('workbench');
    const entry = await page.evaluate(() => ({
      ready: Math.round(performance.now()),
      height: document.documentElement.scrollHeight,
      save: Math.round([...document.querySelectorAll('button')].find(b => b.textContent === '加入最愛').getBoundingClientRect().top),
      copy: Math.round(document.querySelector('[aria-label="Copy Gpt"], [title="Copy Gpt"]').getBoundingClientRect().top),
    }));
    console.log({ width, ...entry });
    if (width === 390) {
      for (const w of [320, 375, 390, 414, 430, 480, 768, 820, 821, 1100, 1101, 1440]) {
        await page.setViewportSize({ width: w, height });
        const clipped = await page.locator('.page1-generation-actions button').evaluateAll(els =>
          els.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent));
        console.log(w, clipped);
        if (!baseline) assert.deepEqual(clipped, []);
      }
      await page.setViewportSize({ width, height });
    }
    await button('加入最愛').scrollIntoViewIfNeeded();
    await capture('outputs');
    for (const [tab, control, label] of [
      ['角色建模', '匯回 PAGE1', 'role'], ['場景建模', 'Copy Scene Prompt', 'scene'],
      ['DLL_PIC Pro', '加入待生成', 'picture'], ['DLL_VIDEO Pro', '生成影片', 'video'],
      ['Saved Cards', 'Download', 'cards'],
    ]) {
      await button(tab).click();
      await button(control).first().waitFor();
      await capture(label);
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
