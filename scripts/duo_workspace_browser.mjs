// Two people: every row, gallery and button of the three-column screen, in a throwaway browser profile.
// Nothing leaves the machine. Usage: CHROMIUM_PATH=… node scripts/duo_workspace_browser.mjs [screenshot folder]
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || new URL('../webapp/node_modules/playwright-core/index.mjs', import.meta.url).href);
const url = 'http://127.0.0.1:5175/Virtual_Photography_Studio/', folder = process.argv[2];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errors = [];
let checks = 0;
const ok = (value, what) => { checks++; assert.ok(value, what); };

async function open(width, height = 900, stored = '') {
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
  await page.addInitScript(value => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.copied = text; } } });
    if (value && !localStorage.getItem('vps.locks')) localStorage.setItem('vps.locks', value);
  }, stored);
  await page.goto(url);
  await page.locator('.page1-sidebar, .duo-shell').first().waitFor();
  return page;
}
const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => setTimeout(done, 60))));
const locks = async page => { await page.waitForTimeout(450); return page.evaluate(() => JSON.parse(localStorage.getItem('vps.locks') || '{}')); };
const shot = async (page, name) => { if (folder) { await page.waitForTimeout(500); await page.screenshot({ path: `${folder}/${name}.png` }); } };
const button = (page, name) => page.getByRole('button', { name, exact: true }).first();
const enter = async page => { await button(page, '雙人').click(); await page.locator('.duo-shell').waitFor(); await settle(page); };
const sheet = async page => { await settle(page); return page.locator('.duo-shell .prompt-preview-textarea').inputValue(); };
const row = (page, label) => page.locator('.duo-blocks .scene-item', { has: page.locator('small', { hasText: new RegExp('^' + label + '$') }) }).locator('.scene-go');
const block = (page, label) => page.locator('.duo-block', { has: page.locator(':scope > .scene-muted', { hasText: new RegExp('^' + label + '$') }) });
const free = page => page.locator('.scene-tiles .scene-tile:not([aria-pressed=true]):enabled');
const filter = (page, group, label) => page.locator(`.scene-filters[aria-label=${group}] button`, { hasText: new RegExp('^' + label + '$') });
const title = async tile => (await tile.locator(':scope > span').last().innerText()).split('\n')[0];

async function fits(page, tag) {
  await settle(page);
  const report = await page.evaluate(() => ({
    over: document.documentElement.scrollWidth - innerWidth,
    broken: [...document.images].filter(image => image.complete && !image.naturalWidth && image.getClientRects().length).map(image => image.src),
    clipped: [...document.querySelectorAll('.duo-shell button')].filter(item => item.getClientRects().length && item.scrollWidth > item.clientWidth + 2).map(item => item.innerText.slice(0, 20)),
  }));
  ok(report.over <= 1 && !report.broken.length && !report.clipped.length, tag + ' ' + JSON.stringify(report));
}

