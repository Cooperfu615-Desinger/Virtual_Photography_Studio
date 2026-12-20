// Disposable browser contexts. Block writes and external requests, including image providers.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const output = process.env.STUDIO_EVIDENCE;
if (output) await mkdir(output, { recursive: true });
const b = await chromium.launch();
try {
  for (const width of [1440, 390]) {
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
    const editor = p.locator('.page1-editor');
    const tab = i => p.locator('.page1-section-card').nth(i).click();
    const garments = async () => {
      await tab(2);
      await editor.getByText('上下身單件',{exact:true}).first().click();
    };
    const card = (id,role='') => editor.locator((role ? '[data-role="'+role+'"] ' : '')+'.wardrobe-editor-card--'+id);
    const select = key => editor.locator('#va-'+key+'Id');
    const snap = async (name,node) => {
      await node.evaluate(el => el.scrollIntoView({block:'center'}));
      await p.waitForTimeout(200);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (output) await p.screenshot({path:join(output,name+width+'.png')});
    };
    const locks = () => p.evaluate(() => localStorage.getItem('vps.locks'));
    const top = card('top'), bottom = card('bottom'), palette = card('palette');
    await garments();
    const scope = (name,node=bottom) => node.locator('.va-bottom-tabs').getByRole('button',{name,exact:true}).click();
    await select('top').selectOption({label:'全無'});
    await scope('不限');
    await select('bottomChoice').selectOption({label:'全無'});
    assert.equal(await editor.locator('.garment-disclosure').count(),1);
    assert.equal(await editor.locator('.wardrobe-editor-card select').count(),2);
    await snap('empty',top);
    await select('top').selectOption('');
    await select('bottomChoice').selectOption('');
    const dialog = p.locator('.va-dialog[open]');
    const open = () => bottom.getByRole('button',{name:'圖鑑',exact:true}).click();
    await open();
    await dialog.locator('article').first().waitFor();
    assert.equal(await dialog.locator('article').count(),64);
    await dialog.getByRole('button',{name:'裙裝',exact:true}).click();
    assert.equal(await dialog.locator('article').count(),31);
    await dialog.locator('.va-card').filter({hasText:'開衩長裙'}).first().click();
    assert.match(await select('skirt').inputValue(),/開衩長裙/);
    const rise = bottom.locator('select[aria-label="下身腰線"]');
    await rise.selectOption('ultra-low-rise');
    assert(await bottom.getByText('下身內搭',{exact:true}).first().isVisible());
    await rise.selectOption('high-rise');
    assert.equal(await bottom.locator('.manual-underlayer-pair').count(),0);
    const old = await locks();
    await open();
    await p.keyboard.press('Escape');
    assert.equal(await locks(),old);
    await scope('褲裝');
    assert.equal(await select('pants').inputValue(),'');
    assert.match(JSON.parse(await locks()).skirtId,/全無/);
    await select('pants').selectOption({index:2});
    assert.equal(await rise.inputValue(),'high-rise');
    await snap('pants',bottom);
    await bottom.getByRole('button',{name:'全無',exact:true}).first().click();
    assert.match(await select('pants').inputValue(),/全無/);
    await scope('裙裝');
    const before = await locks();
    await top.locator('summary').focus();
    await p.keyboard.press('Enter');
    assert.equal(await locks(),before);
    await top.locator('select[aria-label="上身版型"]').selectOption('fitted');
    await top.locator('summary').click();
    assert.match(await top.locator('summary').innerText(),/合身/);
    await bottom.locator('summary').click();
    await bottom.locator('select[aria-label="下身腰線"]').selectOption('high-rise');
    await bottom.locator('summary').click();
    assert.match(await bottom.locator('summary').innerText(),/高腰/);
    await snap('random',bottom);
    await select('top').selectOption({label:'襯衫'});
    await select('skirt').selectOption({label:'開衩長裙'});
    for (const node of [top,bottom]) {
      assert.equal(await node.locator('summary').count(),0);
      assert(await node.getByText(/^(上身|下身)配色$/).first().isVisible());
    }
    await palette.locator('summary').click();
    await palette.locator('.wardrobe-palette-preview').first().click();
    await palette.locator('summary').click();
    assert.match(await palette.locator('summary').innerText(),/櫻花粉/);
    assert.equal(await editor.getByText(/^(上身|下身)配色$/).count(),0);
    await snap('paired',palette);
    const saved = JSON.parse(await locks());
    const restore = async changes => {
      await p.evaluate(data => localStorage.setItem('vps.locks',JSON.stringify(data)),{...saved,...changes});
      await p.reload();
      await garments();
    };
    await restore({});
    assert.match(await select('skirt').inputValue(),/開衩長裙/);
    assert.equal(await bottom.locator('[aria-pressed=true]').first().textContent(),'裙裝');
    assert.match(await palette.locator('summary').innerText(),/櫻花粉/);
    await restore({topBottomPaletteId:'random'});
    assert.match(await palette.locator('summary').innerText(),/隨機/);
    assert.equal(await editor.getByText(/^(上身|下身)配色$/).count(),0);
    await palette.locator('summary').click();
    await palette.getByRole('button',{name:'解除配色'}).click();
    assert(await top.getByText('上身配色',{exact:true}).isVisible());
    await tab(0);
    await editor.locator('select').first().selectOption('2');
    await garments();
    for (const role of ['A','B']) await select('top'+role).selectOption('');
    await scope('裙裝',card('bottom','A'));
    await scope('褲裝',card('bottom','B'));
    await select('pantsB').selectOption({index:2});
    assert.equal(await select('skirtA').inputValue(),'');
    await card('top','A').locator('summary').click();
    assert.equal(await card('top','B').locator('details[open]').count(),0);
    await select('topB').selectOption({label:'襯衫'});
    assert(await card('top','B').getByText(/上身配色$/).first().isVisible());
    await card('palette','B').locator('summary').click();
    await card('palette','B').locator('.wardrobe-palette-preview').first().click();
    assert.equal(await card('top','B').getByText(/上身配色$/).count(),0);
    assert(await card('top','A').getByText(/上身配色$/).first().isVisible());
    await snap('duo',card('top','B'));
    for (const [gestureId,node] of [['gesture-legacy-lift-top-underbust',top],['gesture-legacy-lift-waistband',bottom]]) {
      await restore({gestureId,subjectCount:'1',specifiedActionId:'specified-standing-one-leg-weight',underbustTopId:'tee',topBottomPaletteId:'none'});
      assert.match(await node.innerText(),/此手勢使用 B 區/);
      assert.equal(await node.locator('summary').count(),0);
    }
    assert.deepEqual(errors,[]);
    console.log(width,'passed');
    await p.close();
  }
} finally {
  await b.close();
}
