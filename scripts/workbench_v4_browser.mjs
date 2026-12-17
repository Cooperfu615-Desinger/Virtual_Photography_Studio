// Local Vite only. Isolated contexts, no network providers or persistent library.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'http://127.0.0.1:5175';
const evidence = process.env.STUDIO_EVIDENCE;
const labels = ['GPT Image', 'Z-Image', 'Midjourney', 'Grok Imagine', 'NanoBanana', '胸上特寫照', '全身照'];
if (evidence) await mkdir(evidence, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/*', route => new URL(route.request().url()).origin === origin &&
    route.request().method() === 'GET' ? route.continue() : route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async text => { window.lastCopy = text; },
    } });
  });
  await page.goto(origin + '/Virtual_Photography_Studio/');
  const buttons = page.locator('.output-switch button');
  const preview = page.locator('.output-sheet textarea');
  const button = name => page.getByRole('button', { name, exact: true });
  const state = () => page.evaluate(() => [
    localStorage.getItem('vps.locks'),
    ...Array.from(document.querySelectorAll('.page1-preview-column select'), el => el.value),
  ]);
  await preview.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const initial = await state();
  for (const width of [1440, 390, 1920, 1280, 1101, 1100, 1024, 821, 820, 819, 360]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 900 });
    const nav = page.locator('.studio-jumps');
    assert.equal(await nav.isVisible(), width <= 1100);
    if (width <= 1100) {
      assert.deepEqual(await nav.locator('button').allTextContents(), ['選區','編輯本區','看預覽','生成設定']);
      const before = await state();
      for (const [label, target] of [['選區','工作台選區'], ['編輯本區','編輯工作台選項'], ['生成設定','快速生成設定']]) {
        await nav.getByText(label, { exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), target);
      }
      await button('回到編輯').click();
      await button('看預覽').click();
      assert.deepEqual(await state(), before);
    } else {
      assert.equal(await page.getByRole('navigation', { name: '工作台快速導覽' }).count(), 0);
      await preview.scrollIntoViewIfNeeded();
    }
    assert.deepEqual(await buttons.allTextContents(), labels);
    const layout = await page.evaluate(() => {
      const shell = document.querySelector('.page1-workspace-shell');
      const rects = [...shell.children].map(el => el.getBoundingClientRect());
      return {
        widths: rects.map(rect => rect.width),
        viewport: document.documentElement.scrollWidth,
        buttons: Array.from(document.querySelectorAll('.output-switch button'), el =>
          [el.offsetWidth, el.offsetHeight, el.offsetTop, el.scrollWidth - el.clientWidth]),
      };
    });
    assert.ok(layout.viewport <= width + 1);
    const [sidebar, editor, output, quick] = layout.widths;
    assert.ok(Math.abs(editor - quick) < 1);
    assert.ok(Math.abs(output - editor * (width > 1100 ? 1.3 : 1)) < 1);
    assert.ok(Math.abs(sidebar - editor * (width > 1100 ? .7 : 1)) < 1);
    layout.buttons.forEach(([w,h,y,overflow], index) => {
      assert.ok(Math.abs(w - layout.buttons[0][0]) <= 1 && h === 46 && overflow <= 1, width + '/' + labels[index]);
      assert.equal(y, layout.buttons[index < 5 ? 0 : 5][2]);
    });
    assert.ok(layout.buttons[5][2] > layout.buttons[0][2]);
    if (evidence) await page.screenshot({ path: join(evidence, width + '-outputs.png') });
    if (width === 1440 || width === 390) {
      for (const choice of await buttons.all()) {
        await choice.click();
        const text = await preview.inputValue();
        assert.ok(text.trim());
        await button('複製 Prompt').click();
        assert.equal(await page.evaluate(() => window.lastCopy), text);
        await button('放大閱讀').click();
        assert.equal(await page.locator('.output-dialog textarea').inputValue(), text);
        await page.keyboard.press('Escape');
        await page.locator('.output-dialog').waitFor({ state: 'detached' });
        assert.ok(await button('放大閱讀').evaluate(el => el === document.activeElement));
        assert.deepEqual(await state(), initial);
      }
    }
    if (width <= 1100) await button('回到編輯').click();
    console.log(width, 'layout passed');
  }
  await button('觀察式抓拍').click();
  await page.locator('.page1-output-panel').getByRole('button', { name: '重抽隨機項目' }).waitFor();
  if (await preview.count()) assert.ok((await preview.inputValue()).trim());
  else assert.ok(await page.locator('.page1-output-panel .capture-error').isVisible());
  await button('一般拍攝').click();
  await page.locator('.output-summary summary').click();
  await page.locator('.page1-appendix-and-notes summary').first().click();
  await page.locator('#page1-note-text').fill('isolated note');
  await button('帶入附加').click();
  assert.equal(await page.locator('#page1-custom-appendix textarea').inputValue(), 'isolated note');
  assert.ok((await preview.inputValue()).includes('isolated note'));
  await button('清除附加').click();
  assert.equal(await page.locator('#page1-note-text').inputValue(), 'isolated note');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
