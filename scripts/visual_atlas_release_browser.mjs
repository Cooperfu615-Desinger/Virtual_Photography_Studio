// Local production bundles only. Never attach to an existing browser profile.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { readJson } from './lib/catalogBaseline.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const current = resolve(process.argv[2] || 'webapp/dist');
const prior = process.argv[3] && resolve(process.argv[3]);
const base = '/Virtual_Photography_Studio/';
const legacy = readJson('Docs/reports/phase4-completion-2026-10-28/a5/baseline.json.gz').saved[0];
const mime = { html:'text/html', css:'text/css', js:'text/javascript', json:'application/json',
  svg:'image/svg+xml', woff2:'font/woff2' };
const bundles = new Map();
for (const dir of [current,prior].filter(Boolean)) {
  const files = new Map();
  for (const entry of readdirSync(dir,{recursive:true,withFileTypes:true})) {
    if (!entry.isFile()) continue;
    const path = resolve(entry.parentPath,entry.name);
    files.set(base + path.slice(dir.length + 1),path);
  }
  assert(files.has(base+'index.html'));
  bundles.set(dir,files);
}
let active = current;
const requests = [];
const server = createServer((req,res) => {
  const path = bundles.get(active).get(req.url === base ? base+'index.html' : req.url);
  if (req.method !== 'GET' || !path) return res.writeHead(404).end();
  const ext = extname(path).slice(1);
  const compress = ['html','css','js','json'].includes(ext);
  const data = readFileSync(path);
  const body = compress ? gzipSync(data) : data;
  requests.push({url:req.url,bytes:body.length});
  res.writeHead(200,{'Content-Type':mime[ext] || 'image/'+ext,
    'Cache-Control':ext==='html' ? 'no-store' : 'max-age=3600',
    ...(compress && {'Content-Encoding':'gzip'})}).end(body);
});
const browser = await chromium.launch();
try {
  await new Promise((ok,fail) => server.once('error',fail).listen(0,'127.0.0.1',ok));
  const url = 'http://127.0.0.1:'+server.address().port+base;
  const button = (node,name) => node.getByRole('button',{name,exact:true}).first();
  for (const width of [1440,390]) {
    const page = await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'});
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror',e => errors.push(e.message));
    page.on('console',m => { if (m.type()==='error') errors.push(m.text()); });
    // Playwright routing disables HTTP cache. Block external services through CDP instead.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setBlockedURLs',{urls:['https://*','wss://*']});
    const shortcuts = page.locator('.workbench-shortcuts');
    const modal = page.locator('.va-dialog[open]');
    const locks = () => page.evaluate(() => localStorage.getItem('vps.locks'));
    const favorites = () => page.evaluate(() => localStorage.getItem('vps.favorites'));
    const load = async () => {
      await page.goto(url,{waitUntil:'networkidle'});
      await page.locator('.page1-section-card').first().waitFor();
    };
    for (const cache of ['cold','warm']) {
      requests.length = 0;
      await load();
      await shortcuts.locator('img').first().waitFor();
      const atlas = requests.filter(r => r.url.includes('/visual-atlas/'));
      assert(!requests.some(r => r.url.endsWith('.avif')));
      assert.equal(atlas.filter(r => r.url.endsWith('/index.json')).length,cache==='cold'?1:0);
      if (cache==='warm') assert.equal(atlas.length,0);
      const bytes = rows => rows.reduce((n,r) => n+r.bytes,0);
      console.log({width,cache,requests:requests.length,bytes:bytes(requests),atlasBytes:bytes(atlas)});
    }
    const shells = ['page1-workspace-shell','page2-shell','page3-shell','dll-workspace','video-workspace','saved-cards-shell'];
    for (const [i,cls] of shells.entries()) {
      await page.locator('.page-mode-button').nth(i).click();
      await page.locator('.'+cls).first().waitFor();
      await page.waitForLoadState('networkidle');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.images].every(img => !img.complete || img.naturalWidth > 0)),cls);
    }
    await button(page,'Prompt 工作台').click();
    await shortcuts.waitFor();
    await page.evaluate(raw => {
      localStorage.setItem('vps.favorites',JSON.stringify([raw]));
    },legacy.raw);
    await load();
    await button(page,'Saved Cards').click();
    const card = page.locator('.prompt-card').first();
    await card.waitFor();
    await page.evaluate(() => Object.defineProperty(navigator,'clipboard',{
      value:{writeText:async text => {window.testCopy=text;}}
    }));
    await card.locator('.primary-copy-grok').click();
    await page.waitForFunction(text => window.testCopy===text,legacy.old.grokPrompt);
    await button(card,'套用目前預覽').click();
    await button(page,'Prompt 工作台').click();
    await shortcuts.waitFor();
    const before = [await locks(),await favorites()];
    await button(shortcuts,'上身').click();
    await modal.locator('article img').first().waitFor();
    await page.context().setOffline(true);
    await button(modal,'放大').click();
    await modal.locator('.va-zoom .va-photo').waitFor();
    await page.waitForFunction(() => {
      const image = document.querySelector('.va-zoom img');
      return image?.naturalWidth > 0 && image.src.endsWith('.webp');
    });
    await page.keyboard.press('Escape');
    await button(modal,'取消').click();
    await page.context().setOffline(false);
    assert.deepEqual([await locks(),await favorites()],before);
    assert(errors.every(e => e.includes('ERR_INTERNET_DISCONNECTED')),errors.join('\n'));
    errors.length = 0;
    if (prior) {
      active = prior;
      await load();
      assert.equal(await shortcuts.count(),0);
      assert.equal(await favorites(),before[1]);
      active = current;
      await load();
      await shortcuts.waitFor();
      assert.deepEqual([await locks(),await favorites()],before);
    }
    // A corrupt HD response must recover to the actual pilot preview.
    const shirt = readJson(resolve(current,'visual-atlas/v2.0.0/index.json'))['wardrobe:上身-tops:襯衫:1'];
    let rejected = false;
    await page.route('**/'+shirt.hd,route => {
      rejected = true;
      return route.fulfill({contentType:'image/avif',body:'corrupt'});
    });
    await button(shortcuts,'上身').click();
    await button(modal,'放大').click();
    await button(modal,'放大細節').click();
    await page.waitForFunction(file => {
      const img = document.querySelector('.va-zoom img');
      return img?.naturalWidth > 0 && img.src.endsWith(file);
    },shirt.preview);
    assert(rejected);
    await button(modal,'關閉').click();
    await page.route('**/visual-atlas/**/index.json',r => r.fulfill({status:200,body:'invalid'}));
    await load();
    await button(shortcuts,'上身').click();
    await modal.getByText(/圖片索引暫時無法載入/).waitFor();
    await modal.getByRole('searchbox').fill('襯衫');
    await modal.locator('article .va-photo span').first().waitFor();
    await button(modal,'取消').click();
    assert.deepEqual([await locks(),await favorites()],before);
    assert.deepEqual(errors,[]);
    console.log(width,'six workspaces, legacy card, offline preview, corrupt HD and index passed', {rollback:Boolean(prior)});
    await page.close();
  }
} finally {
  server.close();
  await browser.close();
}
