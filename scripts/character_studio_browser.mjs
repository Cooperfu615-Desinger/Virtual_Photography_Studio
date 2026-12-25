// Character page: gallery, per-character memory, the closet, outputs and both handoffs, in a throwaway browser profile.
// Nothing leaves the machine. Usage: CHROMIUM_PATH=… node scripts/character_studio_browser.mjs [screenshot folder]
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || new URL('../webapp/node_modules/playwright-core/index.mjs', import.meta.url).href);
const url = 'http://127.0.0.1:5175/Virtual_Photography_Studio/', folder = process.argv[2];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errors = [];
let checks = 0;
const ok = (value, what) => { checks++; assert.ok(value, what); };

async function open(width, height = 900, theme = 'light') {
  const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
  page.setDefaultTimeout(9000);
  page.on('pageerror', error => errors.push(width + ' ' + error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(width + ' ' + message.text().slice(0, 300)); });
  await page.route('**/*', route => {
    const request = route.request();
    if (request.method() === 'GET' && request.url().startsWith(new URL(url).origin + '/')) return route.continue();
    errors.push('request ' + request.method() + ' ' + new URL(request.url()).pathname);
    return route.abort();
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.copied = text; } } });
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('vps.pageMode', 'page2'); }
  });
  await page.goto(url);
  if (!await page.locator('.character-shell').count()) await page.getByRole('button', { name: '角色建模', exact: true }).first().click();
  await page.locator('.character-shell').waitFor();
  if (theme === 'dark') {
    await page.locator('.settings-trigger').click();
    await page.locator('.settings-appearance-option').nth(1).click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  }
  return page;
}

