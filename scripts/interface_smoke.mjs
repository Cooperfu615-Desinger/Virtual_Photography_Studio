// Fast interface check for CI and local use (from webapp/: npm run check:interface).
// Starts its own Vite server on a free port with a throwaway browser profile.
// No sign-in, no writes and no request outside this computer is allowed.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const webapp = fileURLToPath(new URL('../webapp/', import.meta.url));
const require = createRequire(webapp + 'package.json');
const { chromium } = require('playwright-core');
const { createServer } = await import(pathToFileURL(require.resolve('vite')));

const server = await createServer({ root: webapp, configFile: webapp + 'vite.config.js', logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, hmr: false } });
await server.listen();
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' });
const errors = [];
const outside = new Set();

async function open(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => errors.push(width + ' ' + error.message));
  page.on('console', message => { if (message.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED/.test(message.text())) errors.push(width + ' ' + message.text().slice(0, 300)); });
  await page.route('**/*', route => {
    const request = route.request();
    if (request.method() === 'GET' && request.url().startsWith(origin + '/')) return route.continue();
    outside.add(request.method() + ' ' + new URL(request.url()).host);
    return route.abort();
  });
  await page.goto(origin + '/Virtual_Photography_Studio/');
  await page.locator('.page1-sidebar').waitFor({ timeout: 60000 });
  return page;
}

async function inspect(page, label) {
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  const found = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    broken: [...document.images].filter(image => image.complete && !image.naturalWidth && image.getClientRects().length).map(image => image.src),
  }));
  assert.ok(found.overflow <= 1 && !found.broken.length, label + ' ' + JSON.stringify(found));
}

// The main screen: pinning, going back to a group, and undoing a big step.
async function mainScreen(page, width) {
  const text = () => page.locator('.output-sheet textarea').inputValue();
  const group = () => page.locator('.draw-history p b').innerText();
  const generate = page.getByRole('button', { name: /^隨機生成/ }).locator('visible=true');
  const cells = page.locator('.draw-cells button');
  const tile = page.locator('.draw-tile:has(.draw-pin[aria-pressed=false])').first();
  const row = await tile.getAttribute('data-row');
  const kept = page.locator(`.draw-tile[data-row="${row}"]`);
  const name = await kept.locator('b').innerText();
  const before = await text(), first = await group(), count = await cells.count();
  await kept.locator('.draw-pin').click();
  assert.equal(await kept.locator('.draw-pin').getAttribute('aria-pressed'), 'true', width + ' pinned');
  assert.equal(await text(), before, width + ' pinning keeps the result');
  await generate.click();
  assert.equal(await cells.count(), count + 1, width + ' one more group');
  assert.equal(await kept.locator('b').innerText(), name, width + ' the pinned choice stays');
  await inspect(page, width + ' main screen');
  await page.getByRole('button', { name: '上一組' }).locator('visible=true').click();
  assert.equal(await group(), first, width + ' back to the group');
  assert.equal(await text(), before, width + ' the group is unchanged');
  await page.locator('.page1-sidebar summary', { hasText: '更多操作' }).click();
  await page.getByRole('button', { name: /^全部放開/ }).click();
  assert.notEqual(await group(), first, width + ' releasing everything draws again');
  await page.locator('.toast').getByRole('button', { name: '復原' }).click();
  assert.equal(await text(), before, width + ' undo');
}

