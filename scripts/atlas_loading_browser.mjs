import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bundle, indexPath} from '../webapp/src/features/visualAtlas/imageSources.js';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
const url = 'http://127.0.0.1:5175/Virtual_Photography_Studio/';
const index = JSON.parse(readFileSync(new URL('../webapp/public/'+indexPath,import.meta.url)));
const previews = new Set(Object.values(index).map(row=>url+bundle+row.preview));
const errors = [];
try {
  for (const [width,fault] of [[1440,''],[390,''],[1440,'preview'],[390,'index']]) {
    const page = await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'});
    page.setDefaultTimeout(15000);
    const requests = new Set();
    const click = name => page.getByRole('button',{name,exact:true}).first().click();
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/*',route=>{
      const req = route.request(), path = req.url();
      if (req.method()!=='GET' || !path.startsWith(new URL(url).origin+'/')) {
        errors.push(req.method()+' '+path);
        return route.abort();
      }
      if (fault==='index' && path===url+indexPath) return route.fulfill({body:'invalid',contentType:'application/json'});
      if (previews.has(path)) {
        requests.add(path);
        if (fault==='preview') return route.fulfill({body:'invalid',contentType:'image/avif'});
      }
      return route.continue();
    });
    await page.goto(url);
    await page.locator('.page1-sidebar').waitFor();
    const prompt = page.locator('.output-sheet textarea');
    const before = await prompt.inputValue();
    assert.equal(requests.size,0);
    await click('編輯設定 ↗');
    await click('D 場景環境');
    const tiles = page.locator('.v5-tiles button');
    await tiles.first().scrollIntoViewIfNeeded();
    if (fault==='index') {
      const tile = tiles.first();
      await tile.locator('.va-photo span').waitFor({state:'attached'});
      assert.ok((await tile.innerText()).trim());
      assert.ok(await tile.isEnabled());
      assert.equal(await tile.locator('img').count(),0);
      assert.equal(requests.size,0);
    } else {
      if (fault==='preview') {
        await page.waitForTimeout(1000);
        assert.ok(await tiles.first().locator('img').evaluate(el=>el.naturalWidth>0 && el.src.endsWith('.webp')));
      } else {
        await tiles.first().locator('img[src$=".avif"]').waitFor();
      }
      assert.ok(requests.size>0 && requests.size<await tiles.count());
    }
    console.log({width,fault,previews:requests.size,tiles:await tiles.count()});
    await page.keyboard.press('Escape');
    assert.equal(await prompt.inputValue(),before);
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