async function walk(width, theme = 'light') {
  const page = await open(width, width < 960 ? 844 : 900, theme);
  const shell = page.locator('.character-shell'), text = async () => (await shell.locator('.scene-text').textContent()) || '';
  const settle = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => setTimeout(done, 80))));
  const view = async name => { if (width < 960) await shell.locator('.scene-views button', { hasText: name }).click(); };
  const go = async sub => { await view('設定'); await shell.locator('.scene-rail .scene-go', { has: page.locator('small', { hasText: new RegExp('^' + sub) }) }).first().click(); await settle(); };
  const fits = async tag => {
    await settle();
    const report = await page.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth,
      broken: [...document.images].filter(image => image.complete && !image.naturalWidth && image.getClientRects().length).map(image => image.src),
      clipped: [...document.querySelectorAll('.character-shell button')].filter(item => item.getClientRects().length && item.scrollWidth > item.clientWidth + 2 && !item.matches('.scene-go')).map(item => item.innerText.slice(0, 20)),
    }));
    ok(report.over <= 1 && !report.broken.length && !report.clipped.length, width + theme + ' ' + tag + ' ' + JSON.stringify(report));
  };
  const shot = async name => { if (folder) { await page.waitForTimeout(600); await page.screenshot({ path: `${folder}/${width}-${theme}-${name}.png` }); } };

  ok(await shell.locator('.character-person').count() === 33, 'every character in one scroll');
  await fits('who'); await shot('who');
  await shell.getByRole('button', { name: '短髮', exact: true }).click();
  const short = await shell.locator('.character-person').count();
  ok(short > 0 && short < 33, 'length filter');
  await shell.getByRole('button', { name: '全部長度' }).click();
  await shell.getByRole('button', { name: '收藏 11_Rika' }).click();
  await shell.getByRole('button', { name: /^收藏 1$/ }).click();
  ok(await shell.locator('.character-person').count() === 1, 'favourites');
  await shell.locator('.character-person .scene-tile').click();
  await view('Prompt');
  ok((await text()).includes('11_Rika'), 'choosing changes the prompt');
  ok(await shell.locator('.character-outputs button').count() === 6, 'six outputs');
  for (const tab of await shell.locator('.character-outputs button').all()) { await tab.click(); ok((await text()).trim(), 'no empty output'); }
  await shell.locator('.scene-actions button', { hasText: '複製' }).click();
  await page.waitForFunction(() => window.copied);
  ok(await page.evaluate(() => window.copied) === await text(), 'copies what is shown');
  await fits('out'); await shot('out');

  await go('補充描述');
  await shell.locator('.character-note').fill('soft rain');
  await view('Prompt'); ok((await text()).includes('soft rain'), 'note reaches the prompt');
  await go('角色'); await shell.getByRole('button', { name: '全部', exact: true }).first().click();
  await shell.locator('.character-person .scene-tile', { hasText: '48_G' }).click();
  await view('Prompt'); ok(!(await text()).includes('soft rain'), 'note stays with its character');
  await go('角色'); await shell.locator('.character-person .scene-tile', { hasText: '11_Rika' }).click();
  await view('Prompt'); ok((await text()).includes('soft rain'), 'and comes back');

  const original = await text();
  await go('衣櫃'); await fits('original closet');
  await shell.locator('.character-looks button', { hasText: '新造型' }).click();
  await shell.getByRole('group', { name: '衣服' }).getByRole('button', { name: '上身' }).click();
  await shell.locator('.character-clothes .scene-tile', { hasText: '素色緞面旗袍上衣' }).click();
  await view('Prompt'); ok((await text()).includes('cheongsam'), 'a new top reaches the prompt');
  await view('設定');
  await shell.locator('.character-details label', { hasText: /^配色/ }).locator('select').first().selectOption('white');
  await shell.getByLabel('造型名稱').fill('短版旗袍'); await shell.getByLabel('造型名稱').blur();
  await shell.getByRole('group', { name: '配件' }).getByRole('button', { name: '耳環' }).click();
  await shell.locator('.character-clothes .scene-tile').first().click();
  await fits('closet'); await shot('closet');
  await shell.locator('.character-looks button', { hasText: '角色原裝' }).click();
  await view('Prompt'); ok(await text() === original, 'the original is untouched');
  await view('設定');
  await shell.locator('.character-looks button', { hasText: '短版旗袍' }).click();
  await shell.getByRole('button', { name: '復原' }).click();
  await view('Prompt'); ok(await text() === original, 'undo returns to the previous look');
  await view('設定'); await shell.getByRole('button', { name: '重做' }).click();
  await view('Prompt'); ok((await text()).includes('cheongsam'), 'redo');

  await page.reload(); await page.locator('.character-shell').waitFor();
  await view('Prompt'); ok((await text()).includes('cheongsam') && (await text()).includes('soft rain'), 'look and note survive a reload');
  await go('場景用姿勢'); await fits('pose');
  await shell.locator('.scene-tiles .scene-tile').nth(1).click();
  await go('場景用表情'); await fits('expression');
  await page.waitForFunction(() => [...document.querySelectorAll('.character-shell .scene-gallery .scene-tile img')].filter(image => image.naturalWidth).length >= 6);
  await shot('expression');
  await go('髮型'); await fits('hair'); await go('眼鏡'); await fits('eyewear');

  await view('設定');
  await shell.getByRole('button', { name: '帶回工作台' }).click();
  const dialog = page.locator('dialog.scene-handoff');
  ok((await dialog.innerText()).includes('素色緞面旗袍上衣'), 'handoff lists the swapped piece');
  await shot('handoff');
  await dialog.getByRole('button', { name: '套用' }).click();
  await page.locator('.page1-sidebar').waitFor();
  await page.waitForTimeout(500);
  const locks = await page.evaluate(() => JSON.parse(localStorage.getItem('vps.locks')));
  ok(/旗袍/.test(locks.topId) && locks.topColorId === 'white' && !locks.characterCardWardrobeLayerIds.includes('top'), 'workbench received the look');
  await page.close();
}

try {
  for (const width of [1440, 1280, 390]) await walk(width);
  await walk(1440, 'dark');
  assert.deepEqual(errors, []);
  console.log(`角色建模瀏覽器檢查通過：${checks} 項`);
} finally {
  await browser.close();
}