// Scene builder: pick, pin, draw, undo, read each prompt, and hand the scene to the workbench once.
async function sceneScreen(page, width) {
  const phone = width < 960;
  const shell = page.locator('.scene-shell');
  await shell.waitFor();
  const view = async name => { if (phone) await shell.locator('.scene-views').getByRole('button', { name, exact: true }).click(); };
  const prompt = () => shell.locator('.scene-output > .scene-text').textContent();
  const label = text => shell.locator('.scene-item').filter({ has: page.locator('small', { hasText: text }) });
  assert.ok(await shell.getByRole('button', { name: '帶回工作台', includeHidden: true }).isDisabled(), width + ' nothing to hand over yet');
  const tiles = shell.locator('.scene-tile');
  assert.equal(await tiles.count(), 81, width + ' every place in one gallery');
  await tiles.nth(1).click();
  const place = await label('地點').locator('b').innerText();
  await tiles.nth(1).click();
  assert.equal(await label('地點').count(), 1, width + ' choosing again keeps the place');
  await shell.getByRole('button', { name: '固定地點' }).click();
  assert.ok(await shell.getByRole('button', { name: '換地點' }).isDisabled(), width + ' a pinned place cannot be drawn');
  const before = await prompt();
  await shell.getByRole('button', { name: '換拍法' }).click();
  assert.equal(await label('地點').locator('b').innerText(), place, width + ' the place stays');
  assert.notEqual(await prompt(), before, width + ' a new way of shooting');
  await inspect(page, width + ' scene set');
  await shell.getByRole('button', { name: '復原', exact: true }).click();
  assert.equal(await prompt(), before, width + ' scene undo');
  const openGroup = async name => { if (!phone) await shell.locator('.scene-add').getByRole('button', { name, exact: true }).click(); };
  if (!phone) assert.ok(!await shell.locator('.scene-add').getByRole('button', { name: '＋ 天氣' }).isVisible(), width + ' groups start folded');
  await openGroup('＋ 環境');
  await shell.locator('.scene-add').getByRole('button', { name: '＋ 天氣' }).click();
  await tiles.filter({ hasText: '下雪' }).click();
  assert.match(await prompt(), /falling snow/i, width + ' weather reaches the prompt');
  await shell.locator('.scene-add').getByRole('button', { name: '＋ 季節' }).click();
  await tiles.filter({ hasText: '盛夏' }).click();
  assert.equal(await shell.locator('.scene-warning').count(), 1, width + ' one contradiction');
  await shell.locator('.scene-warning button').click();
  assert.equal(await shell.locator('.scene-warning').count(), 0, width + ' contradiction removed');
  await view('Prompt');
  const texts = [];
  for (const tab of await shell.locator('.scene-output > .scene-seg button').all()) { await tab.click(); texts.push(await prompt()); }
  assert.equal(new Set(texts).size, 3, width + ' three prompts');
  assert.match(await shell.locator('.dll-pic-brief > .dll-pic-model-note').textContent(), /World Prompt/, width + ' generation follows the prompt on screen');
  await inspect(page, width + ' scene prompt');
  await view('生成');
  const generate = shell.locator('.dll-pic-brief').getByRole('button', { name: /^生成圖像$/ });
  if (!phone) {
    assert.ok(!await generate.isVisible(), width + ' generation starts folded');
    await shell.locator('.dll-brief-toggle').click();
  }
  assert.ok(await generate.isVisible(), width + ' generation can be opened');
  await inspect(page, width + ' scene generate');
  await view('Prompt');
  await shell.getByRole('button', { name: '帶回工作台' }).click();
  const dialog = page.locator('dialog.scene-handoff');
  assert.ok((await dialog.innerText()).includes(place), width + ' hand-over names the place');
  await inspect(page, width + ' scene hand-over');
  await dialog.getByRole('button', { name: '套用' }).click();
  await dialog.waitFor({ state: 'detached' });
  await page.locator('.page-mode-button', { hasText: 'Prompt 工作台' }).click();
  await page.locator('.output-sheet textarea').waitFor();
  assert.match(await page.locator('.output-sheet textarea').inputValue(), /Taipei 101/, width + ' the workbench uses the scene');
  await page.locator('.page-mode-button', { hasText: '場景建模' }).click();
  await shell.waitFor();
  assert.equal(await label('地點').locator('b').innerText(), place, width + ' the scene is still here');
  assert.ok(await shell.getByRole('button', { name: '復原', exact: true, includeHidden: true }).isEnabled(), width + ' undo survives a visit elsewhere');
}

