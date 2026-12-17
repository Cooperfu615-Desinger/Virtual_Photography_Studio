// Isolated browser exercise. Use only the local Vite server with synthetic locks.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { wardrobeAngles, wardrobeExamples, wardrobeLocks } from './wardrobe_visibility_matrix.mjs';
import { getNewMidjourneyParameterSettings } from '../webapp/src/lib/engine/midjourneyParameterContract.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = new URL('http://127.0.0.1:' + Number(process.env.STUDIO_PORT || 5175));
const out = process.env.STUDIO_EVIDENCE;
const locksFor = angle => wardrobeLocks({ ...wardrobeExamples.punk, orbitId: wardrobeAngles[angle / 45] },
  getNewMidjourneyParameterSettings());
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
    }, locksFor(0));
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
    const current = () => page.evaluate(() => JSON.parse(localStorage.getItem('vps.locks')));
    const preview = button('複製 Prompt').locator('xpath=ancestor::article').locator('textarea');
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
    const views = {};
    await page.locator('.page1-section-card').filter({ hasText: '攝影成像' }).click();
    const orbit = page.locator('[data-photography-field="orbitId"]');
    for (const degrees of [0, 90, 135, 180, 225, 270, 315, 45, 0, 180]) {
      const expected = locksFor(degrees);
      await orbit.getByTitle(wardrobeAngles[degrees / 45], { exact: true }).click();
      await page.waitForFunction(id => JSON.parse(localStorage.getItem('vps.locks')).orbitId === id, expected.orbitId);
      const active = await current();
      for (const key of Object.keys(wardrobeExamples.punk)) assert.equal(active[key], expected[key], key);
      const value = await preview.inputValue();
      assert.match(value, /punk leather jacket/i);
      const wardrobe = value.split('Wardrobe:\n')[1].split('\n\n')[0];
      assert.match(wardrobe, /punk leather jacket with metal studs/i);
      if ([0, 45, 315].includes(degrees)) {
        assert.match(wardrobe, /prominent zipper hardware/i);
        assert.match(wardrobe, /zipped halfway up/i);
        assert.match(wardrobe, /cartoon doodle chest graphic/i);
      } else {
        assert.doesNotMatch(wardrobe, /zipper|zipped|cartoon doodle|front print|centered on the chest/i);
      }
      if (views[degrees]) assert.equal(views[degrees], wardrobe);
      views[degrees] = wardrobe;
    }
    if (out) await writeFile(join(out, width + '-views.json'), JSON.stringify(views, null, 2));
    if (width <= 1100) await button('看預覽').click();
    else await page.locator('.page1-output-panel').scrollIntoViewIfNeeded();
    await button('複製 Prompt').click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await preview.inputValue());
    await inspect('rear');
    await button('加入最愛').click();
    await button('Saved Cards').click();
    await button('全部來源 (1)').waitFor();
    await inspect('saved');
    await button('套用目前預覽').click();
    await preview.waitFor();
    assert.equal((await current()).orbitId, locksFor(180).orbitId);
    assert.ok((await preview.inputValue()).includes(views[180]));
    await inspect('restored');
    console.log(width, 'eight orbits, wardrobe locks, preview, clipboard and saved restore passed');
    const layers = wardrobeLocks({
      orbitId: wardrobeAngles[4], outerwearId: '毛呢大衣', outerwearOpeningId: '敞開穿',
      topPatternId: '滿版卡通塗鴉印花', outerwearPatternId: '滿版龐克塗鴉印花', waistAccessoryId: '雙層銀鏈愛心腰鍊',
    }, getNewMidjourneyParameterSettings());
    await page.evaluate(state => localStorage.setItem('vps.locks', JSON.stringify(state)), layers);
    await page.reload();
    await preview.waitFor();
    await page.locator('.page1-section-card').filter({ hasText: '攝影成像' }).click();
    for (const degrees of [180, 0, 180]) {
      await orbit.getByTitle(wardrobeAngles[degrees / 45], { exact: true }).click();
      await page.waitForFunction(id => JSON.parse(localStorage.getItem('vps.locks')).orbitId === id, locksFor(degrees).orbitId);
      const text = await preview.inputValue();
      assert.match(text, /wool coat, all-over punk graffiti print/i);
      assert.equal(/cartoon doodle/i.test(text), degrees === 0);
      assert.equal(/silver waist chain/i.test(text), degrees === 0);
      const active = await current();
      for (const key of ['topPatternId', 'outerwearPatternId', 'waistAccessoryId']) assert.equal(active[key], layers[key]);
    }
    if (width <= 1100) await button('看預覽').click();
    else await page.locator('.page1-output-panel').scrollIntoViewIfNeeded();
    await button('複製 Prompt').click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await preview.inputValue());
    await inspect('layers');
    console.log(width, 'coat, inner print and waist jewelry are reversible');
    const sporty = wardrobeLocks({ orbitId: wardrobeAngles[4], topId: '全無', pantsId: '全無',
      outfitPresetId: '套裝：短版運動T熱褲' }, getNewMidjourneyParameterSettings());
    await page.evaluate(state => localStorage.setItem('vps.locks', JSON.stringify(state)), sporty);
    await page.reload();
    await preview.waitFor();
    await page.getByRole('button', { name: /C 穿搭/ }).click();
    await button('鞋襪與外層').click();
    const shoes = page.locator('.wardrobe-editor-card--shoes').getByRole('combobox');
    const help = page.locator('#shoesId-help');
    await help.waitFor();
    assert.ok(await shoes.isEnabled());
    assert.ok(await shoes.getByRole('option', { name: '樂福鞋', exact: true }).isEnabled());
    assert.ok(await shoes.evaluate(select => [...select.labels].some(label => label.control === select)));
    assert.equal(await shoes.getAttribute('aria-describedby'), 'shoesId-help');
    assert.match(await help.innerText(), /low-top sneakers/);
    assert.match(await page.locator('#legwearId-help').innerText(), /knee-high athletic socks/);
    assert.match(await preview.inputValue(), /low-top sneakers/i);
    const loafers = wardrobeLocks({ shoesId: '樂福鞋' }).shoesId;
    await shoes.selectOption(loafers);
    await page.waitForFunction(id => JSON.parse(localStorage.getItem('vps.locks')).shoesId === id, loafers);
    assert.match(await help.innerText(), /low-top sneakers.*樂福鞋.*全無/);
    assert.match(await preview.inputValue(), /loafers/i);
    assert.doesNotMatch(await preview.inputValue(), /low-top sneakers/i);
    await help.scrollIntoViewIfNeeded();
    await inspect('replacement');
    await shoes.selectOption(sporty.shoesId);
    await page.waitForFunction(id => JSON.parse(localStorage.getItem('vps.locks')).shoesId === id, sporty.shoesId);
    assert.match(await preview.inputValue(), /low-top sneakers/i);
    assert.doesNotMatch(await preview.inputValue(), /loafers/i);
    assert.equal((await current()).outfitPresetId, sporty.outfitPresetId);
    await inspect('bundled');
    console.log(width, 'preset footwear, replacement and restore passed');
    await context.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
