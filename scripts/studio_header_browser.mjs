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
  // Hold the first lazy import to inspect the fallback before resolving it.
  let resume;
  const ready = new Promise(resolve => { resume = resolve; });
  await page.route('**/Page2Workspace.jsx*', async route => {
    await ready;
    await route.fallback();
  });
  await page.goto(origin+'/Virtual_Photography_Studio/');
  const brand = await page.waitForSelector('.page-header h1');
  const settings = page.locator('.settings-trigger');
  const menu = page.locator('.settings-menu');
  const tabs = page.locator('.page-mode-button');
  const header = page.locator('.page-header');
  await page.locator('.page1-workspace-shell').waitFor();
  const original = await header.boundingBox();
  await tabs.nth(1).click();
  try {
    const loading = page.locator('.container > .workspace-loading');
    await loading.waitFor();
    assert.deepEqual(await header.boundingBox(),original);
    assert(await loading.evaluate(el => el.getBoundingClientRect().bottom >= innerHeight-1));
  } finally {
    resume();
  }
  await page.locator('.page2-shell').waitFor();
  assert.deepEqual(await header.boundingBox(),original);
  const reference = new Map();
  const shells = ['page1-workspace-shell','page2-shell','page3-shell','dll-workspace','video-workspace','saved-cards-shell'];
  for (const [i,shell] of shells.entries()) {
    await tabs.nth(i).click();
    await page.locator('.'+shell).first().waitFor();
    for (const width of [2048,1920,1440,1280,1101,1100,966,965,821,820,819,390,375,374,360,320]) {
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
      const layout = await page.evaluate(shell => {
        const rect = el => {
          const {x,y,width,height} = el.getBoundingClientRect();
          return [x,y,width,height];
        };
        const query = selector => document.querySelector(selector);
        const first = shell === 'page1-workspace-shell'
          ? query(matchMedia('(max-width:1100px)').matches ? '.studio-jumps' : '.capture-mode-bar')
          : query('.'+shell);
        return {
          header:rect(query('.page-header')), title:rect(query('.workbench-brand')),
          settings:rect(query('.settings-trigger')), content:rect(first).slice(0,3),
          buttons:[...document.querySelectorAll('.page-mode-button')].flatMap(rect),
          viewport:document.body.clientWidth, overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)
        };
      },shell);
      const context = JSON.stringify({shell,width,layout});
      const [left,top,span,height] = layout.header;
      const gutter = width <= 820 ? 8 : 14;
      assert.equal(layout.overflow,0,context);
      assert.equal(layout.buttons.length,24,context);
      assert.equal(top,28,context);
      assert.equal(span,Math.min(layout.viewport,1960)-2*gutter,context);
      assert.deepEqual(layout.content,[left,top+height+20,span],context);
      if (!i) reference.set(width,layout);
      for (const key of ['header','title','settings','buttons','content']) {
        const expected = reference.get(width)[key];
        assert(layout[key].every((n,j) => Math.abs(n-expected[j]) <= 1),context);
      }
      if (width === 1440 || width === 390) console.log(shell,width,layout.content);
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
    // A long settings column leaves room for the preview to stick. With
    // equal columns it must scroll away so its lower controls stay reachable.
    if (shell === 'dll-workspace') {
      await page.setViewportSize({width:1440,height:900});
      const form = page.locator('.dll-workspace-form');
      await form.evaluate(el => el.style.minHeight = '1600px');
      await page.evaluate(() => window.scrollTo(0,300));
      assert.equal((await page.locator('.dll-workspace-main').boundingBox()).y,153);
      await form.evaluate(el => el.style.removeProperty('min-height'));
    }
    for (const [width,height,fixed] of [[1440,900,true],[1101,521,true],[1101,520,false],[1100,700,false],[390,720,false]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(() => window.scrollTo(0,0));
      await page.waitForTimeout(100);
      const before = await header.boundingBox();
      const result = await page.evaluate(({shell,fixed}) => {
        const target = fixed && shell === 'page1-workspace-shell'
          ? document.querySelector('.'+shell) : document.scrollingElement;
        target.scrollTop = 360;
        return {offset:target.scrollTop, range:target.scrollHeight-target.clientHeight,
          position:getComputedStyle(document.querySelector('.page-header')).position};
      },{shell,fixed});
      assert.equal(result.position === 'sticky',fixed);
      if (result.range > 0) assert(result.offset > 0);
      const after = await header.boundingBox();
      assert(Math.abs(after.y-before.y+(fixed ? 0 : result.offset)) <= 1,JSON.stringify({shell,width,before,after,result}));
      if (fixed) {
        assert(await settings.evaluate(el => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }));
        if (shell === 'dll-workspace') {
          const main = await page.locator('.dll-workspace-main').boundingBox();
          const grid = await page.locator('.dll-workspace-grid').boundingBox();
          assert(Math.abs(main.y-Math.min(153,grid.y+grid.height-main.height)) <= 1);
        }
        if (evidence && width === 1440) await page.screenshot({path:join(evidence,shell+'-scroll.png')});
      }
    }
    await page.evaluate(() => window.scrollTo(0,0));
    console.log(shell,'passed');
  }
  await page.setViewportSize({width:1440,height:900});
  const start = await header.boundingBox();
  for (const i of [0,3,4,1,2,5,0]) {
    await tabs.nth(i).click();
    await page.locator('.'+shells[i]).first().waitFor();
    assert.deepEqual(await header.boundingBox(),start);
    assert.equal(await tabs.nth(i).getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(() => window.scrollY),0);
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