async function actions() {
  const page = await open(1440);
  await enter(page);
  let now = await locks(page);
  ok(now.duoStudio?.action && now.locationId && now.framingId, 'entering fills every setting');
  ok(await page.locator('.duo-preview .j').count() >= 12 && await page.locator('.duo-preview .duo-tag').count() === 2, 'two figures with numbers');
  ok(!await page.locator('.capture-error').count(), 'a fresh pair has no conflict');
  await shot(page, 'action');

  // one action, its tools and undo
  await filter(page, '動作分類', '自然合照').click();
  const first = free(page).first(), name = await title(first), text = await sheet(page);
  await first.click();
  ok(await page.locator('.duo-say b').innerText() === name && await sheet(page) !== text, 'an action changes the picture and the prompt');
  await button(page, '復原').click();
  ok(await sheet(page) === text, 'undo brings the prompt back');
  await button(page, '重做').click();
  const lead = (await locks(page)).duoStudio.lead || 'A';
  await button(page, '換人主動').click();
  ok(((await locks(page)).duoStudio.lead || 'A') !== lead, 'the other one starts');
  const place = page.locator('.duo-preview .duo-tag').first().locator('circle'), at = await place.getAttribute('cx');
  await button(page, '左右對調').click();
  ok(await place.getAttribute('cx') !== at, 'sides swap in the picture');
  await button(page, '1 在前').click();
  ok((await locks(page)).duoStudio.position === 'front', 'one in front');

  // broad moods stay a choice made by hand
  await filter(page, '動作分類', '整體情境').click();
  await free(page).nth(3).click();
  ok(!(await locks(page)).duoStudio?.action, 'a broad mood replaces the action');
  ok(await button(page, '連拍 3 張').isDisabled(), 'no burst without an action');
  await shot(page, 'mood');
  await button(page, '換動作').click();
  ok((await locks(page)).duoStudio.action, 'a draw returns to an action');

  // every other gallery opens, picks and stays free of overflow
  await row(page, '神情與視線').click();
  await free(page).first().click();
  ok(await page.locator('.duo-fine select').count() === 8, 'both faces can be adjusted');
  await page.locator('.duo-fine select:enabled').first().selectOption({ index: 2 });
  await shot(page, 'look');
  await fits(page, 'look');
  for (const [label, file] of [['場景', 'scene'], ['光線', 'light']]) {
    await row(page, label).click();
    await free(page).first().click();
    await shot(page, file);
    await fits(page, label);
  }
  await block(page, '怎麼拍').locator('.scene-go').click();
  await shot(page, 'shot');
  for (const label of ['現成拍法', '景別', '拍攝方位', '鏡頭', '俯仰角度', '雙人構圖', '誰在拍', '抓拍時機']) {
    await filter(page, '拍法項目', label).click();
    if (await free(page).count()) await free(page).first().click();
    await fits(page, label);
    ok(!await page.locator('.capture-error').count(), label + ' leaves no conflict');
  }
  await block(page, '情境').locator('.scene-go').click();
  await page.locator('.scene-tile', { hasText: '咖啡聊天' }).click();
  ok(await block(page, '情境').locator('b').innerText() === '咖啡聊天', 'a story is recognised');
  await shot(page, 'story');

  // three takes
  await button(page, '連拍 3 張').click();
  ok(await page.locator('.duo-takes button').count() === 3, 'three takes');
  await shot(page, 'burst');
  await page.locator('.duo-takes button').nth(2).click();
  ok(await page.locator('.duo-takes button').nth(2).getAttribute('aria-pressed') === 'true', 'the third take is shown');
  await button(page, '三張一起複製').click();
  const copied = (await page.evaluate(() => window.copied)).split('\n\n---\n\n');
  ok(copied.length === 3 && new Set(copied).size === 3, 'three different prompts are copied');
  await page.getByRole('button', { name: /^加入最愛/ }).click();
  await fits(page, 'burst');
  await button(page, '單張').click();
  ok(!await page.locator('.duo-takes').count(), 'back to one');
  await page.close();
}

