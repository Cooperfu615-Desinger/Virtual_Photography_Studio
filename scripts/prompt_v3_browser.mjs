// Isolated browser exercise. Use only the local Vite server with synthetic locks.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { wardrobeLocks } from './wardrobe_visibility_matrix.mjs';
import { getLockControls } from '../webapp/src/lib/engine.js';
import { catalogFor, changeModel } from '../webapp/src/lib/engine/performanceCatalog.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = new URL('http://127.0.0.1:' + Number(process.env.STUDIO_PORT || 5175));
const out = process.env.STUDIO_EVIDENCE;
const locks = changeModel(wardrobeLocks({orbitId:'正面 0 度',framingId:'中景鏡頭 (Medium Shot)'}, {
  specifiedActionId:'specified-standing-natural',
  jewelry:{single:{neck2:{id:'wardrobe:頸部-neck-accessories:skull-charm'}}},
}), 'single', {
  gesture:{id:'gesture-v2-d01',placeSign:'by her face'},
  expression:{id:'character:表情-facial-expression:puffed-cheeks'},
  head:{id:'head-v2-5',pitch:40,studio:true},
},catalogFor(getLockControls()));
const errors = [];
if (out) await mkdir(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 900 : 1000 },
      permissions: ['clipboard-read', 'clipboard-write'], serviceWorkers: 'block',
    });
    await context.route('**/*', route => new URL(route.request().url()).origin === origin.origin
      && route.request().method() === 'GET' ? route.continue() : route.abort());
    await context.addInitScript(locks => {
      if (localStorage.getItem('vps.locks') === null) localStorage.setItem('vps.locks', JSON.stringify(locks));
    }, locks);
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
    const current = () => page.evaluate(() => JSON.parse(localStorage.getItem('vps.locks')));
    const preview = page.locator('.page1-output-panel .output-sheet textarea');
    async function inspect(label) {
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
      });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1
        && ![...document.images].some(img => img.offsetWidth && img.complete && !img.naturalWidth)), label);
      assert.deepEqual(errors, []);
      if (out) await page.screenshot({ path: join(out, width + '-' + label + '.png') });
    }
    await page.goto(new URL('/Virtual_Photography_Studio/', origin).href);
    await preview.waitFor();
    assert.equal((await current()).performance.single.gesture.id, 'gesture-v2-d01');
    const value = await preview.inputValue();
    assert.match(value,/Subject:[^]*cheeks puffed[^]*chin lowered[^]*left hand forming a V[^]*skull pendant[^]*Wardrobe:/i);
    if (width <= 1100) await button('Prompt 輸出').click();
    else await page.locator('.page1-output-panel').scrollIntoViewIfNeeded();
    await button('複製 Prompt').click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), value);
    await inspect('performance');

    // Use the real picker and persisted hand details, without dispatching a generation.
    const dialog = page.locator('dialog.v5-modal');
    const editGesture = async () => {
      await button(/^編輯設定/).click();
      await dialog.locator('.v5-tabs button').nth(1).click();
      await dialog.locator('[data-row="gesture"] .acc-go').click();
    };
    const pick = async name => {
      const change = dialog.locator('.acc-detail .acc-phone');
      if (await change.isVisible()) await change.click();
      await dialog.getByRole('searchbox').fill(name);
      await dialog.locator('.acc-gallery .acc-tile').filter({ hasText: name }).first().click();
    };
    const finish = async pattern => {
      await button('完成').click();
      await dialog.waitFor({ state: 'detached' });
      assert.match(await preview.inputValue(), pattern);
    };
    await editGesture();
    await pick('手背貼臉頰');
    const surface = dialog.getByRole('group', { name: '貼臉方式' });
    await surface.getByRole('button', { name: '掌心' }).click();
    await dialog.locator('.acc-detail').getByRole('button', { name: '右手', exact: true }).click();
    const source = dialog.locator('.acc-detail details').filter({ hasText: '這款的 Prompt 原文' });
    await source.locator('summary').click();
    const phrase = await source.locator('p').innerText();
    assert.match(phrase, /right palm resting flat/);
    await source.getByRole('button', { name: '複製' }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), phrase);
    await inspect('cheek');
    await finish(/right palm resting flat against the side of her cheek/i);
    assert.equal((await current()).performance.single.gesture.cheekSide, 'palm');
    await page.reload();
    await preview.waitFor();
    assert.match(await preview.inputValue(), /right palm resting flat/i);
    await editGesture();
    await surface.getByRole('button', { name: '手背' }).click();
    await finish(/back of her right hand resting lightly against her outer cheekbone/i);
    await editGesture();
    await pick('單手托腮');
    await finish(/heel of her left palm beneath the corner of her jaw/i);
    await editGesture();
    await pick('雙手框景');
    await finish(/upper left.*lower right.*opposite index fingertip/i);
    await inspect('frame');
    await context.close();
    console.log(width, 'performance preview and clipboard passed');
  }
} finally {
  await browser.close();
}