// Candid capture: keeps the workbench person, says what a choice also changes, draws around pins, takes it back, and prepares three moments.
async function captureScreen(page, width) {
  const phone = width < 960, shell = page.locator('.capture-shell');
  const workbench = await page.locator('.output-sheet textarea').inputValue();
  await page.getByRole('button', { name: '觀察式抓拍', exact: true }).click();
  await shell.waitFor();
  const view = async name => { if (phone) await shell.locator('.scene-views').getByRole('button', { name, exact: true }).click(); };
  const text = () => shell.locator('.output-sheet textarea').inputValue();
  const name = label => shell.locator('.scene-item').filter({ has: page.locator('small', { hasText: new RegExp('^' + label + '$') }) }).locator('b').textContent();
  const go = async label => shell.locator('.scene-item').filter({ has: page.locator('small', { hasText: new RegExp('^' + label + '$') }) }).locator('.scene-go').click();
  const roll = label => shell.getByRole('button', { name: label, exact: true }).locator('visible=true').click();
  const undo = () => shell.locator('.scene-rail').getByRole('button', { name: '復原', exact: true }).click();
  const tiles = shell.locator('.scene-tile');
  assert.equal(await name('人物'), '工作台的人物', width + ' the person on the workbench comes along');
  assert.ok((await text()).length > 500, width + ' a prompt right away');
  await go('場景');
  assert.equal(await tiles.count(), 20, width + ' every capture place');
  await inspect(page, width + ' capture places');
  const before = await text(), scene = await name('場景'), other = shell.locator('.scene-tile[aria-pressed=false]:enabled:has(.capture-cost)').first();
  await other.click();
  assert.notEqual(await name('場景'), scene, width + ' another place');
  assert.match(await shell.locator('.capture-did').innerText(), /換/, width + ' says what else changed');
  await shell.locator('.capture-did button').click();
  assert.equal(await text(), before, width + ' one undo brings it all back');
  await shell.getByRole('button', { name: '固定場景' }).click();
  for (const label of ['全部重抽', '換動作', '換拍法']) await roll(label);
  assert.equal(await name('場景'), scene, width + ' a pinned place stays through draws');
  assert.ok(await shell.getByRole('button', { name: '換場景' }).locator('visible=true').isDisabled(), width + ' a pinned place cannot be drawn');
  await shell.getByRole('button', { name: '放開場景' }).click();
  await go('拍法');
  assert.equal(await tiles.count(), 6, width + ' six ways of shooting');
  await inspect(page, width + ' capture shots');
  await shell.getByRole('button', { name: /^細調/ }).click();
  await go('鏡頭');
  await inspect(page, width + ' capture detail');
  await shell.getByRole('button', { name: '收起細調' }).click();
  await go('人潮');
  const crowd = shell.locator('.scene-tile[aria-pressed=false]:enabled').first(), words = await crowd.locator('small[lang=en]').textContent();
  await crowd.click();
  assert.ok((await text()).toLowerCase().includes(words.toLowerCase()), width + ' crowd reaches the prompt');
  await undo();
  await shell.getByRole('group', { name: '景別' }).getByRole('button', { name: '胸上' }).click();
  const chest = await text();
  await shell.getByRole('group', { name: '景別' }).getByRole('button', { name: '腰上' }).click();
  assert.notEqual(await text(), chest, width + ' framing reaches the prompt');
  await go('人物');
  await tiles.nth(1).click();
  await inspect(page, width + ' capture people');
  await view('Prompt');
  const tabs = await shell.locator('.output-switch button').all();
  assert.equal(tabs.length, 7, width + ' every output');
  for (const tab of tabs) { await tab.click(); assert.ok((await text()).trim(), width + ' no empty output'); }
  await tabs[0].click();
  const alone = await text(), moments = shell.locator('.capture-burst [aria-pressed]');
  await shell.getByRole('button', { name: '連拍 3 個瞬間' }).click();
  assert.equal(new Set(await moments.allInnerTexts()).size, 3, width + ' three different moments');
  const each = [];
  for (const moment of await moments.all()) { await moment.click(); each.push(await text()); }
  assert.equal(new Set(each).size, 3, width + ' three different prompts');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async value => { window.copied = value; } } }));
  await shell.getByRole('button', { name: '三張一起複製' }).click();
  await page.waitForFunction(() => window.copied);
  assert.equal(await page.evaluate(() => window.copied), each.join('\n\n---\n\n'), width + ' copies exactly what each moment shows');
  const fit = await shell.evaluate(node => {
    const width = selector => node.querySelector(selector).clientWidth, cell = node.querySelector('.draw-cells button');
    return { text: width('.output-sheet textarea') / width('.output-sheet'), picture: cell.querySelector('.va-photo').offsetWidth / cell.clientWidth };
  });
  assert.ok(fit.text > .85 && fit.picture > .9, width + ' readable text and whole history pictures ' + JSON.stringify(fit));
  await inspect(page, width + ' capture prompt');
  await view('生成');
  await shell.locator('.dll-pic-brief select[aria-label="Prompt 來源"], .dll-pic-brief').first().waitFor();
  await inspect(page, width + ' capture generate');
  await view('Prompt');
  await shell.getByRole('button', { name: '改回一張' }).click();
  assert.equal(await moments.count(), 0, width + ' back to one');
  assert.ok(alone.length > 500);
  // A second visit keeps the scene; leaving restores the ordinary setup.
  await view('設定');
  const kept = [await name('場景'), await name('動作')].join();
  await page.locator('.page-mode-button', { hasText: 'Saved Cards' }).click();
  await page.locator('.page-mode-button', { hasText: 'Prompt 工作台' }).click();
  await shell.waitFor();
  assert.equal([await name('場景'), await name('動作')].join(), kept, width + ' kept after a visit elsewhere');
  await page.getByRole('button', { name: '單人', exact: true }).click();
  await page.locator('.page1-sidebar').waitFor();
  assert.ok(workbench.length && (await page.locator('.output-sheet textarea').inputValue()).length > 500, width + ' the ordinary workbench is back');
}

