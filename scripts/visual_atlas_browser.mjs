// Isolated local browser validation. Provider requests and real collections are blocked.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'http://127.0.0.1:5175';
const atlas = JSON.parse(await readFile(new URL('../webapp/public/visual-atlas/v2.0.0/index.json',import.meta.url),'utf8'));
const browser = await chromium.launch();
const evidence = process.env.STUDIO_EVIDENCE;
if (evidence) await mkdir(evidence, { recursive: true });
try {
  for (const width of [1440,390,320]) {
    const page = await browser.newPage({ viewport:{width,height:900}, serviceWorkers:'block' });
    const errors = [], images = [], hairDetails = [];
    page.setDefaultTimeout(6500);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
    await page.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname.includes('/hair-v1/hd/')) hairDetails.push(url.pathname);
      if (url.pathname.endsWith('.avif')) images.push(url.pathname);
      return url.origin===origin && request.method()==='GET' ? route.continue() : route.abort();
    });
    await page.goto(origin+'/Virtual_Photography_Studio/');
    const button = (node,name) => node.getByRole('button',{name,exact:true});
    const open = name => button(page.locator('.workbench-shortcuts'),name).click();
    const modal = page.locator('.va-dialog[open]');
    const tap = name => button(modal,name).first().click();
    const search = text => modal.getByRole('searchbox').fill(text);
    const escape = () => page.keyboard.press('Escape');
    const locks = () => page.evaluate(() => localStorage.getItem('vps.locks'));
    const snap = async name => {
      await page.waitForTimeout(200);
      if (evidence) await page.screenshot({path:join(evidence,width+'-'+name+'.png')});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth+1));
      assert.ok(await modal.evaluate(d => d.scrollWidth<=d.clientWidth+1));
    };
    await page.locator('.workbench-shortcuts img').first().waitFor();
    const start = await locks();
    await open('上身');
    await snap('tops');
    await tap('襯衫');
    await search('missing-name');
    await modal.getByText('沒有符合的項目').waitFor();
    await tap('清除');
    await search('shirt');
    assert.ok(await modal.locator('article').count());
    assert.equal(images.length,0);
    await tap('清除');
    await tap('放大');
    await tap('放大細節');
    await snap('detail');
    await page.keyboard.press('ArrowRight');
    await tap('上一張');
    await escape();
    await tap('取消');
    assert.equal(await locks(),start);
    assert.ok(images.length>=2);
    // Verify a non-pilot preview and recovery when its AVIF cannot decode.
    for (const corrupt of [true,false]) {
      // ArrowRight may already have cached the long shirt, so corrupt a different item.
      const name = corrupt ? '短袖上衣' : '長版襯衫';
      const row = atlas[corrupt ? 'wardrobe:上身-tops:短袖上衣:4' : 'wardrobe:上身-tops:長版襯衫:2'];
      const path = '**/' + row.preview;
      if (corrupt) await page.route(path,route => route.fulfill({contentType:'image/avif',body:'bad'}));
      await open('上身');
      await search(name);
      await tap('放大');
      await page.waitForFunction(file => {
        const img = document.querySelector('.va-zoom img');
        return img?.naturalWidth > 0 && img.src.endsWith(file);
      },corrupt ? row.thumb : row.preview);
      await snap(corrupt ? 'fallback' : 'preview');
      await escape();
      await tap('取消');
      if (corrupt) await page.unroute(path);
      assert.equal(await locks(),start);
    }
    await open('髮型');
    assert.equal(await modal.locator('article img[src*="/hair-v1/thumb/"]').count(),31);
    await snap('color-hair');
    await search('蓬鬆高馬尾');
    assert.equal(hairDetails.length,0);
    await tap('放大');
    const waitHair = (path,size) => page.waitForFunction(([part,n]) => {
      const img = document.querySelector('.va-zoom img');
      return img?.src.includes(part) && img.naturalWidth === n && img.naturalHeight === n;
    },[path,size]);
    await waitHair('/hair-v1/hd/C02.webp',1024);
    await snap('pony');
    await tap('放大細節');
    await waitHair('/hair-v1/hd/C02.webp',1024);
    await escape();
    await tap('取消');
    assert.equal(await locks(),start);
    const badHair = route => route.fulfill({contentType:'image/webp',body:'bad'});
    await page.route('**/hair-v1/hd/H01.webp',badHair);
    await open('髮型');
    await search('低馬尾');
    await tap('放大');
    await waitHair('/hair-v1/thumb/H01.webp',256);
    await escape();
    await tap('取消');
    await page.unroute('**/hair-v1/hd/H01.webp',badHair);
    await open('世界地點');
    await search('紅樓');
    await tap('比較');
    await snap('world');
    await tap('高視角');
    await escape();
    await escape();
    assert.equal(await modal.getByRole('searchbox').inputValue(),'紅樓');
    assert.equal(await modal.getByText('套用').count(),0);
    await escape();
    assert.equal(await locks(),start);
    await open('表情');
    await search('柔和微笑');
    await tap('比較');
    await snap('smile');
    await tap('明顯');
    await tap('套用');
    assert.equal(JSON.parse(await locks()).performance.single.expression.strength,'pronounced');
    for (const [label,name] of [['眼神','清澈'],['髮型','乾淨短鮑伯'],['上身','襯衫']]) {
      await open(label);
      await snap(label);
      await button(modal.locator("article").filter({hasText:name}).first(),name).click();
    }
    const result = JSON.parse(await locks());
    assert.equal(result.performance.single.gaze.moodId,'gaze-mood-001');
    assert.equal(result.hairstyleId,'character:髮型-hairstyle:乾淨短鮑伯:2');
    assert.equal(result.topId,'wardrobe:上身-tops:襯衫:1');
    await page.locator('.page1-section-card').nth(2).click();
    await page.getByText('上下身單件',{exact:true}).first().click();
    const field = page.locator('.va-field').first();
    await field.scrollIntoViewIfNeeded();
    if (evidence) await page.screenshot({path:join(evidence,width+'-field.png')});
    await button(field,'開啟上身圖鑑').click();
    await modal.getByRole('searchbox').waitFor();
    await escape();
    await button(field,'全無').click();
    assert.ok(await button(field,'全無').isDisabled());
    await page.locator('.page1-section-card').first().click();
    await page.locator('.page1-editor select').first().selectOption('2');
    await page.locator('.page1-editor[data-subject-count="2"]').waitFor();
    await open('人物 2');
    await open('髮型');
    await tap('乾淨短鮑伯');
    assert.equal(JSON.parse(await locks()).hairstyleBId,result.hairstyleId);
    await page.route('**/visual-atlas/**/*.webp',route => route.fulfill({contentType:'image/webp',body:'bad'}));
    await page.reload();
    await open('眼神');
    await search('清澈');
    await modal.locator('img[src*="head-gaze"]').waitFor();
    await escape();
    await open('上身');
    await modal.locator('article .va-photo span').first().waitFor();
    await escape();
    assert.deepEqual(errors,[]);
    console.log(width,'passed');
    await page.close();
  }
} finally {
  await browser.close();
}
