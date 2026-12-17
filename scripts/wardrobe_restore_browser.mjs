// Local standard-prompt and Saved Card round trips. Only synthetic wardrobe
// selections in a fresh browser context. No provider, upload or mutation calls.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { wardrobeAngles, wardrobeExamples, wardrobeLocks, renderWardrobe } from './wardrobe_visibility_matrix.mjs';
import { getNewMidjourneyParameterSettings } from '../webapp/src/lib/engine/midjourneyParameterContract.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = new URL('http://127.0.0.1:' + Number(process.env.STUDIO_PORT || 5175));
const out = process.env.STUDIO_EVIDENCE;
if (out) await mkdir(out, { recursive: true });
const single = wardrobeLocks({
  orbitId: wardrobeAngles[4], ...wardrobeExamples.punk, ...wardrobeExamples.shirt, ...wardrobeExamples.belt,
  topColorId: '白色', outerwearColorId: '黑色',
}, getNewMidjourneyParameterSettings());
const pair = wardrobeLocks({
  orbitId: wardrobeAngles[4], topAId: '短袖上衣', topBId: '襯衫',
  outerwearAId: '西裝外套', outerwearAOpeningId: '扣子扣一半', outerwearAColorId: '白色',
  outerwearBId: '龐克風皮衣', outerwearBOpeningId: '拉鏈拉一半', outerwearBColorId: '紅色',
  waistAccessoryAId: '寬版皮革腰帶', waistAccessoryBId: '鉚釘皮革腰帶',
}, { ...getNewMidjourneyParameterSettings(), subjectCount: '2' });
const pairText = renderWardrobe(pair, 'v2-paste').outputs.gpt;
const empty = wardrobeLocks({});
const errors = [];
const hidden = /prominent zipper hardware|zipped halfway up|off-center buckle|buttoned halfway|placket construction|cartoon doodle chest graphic/i;
const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 900 : 1000 },
      permissions: ['clipboard-read', 'clipboard-write'], serviceWorkers: 'block',
    });
    await context.route('**/*', route => {
      const req = route.request();
      if (req.method() !== 'GET') errors.push('Unexpected ' + req.method());
      return req.method() === 'GET' && new URL(req.url()).origin === origin.origin ? route.continue() : route.abort();
    });
    await context.addInitScript(locks => {
      if (!localStorage.getItem('vps.locks')) localStorage.setItem('vps.locks', JSON.stringify(locks));
    }, single);
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const button = name => page.getByRole('button', { name, exact: true });
    const current = () => page.evaluate(() => JSON.parse(localStorage.getItem('vps.locks')));
    const preview = button('複製 Prompt').locator('xpath=ancestor::article').locator('textarea');
    const modal = page.getByRole('dialog', { name: '標準格式回填' });
    const inspect = async label => {
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished));
      });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1
        && ![...document.images].some(img => img.offsetWidth && img.complete && !img.naturalWidth)), label);
      assert.deepEqual(errors, []);
      if (out) await page.screenshot({ path: join(out, width + '-' + label + '.png') });
    };
    const paste = async (text, count) => {
      await button('回填 Prompt').click();
      const submit = modal.getByRole('button', { name: '確認回填' });
      assert.ok(await submit.isDisabled());
      const input = modal.getByRole('textbox', { name: 'Prompt 內容' });
      await input.fill(text);
      assert.ok(await submit.isEnabled());
      await inspect('paste-' + count);
      await submit.click();
      await modal.waitFor({ state: 'hidden' });
      await page.waitForFunction(n => JSON.parse(localStorage.getItem('vps.locks')).subjectCount === n, count);
      assert.doesNotMatch(await preview.inputValue(), hidden);
      return current();
    };
    await page.goto(new URL('/Virtual_Photography_Studio/', origin).href);
    await preview.waitFor();
    await button('複製 Prompt').click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(copied, await preview.inputValue());
    assert.match(copied, /black fitted punk leather jacket with metal studs/i);
    assert.doesNotMatch(copied, hidden);
    await button('加入最愛').click();
    const two = await paste(pairText, '2');
    for (const key of ['orbitId', 'topAId', 'topBId', 'outerwearAId', 'outerwearBId', 'outerwearAColorId',
      'outerwearBColorId', 'waistAccessoryAId', 'waistAccessoryBId']) assert.equal(two[key], pair[key], key);
    for (const key of ['outerwearAOpeningId', 'outerwearBOpeningId']) assert.equal(two[key], empty[key], key);
    const [, a, b] = (await preview.inputValue()).split(/Woman [12]:/);
    assert.match(a, /white blazer.*wide leather waist belt/i);
    assert.match(b, /red punk leather jacket.*studded leather waist belt/i);
    await preview.scrollIntoViewIfNeeded();
    await inspect('duo');
    const one = await paste(copied, '1');
    for (const key of ['orbitId', 'topId', 'topColorId', 'outerwearId', 'outerwearColorId', 'outerwearFitId',
      'waistAccessoryId']) assert.equal(one[key], single[key], key);
    for (const key of ['outerwearOpeningId', 'topPatternId']) assert.equal(one[key], empty[key], key);
    await page.reload();
    await preview.waitFor();
    assert.equal((await current()).orbitId, single.orbitId);
    assert.match(await preview.inputValue(), /black fitted punk leather jacket with metal studs/i);
    assert.doesNotMatch(await preview.inputValue(), hidden);
    await button('Saved Cards').click();
    await button('全部來源 (1)').waitFor();
    await button('套用目前預覽').click();
    await preview.waitFor();
    const restored = await current();
    for (const key of ['orbitId', 'topPatternId', 'outerwearId', 'outerwearOpeningId',
      'waistAccessoryId']) assert.equal(restored[key], single[key], key);
    assert.doesNotMatch(await preview.inputValue(), hidden);
    await page.locator('.page1-section-card').filter({ hasText: '攝影成像' }).click();
    const orbit = page.locator('[data-photography-field="orbitId"]');
    const front = wardrobeLocks({ orbitId: wardrobeAngles[0] }).orbitId;
    await orbit.getByTitle(wardrobeAngles[0], { exact: true }).click();
    await page.waitForFunction(id => JSON.parse(localStorage.getItem('vps.locks')).orbitId === id, front);
    const visible = await preview.inputValue();
    for (const part of ['prominent zipper hardware', 'zipped halfway up', 'off-center buckle',
      'placket construction', 'cartoon doodle chest graphic']) assert.ok(visible.includes(part), part);
    await preview.scrollIntoViewIfNeeded();
    await inspect('front');
    console.log(width, 'single and duo paste, reload, Saved Card restore and return to front passed');
    for (const [i, outerwearStylingId] of ['全無', '單肩露出', '雙肩露出'].entries()) {
      const state = wardrobeLocks({ framingId: '牛仔中景 (Cowboy Shot)', orbitId: wardrobeAngles[4],
        outerwearId: '龐克風皮衣', outerwearFitId: '合身', outerwearColorId: '黑色', outerwearStylingId,
        topId: '坦克背心', topColorId: '淺灰色' }, getNewMidjourneyParameterSettings());
      await page.evaluate(value => localStorage.setItem('vps.locks', JSON.stringify(value)), state);
      await page.reload();
      await preview.waitFor();
      const rear = await preview.inputValue();
      assert.match(rear, /punk leather jacket with metal studs/);
      assert.equal(rear.includes('tank top'), i !== 0);
      if (i) assert.match(rear, /continuous back panel.*layered over light grey tank top with wide shoulder bands/);
      await button('複製 Prompt').click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), rear);
      await preview.scrollIntoViewIfNeeded();
      await inspect('rear-tank-' + i);
      await page.locator('.page1-section-card').filter({ hasText: '攝影成像' }).click();
      await orbit.getByTitle(wardrobeAngles[0], { exact: true }).click();
      await page.waitForFunction(id => JSON.parse(localStorage.getItem('vps.locks')).orbitId === id, front);
      assert.match(await preview.inputValue(), /light grey tank top, sleeveless casual fit/i);
      const active = await current();
      for (const key of ['topId', 'topColorId', 'outerwearId', 'outerwearStylingId']) assert.equal(active[key], state[key]);
    }
    console.log(width, 'rear tank, single and double slip, clipboard and front recovery passed');
    await context.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