async function people() {
  const page = await open(1440);
  const before = await locks(page);
  await enter(page);
  const person = who => page.locator(`.duo-role[data-role=${who}] .scene-go`);
  await person('A').first().click();
  for (const label of ['五官', '髮型', '髮色', '頭髮狀態', '體態', '膚質']) {
    await filter(page, '人物項目', label).click();
    const choice = free(page).first(), picked = await title(choice);
    await choice.click();
    ok(await title(page.locator('.scene-tiles .scene-tile[aria-pressed=true]')) === picked, label + ' is chosen');
    await fits(page, label);
  }
  await shot(page, 'person');
  await person('B').nth(1).click();
  for (const label of ['套裝', '連身', '上身', '下身', '外套', '襪類', '鞋款']) {
    await filter(page, '衣服', label).click();
    const choice = free(page).nth(1), picked = await title(choice);
    await choice.click();
    ok(await page.locator('.duo-now b', { hasText: picked }).count() === 1, label + ' is worn: ' + picked);
    await fits(page, label);
  }
  await shot(page, 'outfit');
  const text = await sheet(page);
  await page.locator('.duo-now .acc-chips button:not([aria-pressed=true]):enabled').nth(3).click();
  ok(await sheet(page) !== text, 'a colour reaches the prompt');
  for (const label of ['頭飾', '眼鏡', '耳環', '頸部', '腰部', '耳機', '口罩']) {
    await filter(page, '配件', label).click();
    const choice = free(page).first(), picked = await title(choice);
    await choice.click();
    ok(await page.locator('.duo-now b', { hasText: picked }).count() >= 1, label + ' is worn: ' + picked);
    await fits(page, label);
  }
  await shot(page, 'accessory');
  const count = await page.locator('.duo-now').count();
  await button(page, '拿掉').click();
  ok(await page.locator('.duo-now').count() === count - 1, 'taken off');
  await filter(page, '衣服', '特殊穿搭').click();
  await free(page).first().click();
  await filter(page, '配件', '耳環').click();
  ok(await page.locator('.scene-tiles .scene-tile').first().isDisabled(), 'a complete look already has its accessories');

  // matching, swapping, pins and draws
  await page.locator('.duo-pairing .scene-go').click();
  await shot(page, 'match');
  for (const label of ['同一色系', '黑白對比', '同款不同色', '完全一樣', '各穿各的']) {
    await page.locator('.scene-tile', { hasText: label }).click();
    ok(await page.locator('.duo-pairing b').innerText() === label, label + ' is shown');
  }
  let now = await locks(page);
  await button(page, '交換人物').click();
  ok((await locks(page)).facialFeaturesAId === now.facialFeaturesBId, 'people swap');
  now = await locks(page);
  await button(page, '交換穿搭').click();
  const swapped = await locks(page);
  ok(swapped.dressAId === now.dressBId && swapped.topBId === now.topAId, 'clothes swap');
  await button(page, '固定場景').click();
  now = await locks(page);
  for (const label of ['換動作', '換兩個人', '換拍法', '全部重抽', '全部重抽']) {
    await button(page, label).click();
    ok(!await page.locator('.capture-error').count(), label + ' never conflicts');
  }
  ok((await locks(page)).locationId === now.locationId && await button(page, '換場景').isDisabled(), 'a pinned scene survives every draw');

  // the other settings, then a reload, one person and back
  await page.locator('.duo-blocks summary', { hasText: '其他設定' }).click();
  for (const label of ['E 攝影成像', 'F Midjourney', 'D 場景細節']) {
    await page.locator('.capture-more .scene-link', { hasText: label }).click();
    await page.getByRole('dialog').first().waitFor();
    await shot(page, 'dialog-' + label[0]);
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').first().waitFor({ state: 'detached' });
  }
  ok(await page.locator('.draw-more button').count() === 3, 'only the actions that mean something for two');
  await page.getByRole('button', { name: '全部全無' }).click();
  ok(await page.locator('.duo-shell').isVisible() && !(await locks(page)).duoStudio?.action, 'everything can be left out');
  await button(page, '復原').click();
  const kept = await sheet(page);
  const pair = await locks(page);
  await page.reload();
  await page.locator('.duo-shell').waitFor();
  ok(await sheet(page) === kept, 'a reload keeps the same prompt');
  await button(page, '單人').click();
  await page.locator('.page1-sidebar').waitFor();
  const single = await locks(page);
  for (const key of ['locationId', 'lightingId', 'framingId', 'orbitId', 'lensId', 'angleId', 'styleId', 'earringsId']) ok((single[key] || '') === (before[key] || ''), 'one person gets ' + key + ' back');
  await enter(page);
  const again = await locks(page);
  for (const key of ['locationId', 'framingId', 'topAId', 'dressBId', 'facialFeaturesAId']) ok(again[key] === pair[key], 'the pair finds ' + key + ' again');
  ok(again.duoStudio.action === pair.duoStudio.action && await sheet(page) === kept, 'and the same prompt');
  await page.close();
}

async function old() {
  const page = await open(1440, 900, JSON.stringify({ subjectCount: '2' }));
  await page.locator('.duo-shell').waitFor();
  ok((await locks(page)).duoStudio?.action, 'an old open pair draws an action');
  await page.close();
}

async function sizes(width, height) {
  const page = await open(width, height);
  await enter(page);
  await fits(page, 'size ' + width);
  await shot(page, 'size-' + width);
  ok(await page.locator('.duo-rolls, .duo-dock').evaluateAll(items => items.filter(item => item.getClientRects().length).length) === 1, width + ' shows one set of draw buttons');
  await page.locator('.duo-role[data-role=A] .scene-go').nth(1).click();
  await fits(page, 'outfit ' + width);
  await shot(page, 'size-' + width + '-outfit');
  if (width < 960) {
    await button(page, 'Prompt 與生成').click();
    ok((await page.locator('.duo-make').boundingBox()).height > 500 && !await page.locator('.duo-shell .scene-rail').isVisible(), 'the second page');
    await fits(page, 'output ' + width);
    await shot(page, 'size-' + width + '-out');
  }
  await page.close();
}

const results = await Promise.allSettled([actions(), people(), old()]);
for (const list = [[1920, 1000], [1280, 800], [1100, 900], [960, 700], [959, 900], [768, 1000], [390, 844], [320, 700]]; list.length;) results.push(...await Promise.allSettled(list.splice(0, 4).map(size => sizes(...size))));
await browser.close();
for (const { reason } of results) if (reason) console.error('✗ ' + String(reason.message || reason).slice(0, 700));
console.log(JSON.stringify({ checks, errors }));
if (errors.length || results.some(({ reason }) => reason)) process.exit(1);
