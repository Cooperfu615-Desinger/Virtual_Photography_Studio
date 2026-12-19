// Disposable browser contexts. Block writes and external requests, including image providers.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = process.env.STUDIO_EVIDENCE;
if (output) await mkdir(output, { recursive: true });
const b = await chromium.launch();
try {
  for (const width of [1447, 1101, 1100, 390, 320]) {
    const p = await b.newPage({
        viewport: { width, height: 875 },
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
    await p.locator('.page1-section-card').nth(3).click();
    const scene = p.locator('.scene-editor-card--base');
    const light = p.locator('.scene-editor-lighting');
    const trigger = scene.locator('.scene-location-trigger');
    const click = (root, name) => root.getByRole('button', {name, exact:true}).click();
    const capture = async (root, name) => {
      await root.evaluate(el => el.scrollIntoView({block:'center'}));
      await p.waitForTimeout(300);
      if (output) await p.screenshot({path:join(output, name + width + '.png')});
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(await root.getByText('清空可清除項目').count(), 0);
      for (const row of await root.locator('.va-pick .va-row').all()) {
        assert.deepEqual(await row.locator('button').allTextContents(), ['全無','圖鑑','放大']);
        assert(await row.evaluate(el => [...el.children].every(btn =>
          btn.offsetTop === el.firstElementChild.offsetTop && btn.scrollWidth <= btn.clientWidth + 1)));
      }
    };
    await scene.locator('select').first().selectOption({label:'室內'});
    await trigger.click();
    await p.getByRole('searchbox',{name:'搜尋場景'}).fill('英式小旅館');
    await p.locator('[data-scene-location-option]').first().click();
    assert.match(await trigger.innerText(), /英式小旅館/);
    await capture(scene,'scene');
    const thumb = await scene.locator('.va-pick > button').boundingBox();
    assert(thumb.x + thumb.width <= (await trigger.boundingBox()).x);
    assert(await scene.locator('.scene-seat-hint').isVisible());
    assert((await scene.locator('select').first().boundingBox()).y < (await trigger.boundingBox()).y);
    await scene.locator('.va-pick > button').click();
    const dialog = p.locator('.va-dialog[open]');
    await click(dialog,'取消');
    await click(scene,'放大');
    await dialog.locator('.va-zoom img').waitFor();
    await p.keyboard.press('Escape');
    assert.match(await trigger.innerText(), /英式小旅館/);
    await click(scene,'全無');
    assert.match(await trigger.innerText(), /全無/);
    assert.deepEqual(await light.locator('.field-heading-row label').allTextContents(), ['環境光','人物光線']);
    for (const field of await light.locator('.va-field').all()) {
      await click(field,'圖鑑');
      await dialog.locator('.va-card').first().click();
      await field.locator('.va-pick img').waitFor();
    }
    await capture(light,'light');
    await click(light,'全部隨機');
    assert.deepEqual(errors,[]);
    console.log(width,'passed');
    await p.close();
  }
} finally {
  await b.close();
}
