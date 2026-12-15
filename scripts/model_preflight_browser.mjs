// Isolated browser validation. Only localhost GETs are allowed. Generation runs
// only in the built-in simulator with its own database and synthetic inputs.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { wardrobeAngles, wardrobeExamples, wardrobeLocks } from './wardrobe_visibility_matrix.mjs';
import { getNewMidjourneyParameterSettings } from '../webapp/src/lib/engine/midjourneyParameterContract.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = new URL('http://127.0.0.1:' + Number(process.env.STUDIO_PORT || 5175));
const out = process.env.STUDIO_EVIDENCE;
if (out) await mkdir(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const errors = [], blocked = [];
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 900 : 1000 }, serviceWorkers: 'block',
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    await context.route('**/*', route => {
      const request = route.request();
      if (new URL(request.url()).origin === origin.origin && request.method() === 'GET') return route.continue();
      blocked.push(request.method());
      return route.abort();
    });
    await context.addInitScript(locks => {
      if (!localStorage.getItem('vps.locks')) localStorage.setItem('vps.locks', JSON.stringify(locks));
    }, wardrobeLocks({ ...wardrobeExamples.punk, orbitId: wardrobeAngles[4] }, getNewMidjourneyParameterSettings()));
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
    const check = name => page.getByRole('checkbox', { name, exact: true });
    const inspect = async label => {
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, label);
      assert.deepEqual(await page.locator('.dll-request-review :is(button, label, summary), .seedream55-references select')
        .evaluateAll(nodes => nodes.filter(n => n.offsetWidth && n.scrollWidth > n.clientWidth + 1).map(n => n.textContent)), []);
      assert.deepEqual(errors, []);
      assert.deepEqual(blocked, []);
      if (out) await page.screenshot({ path: join(out, width + '-' + label + '.png') });
    };
    const select = (name, value) => page.getByRole('combobox', { name, exact: true }).selectOption(value);
    const review = page.locator('.dll-request-review');
    const prompt = page.locator('#dll-full-prompt');
    const queue = button('加入待生成');
    const generate = button('生成圖像');
    const onlyText = check('本次只取描述');
    const omit = check('本次略過四張模板');
    const sources = page.locator('.dll-workspace-sources summary');
    await page.goto(new URL('/Virtual_Photography_Studio/?dllAcceptance=1', origin).href);
    await button('Copy Gpt').waitFor();
    await select('Prompt 來源', 'ai');
    await select('模型', 'xaiGrokImagineQuality');
    await review.locator('summary').click();
    assert.match(await review.innerText(), /grok-imagine-image-2\.0 · low/);
    const preview = review.locator('pre[aria-label]');
    const native = await preview.textContent();
    assert.match(native, /--v /);
    await onlyText.check();
    assert.doesNotMatch(await preview.textContent(), /--v /);
    await button('Copy MIDJOURNEY').click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), native);
    await onlyText.uncheck();
    assert.equal(await preview.textContent(), native);
    await select('Prompt 來源', 'nano-banana-2.1');
    await select('模型', 'google31FlashLiteImage');
    assert.match(await review.innerText(), /Nano Banana 2\.1[\s\S]*gemini-3\.1-flash-lite-image/);
    await review.scrollIntoViewIfNeeded();
    await inspect('quick');
    await select('Prompt 來源', 'chest-up-portrait');
    await select('模型', 'xaiGrokImagine');
    await review.getByText(/支援 4:5 的模型（18）/).click();
    assert.ok(await generate.isDisabled());
    assert.equal(await review.locator('li').count(), 18);
    await review.scrollIntoViewIfNeeded();
    await inspect('ratio');
    await select('模型', 'google31FlashLiteImage');
    await button('日常生活照').click();
    await button('參考圖人物與穿搭').click();
    await button('自訂附加').click();
    const note = 'Keep the blue fabric. --my note';
    await page.locator('#page1-custom-appendix textarea').fill(note);
    assert.ok(await generate.isEnabled());
    assert.doesNotMatch(await preview.textContent(), /attached reference image|4 separate|blue fabric/);
    await button('開啟完整版').click();
    await page.getByText(/本機模擬驗收/).waitFor();
    const original = await prompt.inputValue();
    assert.match(original, /attached reference image[\s\S]*4 separate 9:16[\s\S]*blue fabric/);
    assert.ok(await queue.isDisabled() && await generate.isDisabled());
    await page.getByText(/參考人物需要/).waitFor();
    await inspect('requires-reference');
    const notes = page.locator('.dll-draft-notes');
    await notes.locator('summary').click();
    assert.equal(await notes.locator('#dll-appendix').inputValue(), note);
    await notes.locator('#dll-note-text').fill('DLL only');
    page.once('dialog', dialog => dialog.accept());
    await button('帶入附加').click();
    assert.equal(await prompt.inputValue(), original.slice(0, -note.length) + 'DLL only');
    assert.ok(await queue.isDisabled() && await generate.isDisabled());
    await notes.locator('#dll-appendix').fill(note);
    await notes.locator('summary').click();
    assert.equal(await prompt.inputValue(), original);
    await select('模型', 'comfySeedream55');
    await page.getByText(/進階設定 · 背景/).click();
    const attachments = await page.evaluate(() => ['blue', 'teal'].map(color => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 384;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 384, 384);
      return canvas.toDataURL().split(',')[1];
    }));
    await page.getByLabel('新增 Seedream 參考圖片').setInputFiles(attachments.map((text, i) => ({
      buffer: Buffer.from(text, 'base64'), mimeType: 'image/png', name: i + '.png',
    })));
    await select('參考圖 1 用途', 'subject');
    await select('參考圖 2 用途', 'scene');
    await button('前移參考圖 2').click();
    assert.equal(await page.getByLabel('參考圖 1 用途').inputValue(), 'scene');
    assert.match(await review.innerText(), /4 張.*1 張[\s\S]*9:16.*4:5/);
    assert.ok(await queue.isEnabled());
    await inspect('references');
    await omit.check();
    assert.doesNotMatch(await prompt.inputValue(), /4 separate/);
    assert.ok((await prompt.inputValue()).endsWith(note));
    await omit.uncheck();
    assert.equal(await prompt.inputValue(), original);
    await review.scrollIntoViewIfNeeded();
    await inspect('template');
    await omit.check();
    await page.reload();
    await prompt.waitFor();
    assert.ok(await omit.isChecked());
    assert.doesNotMatch(await prompt.inputValue(), /4 separate/);
    assert.ok(await queue.isEnabled());
    await review.locator('summary').click();
    assert.match(await review.innerText(), /image 1.*scene[\s\S]*image 2.*outfit/);
    await generate.click();
    if (width === 390) await button('成果（1）').click();
    await page.locator('.dll-result-heading').getByText(/已完成/).waitFor();
    await page.getByText('查看實際生成設定', { exact: true }).click();
    const history = page.locator('.dll-task-details');
    assert.match(await history.innerText(), /seedream55[\s\S]*依圖片順序參考 2 張[\s\S]*image 1.*scene/);
    assert.doesNotMatch(await history.innerText(), /4 separate/);
    await history.scrollIntoViewIfNeeded();
    await inspect('history');
    if (width === 390) await page.locator('.dll-mobile-tabs').getByRole('button', { name: '設定' }).click();
    page.once('dialog', d => d.dismiss());
    await button(/改用工作台目前原文/).click();
    assert.match(await prompt.inputValue(), /attached reference image/);
    page.once('dialog', d => d.accept());
    await button(/改用工作台目前原文/).click();
    assert.doesNotMatch(await prompt.inputValue(), /attached reference image|4 separate|blue fabric/);
    await sources.click();
    await select('Prompt 來源', 'ai');
    await page.locator('.dll-writing-field select').selectOption('1.1');
    await notes.locator('summary').click();
    await button('帶入附加').click();
    assert.match(await prompt.inputValue(), /DLL only .*--v /);
    await onlyText.check();
    assert.ok((await prompt.inputValue()).endsWith('DLL only'));
    assert.doesNotMatch(await prompt.inputValue(), /--v /);
    await onlyText.uncheck();
    assert.match(await prompt.inputValue(), /--v /);
    await select('模型', 'comfyIdeogram45');
    await prompt.fill('a'.repeat(10001));
    assert.ok(await queue.isDisabled() && await generate.isDisabled());
    await page.getByText(/不可超過 10000/).waitFor();
    await inspect('length');
    await prompt.fill('A cup. Use the attached reference image.');
    assert.match(await review.innerText(), /沒有傳送完整人物圖片/);
    assert.ok(await queue.isEnabled());
    page.once('dialog', d => d.dismiss());
    await button('帶入Prompt 工作台來源').click();
    assert.equal(await prompt.inputValue(), 'A cup. Use the attached reference image.');
    await queue.click();
    await button(/任務與歷史.*待執行 1 筆/).waitFor();
    await inspect('manual');
    await context.close();
    console.log(width, 'model choices, original copy, 4:5, transfers, references, reload, simulation, history, length and manual draft passed');
  }
} finally { await browser.close(); }
