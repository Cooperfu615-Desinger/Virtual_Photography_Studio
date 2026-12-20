// Disposable browser contexts. Block writes and external requests, including image providers.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = process.env.STUDIO_EVIDENCE;
if (output) await mkdir(output, { recursive: true });
const b = await chromium.launch();
try {
  for (const phase of [4, 5, 6, 7]) {
    for (const width of [1440, 390]) {
      const p = await b.newPage({
          viewport: { width, height: width === 390 ? 900 : 1000 },
          serviceWorkers: 'block',
        }),
        errors = [];
      p.setDefaultTimeout(15000);
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      const origin = 'http://127.0.0.1:5175';
      await p.route('**/*', (r) =>
        new URL(r.request().url()).origin === origin && r.request().method() === 'GET'
          ? r.continue()
          : r.abort(),
      );
      await p.goto(origin + '/Virtual_Photography_Studio/');
      const editor = p.locator('.page1-editor');
      const click = (base, name) => base.getByRole('button', { name, exact: true }).first().click();
      const tab = async (n) => p.locator('.page1-section-card').nth(n).click();
      const dialog = p.locator('.va-dialog[open]');
      const field = (k) => editor.locator('.va-field').filter({ has: p.locator('[id="va-' + k + 'Id"]') });
      const chosen = (k) => field(k).locator('select').inputValue();
      const snap = async (name, node) => {
        await node.scrollIntoViewIfNeeded();
        await p.waitForTimeout(300);
        if (output)
          await p.screenshot({ path: join(output, 'p' + phase + '-' + width + '-' + name + '.png') });
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      };
      const choose = async (k, i = 0) => {
        const f = field(k);
        await click(f, '圖鑑');
        await dialog.locator('article').first().waitFor();
        const card = dialog.locator('article .va-card:not(:disabled)').nth(i);
        const name = await card.locator('strong').textContent();
        await card.click();
        assert.equal(await f.locator('option:checked').textContent(), name);
        await click(f, '放大');
        await p.keyboard.press('Escape');
        console.log(width, k, name);
      };
      await editor.waitFor();
      if (phase === 4) {
        await choose('hairColor', 1);
        await editor.locator('.va-styles button').nth(2).click();
        assert((await chosen('hairStylingState')).includes('微風吹拂'));
        await snap('hair', field('hairColor'));
        await click(field('hairColor'), '全無');
        assert((await chosen('hairColor')).includes('全無'));
        await editor.locator('select').first().selectOption('2');
        await choose('hairColorB', 2);
        assert.notEqual(await chosen('hairColorB'), await chosen('hairColorA'));
        await snap('duo', field('hairColorB'));
      }
      if (phase === 5) {
        await tab(1);
        assert.equal(
          await editor.locator('.specified-action-grid').getByText('全無', { exact: true }).count(),
          1,
        );
        assert.equal(await editor.getByRole('button', { name: '指定動作全無' }).count(), 0);
        const part = (k) =>
          editor.locator('.va-part').filter({ has: p.locator('[data-performance-part="' + k + '"]') });
        const expression = part('expression');
        await click(expression, '圖鑑');
        await dialog.getByRole('searchbox').fill('柔和微笑');
        await click(dialog, '比較');
        await click(dialog, '細微');
        await click(dialog, '套用');
        await click(part('gaze'), '圖鑑');
        await click(dialog, '清澈');
        await snap('expression', expression);
        await click(expression, '表情鎖定');
        assert(await expression.locator('select').isDisabled());
        await click(expression, '表情鎖定');
        assert.equal(
          JSON.parse(await p.evaluate(() => localStorage.getItem('vps.locks'))).performance.single.expression
            .strength,
          'subtle',
        );
        await click(part('head'), '圖鑑');
        assert.equal(await dialog.locator('article').count(), 27);
        await dialog.locator('.va-card').first().click();
        assert.equal(await dialog.getByText('套用').count(), 0);
        await click(dialog, '關閉');
        for (const k of ['gesture', 'prop']) {
          await click(part(k), '圖鑑');
          await dialog.locator('.va-card').first().click();
          await click(part(k), '全無');
        }
        await click(part('gaze'), '調整眼神細節');
        await p
          .locator('dialog[open] .hg-grid img[src*="visual-atlas"]')
          .first()
          .waitFor({ state: 'attached' });
        const details = p.locator('dialog[open]');
        await snap('gaze', details);
        await click(details, '閉眼');
        await p.keyboard.press('Escape');
        assert(await part('gaze').locator('select').isDisabled());
        await click(part('gaze'), '圖鑑');
        assert(await dialog.locator('.va-card').first().isDisabled());
        await click(dialog, '取消');
        await click(part('gaze'), '調整眼神細節');
        await click(details, '直視鏡頭');
        await p.keyboard.press('Escape');
        assert.equal(await part('gaze').locator('select').inputValue(), 'gaze-mood-001');
        await click(part('gaze'), '全無');
        const state = JSON.parse(await p.evaluate(() => localStorage.getItem('vps.locks'))).performance.single;
        assert.equal(state.gaze.id, 'look-v2-1-0');
        assert(!state.gaze.moodId);
        await click(part('expression'), '調整表情細節');
        await details.locator('.bp-grid img[src*="visual-atlas"]').first().waitFor({ state: 'attached' });
        await p.keyboard.press('Escape');
        await tab(0);
        await editor.locator('select').first().selectOption('2');
        await tab(1);
        await click(editor.locator('.bp-tabs').first(), '人物 2');
        await click(part('expression'), '圖鑑');
        await click(dialog, '柔和微笑');
        assert(
          JSON.parse(
            await p.evaluate(() => localStorage.getItem('vps.locks')),
          ).performance.B.expression.id.includes('柔和微笑'),
        );
      }
      if (phase === 6) {
        await tab(2);
        const panel = (name) => editor.getByText(name, { exact: true }).first().click();
        await panel('上下身單件');
        await click(editor.locator('.va-bottom-tabs'),'裙裝');
        await choose('skirt', 18);
        assert((await chosen('skirt')).includes('開衩長裙'));
        await click(field('skirt'), '全無');
        await click(editor.locator('.va-bottom-tabs'),'褲裝');
        await choose('pants');
        await snap('pants', field('pants'));
        await panel('完整造型');
        const presetSelect = field('outfitPreset').locator('select');
        await presetSelect.selectOption('random');
        assert.equal(await chosen('outfitPreset'), 'random');
        await presetSelect.selectOption('');
        assert.equal(await chosen('outfitPreset'), '');
        const colour = (key) => field(key).locator('xpath=ancestor::section[1]').locator('.field-heading-row').filter({hasText:'連身配色'});
        assert.equal(await colour('dress').count(), 0);
        for (const key of ['outfitPreset', 'specialOutfit', 'dress']) {
          await choose(key);
          await snap(key, field(key));
          if (key === 'dress') {
            const row = await field(key).boundingBox();
            const below = await colour(key).boundingBox();
            assert(below && below.y >= row.y + row.height - 1);
            await field(key).locator('select').selectOption('random');
            assert.equal(await colour(key).count(), 0);
            await choose(key);
          }
          await click(field(key), '全無');
          assert.equal(await colour('dress').count(), 0);
        }
        await tab(0);
        await editor.locator('select').first().selectOption('2');
        await tab(2);
        await panel('上下身單件');
        for (const role of ['A','B']) await click(editor.locator('[data-role="'+role+'"] .va-bottom-tabs'),'裙裝');
        await choose('skirtB');
        assert.notEqual(await chosen('skirtB'), await chosen('skirtA'));
        await panel('完整造型');
        for (const key of ['dressA','dressB']) {
          assert.equal(await colour(key).count(), 0);
          await choose(key);
          assert(await colour(key).isVisible());
          assert.equal(await colour(key === 'dressA' ? 'dressB' : 'dressA').count(), 0);
          await click(field(key), '全無');
          assert.equal(await colour(key).count(), 0);
        }
      }
      if (phase === 7) {
        await tab(2);
        await editor.getByText('鞋襪與外層', { exact: true }).first().click();
        const details = key => field(key).locator('xpath=ancestor::section[1]')
          .locator('.field-heading-row').filter({hasText:/配色|版型|開合|穿法|圖案|配戴方式/});
        const panel = name => editor.getByText(name, {exact:true}).first().click();
        await panel('完整造型');
        await field('outfitPreset').locator('select').selectOption({label:'套裝：短版運動T熱褲'});
        await panel('鞋襪與外層');
        for (const key of ['legwear','shoes']) {
          assert.match(await field(key).innerText(), /套裝內含/);
          assert.equal(await details(key).count(), 0);
          await choose(key, 1);
          assert(await details(key).first().isVisible());
          await click(field(key), '全無');
          assert.match(await field(key).innerText(), /保留原搭配/);
          assert.equal(await details(key).count(), 0);
        }
        await snap('preset-layers', field('shoes'));
        await panel('完整造型');
        await click(field('outfitPreset'), '全無');
        await panel('鞋襪與外層');
        const checkItem = async (key, index = 0) => {
          assert.equal(await details(key).count(), 0, key);
          await choose(key, index);
          assert(await details(key).first().isVisible(), key);
          await click(field(key), '全無');
          assert.equal(await details(key).count(), 0, key);
          await choose(key, index);
        };
        await checkItem('outerwear');
        await snap('outerwear',field('outerwear'));
        await checkItem('legwear');
        await checkItem('shoes', 1);
        await field('shoes').locator('select').selectOption({ label: '赤腳' });
        assert((await chosen('shoes')).includes('赤腳'));
        assert.equal(await details('shoes').count(), 0);
        await snap('shoes', field('shoes'));
        await click(field('shoes'), '全無');
        assert((await chosen('shoes')).includes('全無'));
        await editor.getByText('配件細節', { exact: true }).first().click();
        for (const key of ['headAccessory', 'eyewear', 'headphones', 'faceCovering']) await checkItem(key);
        await snap('accessory', field('eyewear'));
        const jewels = editor.locator('.jewelry-editor');
        await jewels.locator('summary').filter({ hasText: '耳環' }).first().click();
        await click(jewels, '圖鑑');
        await dialog.locator('.va-card').first().click();
        await snap('jewel', jewels.locator('.va-pick').first());
        await click(jewels, '放大');
        await p.keyboard.press('Escape');
        const earring = jewels.locator('.jewel-columns:visible').first();
        await click(earring, '全無');
        assert(await earring.getByRole('button', { name: '全無', exact: true }).first().isDisabled());
        for (const label of ['頸部', '腰身']) {
          const layer = jewels
            .locator('details')
            .filter({ has: p.locator('summary').filter({ hasText: label }) })
            .first();
          await layer.locator('summary').first().click();
          await click(layer, '圖鑑');
          await dialog.locator('.va-card').first().click();
          await click(layer, '全無');
        }
        await tab(0);
        await editor.locator('select').first().selectOption('2');
        await tab(2);
        await editor.getByText('鞋襪與外層', { exact: true }).first().click();
        await checkItem('shoesB', 1);
        assert.equal(await details('shoesA').count(), 0);
        assert.notEqual(await chosen('shoesB'), await chosen('shoesA'));
      }
      assert.deepEqual(errors, []);
      console.log('Passed', phase, width);
      await p.close();
    }
  }
} finally {
  await b.close();
}
