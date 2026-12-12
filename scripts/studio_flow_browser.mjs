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
    if (!baseline) {
      const marker = 'studio-flow-測試-147';
      const note = page.locator('#page1-note-text');
      const appendix = page.locator('#page1-custom-appendix textarea');
      await note.fill(marker);
      await button('帶入附加').click();
      assert.equal(await appendix.inputValue(), marker);
      await note.fill('new note');
      page.once('dialog', dialog => dialog.dismiss());
      await button('帶入附加').click();
      assert.equal(await appendix.inputValue(), marker);
      const preview = button('Copy Gpt').locator('xpath=ancestor::article').locator('textarea');
      assert.ok((await preview.inputValue()).includes(marker));
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
      await button('Copy Gpt').click();
      assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes(marker));
      await button('帶入附加').scrollIntoViewIfNeeded();
      await capture('note');
      await button('回填 Prompt').click();
      const modal = page.getByRole('dialog', { name: '標準格式回填' });
      assert.ok(await modal.locator('textarea').evaluate(el => el.matches(':focus')));
      await page.keyboard.press('Shift+Tab');
      assert.ok(await modal.evaluate(el => el.contains(document.activeElement)));
      await page.keyboard.press('Escape');
      await modal.waitFor({ state: 'hidden' });
      assert.ok(await button('回填 Prompt').evaluate(el => el.matches(':focus')));
      await button('加入最愛').click();
      await button('Saved Cards').click();
      await button('全部來源 (1)').waitFor();
      assert.ok(!(await page.evaluate(() => localStorage.getItem('vps.favorites') || '')).includes(marker));
      await button('角色建模 (0)').click();
      await button('查看全部收藏').waitFor();
      await button(/^清空全部收藏/).click();
      const clear = page.getByRole('dialog', { name: '確認刪除收藏' });
      await clear.waitFor();
      assert.ok(await clear.getByText('取消').evaluate(el => el.matches(':focus')));
      await capture('clear');
      await page.keyboard.press('Escape');
      await button('查看全部收藏').click();
      await button('套用目前預覽').click();
      await button('加入最愛').waitFor();
      await page.reload();
      await button('Saved Cards').click();
      await button('全部來源 (1)').waitFor();
      await button(/^清空全部收藏/).click();
      await button('確認清空全部').click();
      await button('全部來源 (0)').waitFor();
      await button('Prompt 工作台').click();
      assert.equal(await note.inputValue(), 'new note');
      await button('清除附加').click();
      assert.equal(await note.inputValue(), 'new note');
      assert.ok(!(await preview.inputValue()).includes(marker));
      await page.evaluate(() => window.dispatchEvent(new Event('dll-account-open')));
      await page.locator('.settings-menu').waitFor();
      assert.ok(await page.locator('.settings-menu').evaluate(el => el.contains(document.activeElement)
        && el.getBoundingClientRect().top >= 0 && el.getBoundingClientRect().bottom <= innerHeight));
      await capture('settings');
      await page.keyboard.press('Escape');
      await page.locator('.settings-menu').waitFor({ state: 'hidden' });
      assert.ok(await page.locator('.settings-trigger').evaluate(el => el.matches(':focus')));
    }
    for (const [tab, control, label] of [
      ['角色建模', '匯回 PAGE1', 'role'], ['場景建模', 'Copy Scene Prompt', 'scene'],
      ['DLL_PIC Pro', '加入待生成', 'picture'], ['DLL_VIDEO Pro', '生成影片', 'video'],
      ['Saved Cards', 'Download', 'cards'],
    ]) {
      await button(tab).click();
      await button(control).first().waitFor();
      await capture(label);
      if (label === 'picture' && !baseline) {
        await page.locator('#dll-full-prompt').fill('Queue snapshot 137');
        await button('加入待生成').click();
        await button(/任務與歷史.*待執行 1 筆/).click();
        await button('開始清單').waitFor();
        assert.ok(await button('開始清單').isDisabled());
        await capture('queue');
        await button('收合任務與歷史').click();
      }
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
