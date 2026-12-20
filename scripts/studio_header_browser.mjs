// Exercise the shared header with a disposable profile, no account or provider requests.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const evidence = process.env.STUDIO_EVIDENCE;
if (evidence) await mkdir(evidence,{recursive:true});
const origin = 'http://127.0.0.1:5175';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror',error => errors.push(error.message));
  page.on('console',message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/*',route => new URL(route.request().url()).origin === origin && route.request().method() === 'GET'
    ? route.continue() : route.abort());
  await page.goto(origin+'/Virtual_Photography_Studio/');
  const brand = await page.waitForSelector('.page-header h1');
  const settings = page.locator('.settings-trigger');
  const menu = page.locator('.settings-menu');
  const shells = ['page1-workspace-shell','page2-shell','page3-shell','dll-workspace','video-workspace','saved-cards-shell'];
  for (const [i,shell] of shells.entries()) {
    await page.locator('.page-mode-button').nth(i).click();
    await page.locator('.'+shell).first().waitFor();
    for (const width of [1920,1440,1280,1101,1100,821,820,819,390,375,374,360,320]) {
      await page.setViewportSize({width,height:width === 1280 ? 500 : 900});
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(100);
      const metrics = await brand.evaluate(node => {
        const style = getComputedStyle(node);
        const box = node.getBoundingClientRect();
        const header = document.querySelector('.page-header-content').getBoundingClientRect();
        const trigger = document.querySelector('.settings-trigger').getBoundingClientRect();
        return {
          same:node === document.querySelector('.page-header h1'),
          brand:node.innerText, font:[style.fontSize,style.fontWeight,style.letterSpacing],
          subtitle:!!document.querySelector('.page-header .subtitle'),
          aligned:box.right <= trigger.left && Math.abs(trigger.right-header.right) < 1 &&
            Math.abs(trigger.y-header.y) < 1,
          fits:node.scrollWidth <= node.clientWidth+1 && trigger.right <= innerWidth
        };
      });
      assert.deepEqual(metrics,{same:true,brand:'VIRTUAL PHOTOGRAPHY STUDIO',font:['20px','900','1.5px'],
        subtitle:false,aligned:true,fits:true},JSON.stringify({shell,width,metrics}));
      if (![1440,390,320,1280].includes(width)) continue;
      await settings.click();
      await menu.waitFor();
      assert(await menu.locator('.account-action').isVisible());
      const bounds = await menu.boundingBox();
      assert(bounds.x >= 0 && bounds.x+bounds.width <= width+1 && bounds.y+bounds.height <= page.viewportSize().height+1,
        JSON.stringify({shell,width,bounds}));
      for (const name of ['深色','淺色']) {
        const button = menu.getByRole('button',{name,exact:true});
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'),'true');
        if (evidence && name === '深色' && [1440,390].includes(width))
          await page.screenshot({animations:'disabled',path:join(evidence,shell+'-'+width+'.png')});
      }
      await page.keyboard.press('Escape');
      await menu.waitFor({state:'hidden'});
    }
    console.log(shell,'passed');
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