// Two people: a complete start, choices that reach the prompt, pins that hold, three takes, and the way back.
async function duoScreen(page, width) {
  const phone = width < 960, shell = page.locator('.duo-shell');
  await page.getByRole('button', { name: '雙人', exact: true }).click();
  await shell.waitFor();
  const text = () => shell.locator('.output-sheet textarea').inputValue();
  const item = label => shell.locator('.scene-item').filter({ has: page.locator('small', { hasText: new RegExp('^' + label + '$') }) });
  const name = label => item(label).locator('b').textContent();
  const roll = label => shell.getByRole('button', { name: label, exact: true }).locator('visible=true').click();
  const other = shell.locator('.scene-tile[aria-pressed=false]:enabled');
  assert.equal(await shell.locator('.duo-preview .duo-tag').count(), 2, width + ' two figures');
  assert.equal(await shell.locator('.scene-tile').count(), 136, width + ' every action');
  await inspect(page, width + ' duo actions');
  const before = await text();
  await other.nth(3).click();
  assert.notEqual(await text(), before, width + ' an action reaches the prompt');
  await shell.locator('.scene-rail').getByRole('button', { name: '復原', exact: true }).click();
  assert.equal(await text(), before, width + ' one undo brings it back');
  for (const label of ['神情與視線', '場景', '光線']) {
    await item(label).locator('.scene-go').click();
    await other.first().click();
    await inspect(page, width + ' duo ' + label);
  }
  await shell.locator('.duo-role[data-role=B] .scene-go').nth(1).click();
  await shell.getByRole('group', { name: '衣服' }).getByRole('button', { name: '連身', exact: true }).click();
  const plain = await text();
  await other.nth(2).click();
  assert.notEqual(await text(), plain, width + ' clothes reach the prompt');
  await inspect(page, width + ' duo clothes');
  await shell.getByRole('button', { name: '固定場景' }).click();
  const scene = await name('場景');
  for (const label of ['換動作', '換兩個人', '換拍法', '全部重抽']) await roll(label);
  assert.equal(await name('場景'), scene, width + ' a pinned place stays through draws');
  assert.equal(await shell.locator('.capture-error').count(), 0, width + ' draws fit together');
  await shell.getByRole('button', { name: '連拍 3 張' }).click();
  const each = [];
  for (const take of await shell.locator('.duo-takes button').all()) { await take.click(); each.push(await text()); }
  assert.equal(new Set(each).size, 3, width + ' three different prompts');
  if (phone) await shell.getByRole('button', { name: 'Prompt 與生成' }).click();
  assert.equal(await shell.locator('.output-switch button').count(), 5, width + ' every output');
  await inspect(page, width + ' duo prompt');
  await page.getByRole('button', { name: '單人', exact: true }).click();
  await page.locator('.page1-sidebar').waitFor();
}

// Three moments become three separate one-picture tasks; the simulated service costs nothing.
async function burstGeneration(mode, start) {
  const page = await open(1440, 900);
  await page.goto(origin + '/Virtual_Photography_Studio/?dllAcceptance=1');
  await page.getByRole('button', { name: mode, exact: true }).click();
  const shell = page.locator('.capture-shell');
  await shell.getByRole('button', { name: start }).click();
  const button = shell.locator('.dll-pic-brief').getByRole('button', { name: /^生成/ });
  assert.equal(await shell.getByLabel('張數').inputValue(), '3');
  await button.click();
  await shell.getByText('3 張都完成了').waitFor({ timeout: 30000 });
  // The finished message can appear before the stored pictures have been read back.
  await shell.locator('.scene-result img').nth(2).waitFor({ timeout: 30000 });
  assert.equal(await shell.locator('.scene-result img').count(), 3, 'three pictures together');
  await inspect(page, 'three pictures');
  await page.close();
}

