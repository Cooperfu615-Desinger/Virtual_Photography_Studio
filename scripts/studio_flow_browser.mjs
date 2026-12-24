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
        await Promise.allSettled(document.getAnimations().filter(item => item instanceof CSSTransition).map(item => item.finished));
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
      copy: Math.round(document.querySelector('.output-sheet .primary-copy-btn').getBoundingClientRect().top),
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
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      const start = await page.evaluate(() => performance.now());
      const jump = button('看預覽');
      if (width > 1100) {
        assert.equal(await page.locator('.studio-jumps').isVisible(), false);
        assert.ok(await page.locator('.page1-output-panel').isVisible());
        await capture('desktop-output');
      } else {
        assert.ok((await jump.boundingBox()).y < height - 40);
        await jump.click();
        const panel = page.locator('.page1-output-panel');
        assert.ok(await panel.evaluate(el => el.matches(':focus') && el.getBoundingClientRect().top >= 50));
        console.log('preview in one activation (ms)', Math.round((await page.evaluate(() => performance.now())) - start));
        await capture('jump');
        await button('回到編輯').click();
        assert.ok(await page.evaluate(() => scrollY < 2));
      }
      await button('角色建模').click();
      await page.locator('.character-card-option').nth(1).click();
      await page.locator('#character-handoff').scrollIntoViewIfNeeded();
      await capture('handoff');
      await button('匯回 PAGE1').click();
      await page.locator('.page1-section-card').filter({ hasText: '場景環境' }).click();
      const location = page.locator('.scene-location-trigger');
      await location.click();
      await page.getByRole('searchbox', { name: '搜尋場景' }).fill('咖啡');
      await page.locator('.scene-location-results button').filter({ hasText: '咖啡' }).first().click();
      assert.match(await location.innerText(), /咖啡/);
      await location.focus();
      const previousY = await page.evaluate(() => scrollY);
      if (width <= 1100) {
        await jump.click();
        await button('回到編輯').click();
      } else {
        assert.ok(await page.locator('.page1-output-panel').isVisible());
      }
      assert.ok(await location.evaluate(el => el.matches(':focus')));
      assert.ok(Math.abs(previousY - await page.evaluate(() => scrollY)) < 3);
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
      const preview = button('複製 Prompt').locator('xpath=ancestor::article').locator('textarea');
      assert.ok((await preview.inputValue()).includes(marker));
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
      await button('複製 Prompt').click();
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
      await button(/^清除全部收藏/).click();
      const clear = page.getByRole('dialog', { name: '確認刪除收藏' });
      await clear.waitFor();
      assert.ok(await clear.getByText('取消').evaluate(el => el.matches(':focus')));
      await capture('clear');
      await page.keyboard.press('Escape');
      await button('查看全部收藏').click();
      await button('展開內容').click();
      const versions = page.getByRole('group', { name: '切換版本' });
      await versions.getByRole('button').last().click();
      await button('複製此版本').click();
      const stored = await page.evaluate(() => navigator.clipboard.readText());
      assert.equal(stored, await page.locator('.prompt-text-full').textContent());
      assert.ok(!stored.includes(marker));
      await capture('versions');
      await button('套用目前預覽').click();
      await page.locator('.page1-section-card').filter({ hasText: '場景環境' }).click();
      assert.match(await location.innerText(), /咖啡/);
      await button('加入最愛').waitFor();
      await page.reload();
      await button('Saved Cards').click();
      await button('全部來源 (1)').waitFor();
      await button(/^清除全部收藏/).click();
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
      if (label === 'role' && !baseline) {
        await button('加入 Saved Cards').click();
        await button('全部來源 (1)').waitFor();
      }
      if (label === 'scene' && !baseline) {
        const select = page.locator('.location-mode-field select');
        const target = await select.locator('option').filter({ hasText: '迪化街' }).first().getAttribute('value');
        await select.selectOption(target);
        await button('到工作台 D 區預覽套用').click();
        await page.locator('.page1-editor:focus').waitFor();
        assert.match(await page.locator('.studio-scene-review').innerText(), /迪化街/);
        assert.match(await page.locator('.scene-editor-source-name').first().innerText(), /咖啡/);
        await capture('scene-preview');
        await button('套用 PAGE3 空景架構').click();
        assert.match(await page.locator('.scene-editor-import-name').innerText(), /迪化街/);
        await button('場景建模').click();
        await button('加入 Saved Cards').click();
        await button('全部來源 (2)').waitFor();
      }
      if (label === 'video' && !baseline) {
        const motion = page.getByRole('textbox', { name: /^動作描述/ });
        await motion.fill('Motion 242');
        await button('前往 DLL_PIC Pro').first().click();
        await button('返回影片設定').click();
        await motion.waitFor();
        assert.equal(await motion.inputValue(), 'Motion 242');
        // A local Vite dev module in this empty test context, no provider calls.
        await page.evaluate(async () => {
          const { dllWorkspaceStorage } = await import(new URL('./src/lib/dllWorkspaceStorage.js', location.href));
          const canvas = document.createElement('canvas');
          canvas.width = 768;
          canvas.height = 1024;
          const paint = canvas.getContext('2d');
          paint.fillStyle = '#2466ae';
          paint.fillRect(0, 0, 768, 1024);
          await dllWorkspaceStorage.saveTask({
            owner: 'anonymous', id: 'test-blue', createdAt: Date.now(), status: 'succeeded',
            snapshot: { sourceLabel: '合成測試' },
            images: [{ src: canvas.toDataURL(), width: 768, height: 1024, mimeType: 'image/png' }],
          });
        });
        await page.reload();
        // Guest settings live for this page session only.
        await motion.fill('Motion 242');
        await button('選擇 DLL 圖片').click();
        const picker = page.getByRole('dialog');
        await picker.waitFor();
        await page.keyboard.press('Escape');
        await picker.waitFor({ state: 'hidden' });
        assert.equal(await motion.inputValue(), 'Motion 242');
        await button('選擇 DLL 圖片').click();
        await picker.getByRole('button', { name: /合成測試/ }).click();
        await capture('picker');
        await button('帶入影片').click();
        await picker.waitFor({ state: 'hidden' });
        assert.equal(await motion.inputValue(), 'Motion 242');
        await capture('video-source');
      }
      if (label === 'picture' && !baseline) {
        await page.locator('#dll-full-prompt').fill('Queue snapshot 137');
        await button('加入待生成').click();
        await page.locator('.dll-tasks summary').getByText('待執行 1 筆').click();
        await button('開始清單').waitFor();
        assert.ok(await button('開始清單').isDisabled());
        await capture('queue');
        await page.locator('.dll-tasks summary').click();
      }
    }
    if (!baseline) {
      await page.locator('.settings-trigger').click();
      await button('深色').click();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('html').getAttribute('lang'), 'zh-Hant');
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      await capture('dark-library');
      await button('Prompt 工作台').click();
      await page.locator('html').evaluate(el => { el.style.fontSize = '125%'; });
      await page.locator('.page1-output-panel').waitFor();
      assert.equal(await page.locator('.studio-jumps').isVisible(), width <= 1100);
      assert.ok(await button('Prompt 工作台').getAttribute('aria-pressed') === 'true');
      await capture('dark-large');
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