// Blue buttons in the picture and key dialogs keep white text, whichever screen opened first.
async function dialogButtons(width, height) {
  const page = await open(width, height);
  const picture = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='768' height='1376'><rect width='768' height='1376' fill='teal'/></svg>";
  await page.evaluate(() => localStorage.setItem('vps.pageMode', 'page3'));
  await page.goto(origin + '/Virtual_Photography_Studio/?dllPicDemoImage=' + encodeURIComponent(picture));
  const shell = page.locator('.scene-shell');
  await shell.waitFor();
  const white = async (button, name) => {
    const [text, fill, blue] = await button.evaluate(element => {
      const style = getComputedStyle(element), probe = document.body.appendChild(document.createElement('i'));
      probe.style.color = 'var(--action-fill)';
      const blue = getComputedStyle(probe).color;
      probe.remove();
      return [style.color, style.backgroundColor, blue];
    });
    assert.deepEqual([text, fill], ['rgb(255, 255, 255)', blue], width + ' ' + name + ' is readable');
  };
  if (width < 960) await shell.locator('.scene-views').getByRole('button', { name: '生成', exact: true }).click();
  if (width >= 960) await shell.locator('.dll-brief-toggle').click();
  await shell.locator('.dll-brief-more summary').click();
  await shell.getByRole('button', { name: 'API Keys', exact: true }).click();
  const keys = page.locator('.dll-pic-api-modal');
  await white(keys.getByRole('button', { name: '更新並儲存' }), 'save key');
  await keys.getByRole('button', { name: '關閉' }).click();
  await shell.getByRole('button', { name: '生成結果' }).click();
  await shell.locator('.scene-result .dll-pic-image-select').click();
  const large = page.locator('.dll-pic-lightbox');
  for (const name of ['製作影片', '下載']) await white(large.getByRole('button', { name }), name);
  await page.close();
}

async function check(width, height) {
  const page = await open(width, height);
  const dialog = page.locator('dialog.v5-modal');
  await page.getByRole('button', { name: /^編輯設定/ }).click();
  await dialog.waitFor();
  const sections = dialog.locator('.v5-tabs button');
  assert.equal(await sections.count(), 6, 'six editor sections');
  for (const section of await sections.all()) {
    await section.click();
    const label = width + ' ' + await section.innerText();
    assert.equal(await section.getAttribute('aria-pressed'), 'true', label);
    // Every section lists what is in use, and says what it is about.
    assert.equal(await dialog.locator('.acc-worn').count(), 1, label + ' list');
    assert.ok(await dialog.locator('.acc-row').count(), label + ' has rows');
    assert.ok((await dialog.locator('.acc').innerText()).trim(), label + ' has content');
    await inspect(page, label);
  }
  // One real selection must reach the generated prompt and survive undo/redo.
  await sections.nth(2).click();
  const gallery = async () => { if (!await dialog.locator('.acc-gallery').isVisible()) await dialog.locator('.acc-add').click(); };
  await gallery();
  await dialog.locator('.acc-filters button').getByText('上身', { exact: true }).click();
  const tile = dialog.locator('.acc-tile:enabled').nth(1);
  const name = (await tile.innerText()).trim();
  const row = dialog.locator('.acc-row').filter({ hasText: name });
  await tile.click();
  await row.waitFor();
  await inspect(page, width + ' selection');
  await dialog.getByRole('button', { name: '復原', exact: true }).click();
  await row.waitFor({ state: 'detached' });
  await dialog.getByRole('button', { name: '重做', exact: true }).click();
  await row.waitFor();
  await dialog.getByRole('button', { name: '完成', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  assert.ok((await page.locator('.output-sheet textarea').inputValue()).trim(), width + ' prompt text');
  await mainScreen(page, width);
  const workspaces = page.locator('.page-mode-button');
  assert.equal(await workspaces.count(), 6, 'six workspaces');
  for (const link of await workspaces.all()) {
    const label = width + ' ' + (await link.innerText()).trim();
    await link.click();
    await page.waitForTimeout(400);
    await inspect(page, label);
    if (label.includes('場景建模')) await sceneScreen(page, width);
  }
  await page.close();
  console.log(`${width}x${height} interface OK`);
}

try {
  await Promise.all([check(1440, 900), check(390, 844)]);
  await Promise.all([dialogButtons(1440, 900), dialogButtons(390, 844)]);
  await Promise.all([[1440, 900], [390, 844]].flatMap(([width, height]) => [captureScreen, duoScreen].map(async screen => {
    const page = await open(width, height);
    await screen(page, width);
    await page.close();
  })));
  await Promise.all([burstGeneration('觀察式抓拍', '連拍 3 個瞬間'), burstGeneration('雙人', '連拍 3 張')]);
  assert.deepEqual(errors, []);
  if (outside.size) console.log('Blocked outside requests: ' + [...outside].join(', '));
} finally {
  if (errors.length) console.error(errors.slice(0, 5).join('\n'));
  await browser.close();
  await server.close();
}
