import assert from 'node:assert/strict';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = new URL('http://127.0.0.1:5175/Virtual_Photography_Studio/?dllAcceptance=1');
const browser = await chromium.launch();

try {
  for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport, serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
    await context.route('**/*', route => {
      const request = route.request();
      const localAsset = new URL(request.url()).origin === url.origin && ['GET', 'HEAD'].includes(request.method());
      return localAsset ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    const button = name => page.getByRole('button', { name, exact: true });
    const input = page.getByRole('textbox', { name: '自訂本次 Prompt' });
    const ratio = page.getByRole('combobox', { name: '比例' });
    const prompt = page.getByRole('region', { name: '自訂本次 Prompt', exact: true });
    const settings = page.getByRole('region', { name: '生成設定', exact: true });
    const actions = page.getByRole('region', { name: '生成操作' });
    const result = page.getByRole('region', { name: '圖片成果' });
    const drawer = page.getByRole('dialog', { name: '任務與歷史' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(url.href);
    await button('DLL_PIC Pro').click();
    await input.waitFor();
    await page.getByRole('combobox', { name: '模型', exact: true }).selectOption({ label: 'Comfy Cloud · Seedream 5.5' });
    assert.equal(await input.inputValue(), '');
    assert.equal(await button('生成圖像').isDisabled(), true);
    assert.equal(await drawer.count(), 0);
    assert.ok(await button('生成圖像').evaluate(element => element.getBoundingClientRect().bottom + window.scrollY <= window.innerHeight));
    assert.equal(await prompt.getByRole('textbox').count(), 1);
    assert.equal(await prompt.locator('summary').textContent(), '工作區來源');
    assert.equal(await settings.getByRole('combobox', { name: '比例' }).count(), 1);
    assert.equal(await settings.getByRole('button', { name: '生成圖像' }).count(), 0);
    assert.equal(await actions.getByRole('button', { name: '生成圖像' }).count(), 1);
    assert.equal(await actions.getByRole('button', { name: '加入待生成' }).count(), 1);
    const advanced = settings.locator('details').filter({ has: page.getByText(/^進階設定 · 背景/) });
    const backdrop = settings.getByRole('combobox', { name: 'Seedream 背景' });
    assert.equal(await backdrop.isVisible(), false);
    assert.equal(await settings.getByText(/^預估每張/).isVisible(), true);
    await advanced.locator('summary').click();
    await backdrop.selectOption('transparent');
    await advanced.locator('summary').click();
    await advanced.locator('summary').click();
    assert.equal(await backdrop.inputValue(), 'transparent');
    await advanced.locator('summary').click();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    const p = await prompt.boundingBox();
    const s = await settings.boundingBox();
    const a = await actions.boundingBox();
    assert.ok(s.y > p.y + p.height);
    if (viewport.width > 820) {
      const r = await result.boundingBox();
      assert.equal(s.x, p.x);
      assert.equal(a.y, p.y);
      assert.equal(a.x, r.x);
      assert.ok(a.x > p.x + p.width && r.y > a.y + a.height);
      await button('展開全文').click();
      assert.equal((await result.boundingBox()).y, r.y);
      await button('收合全文').click();
    } else {
      assert.ok(a.y > p.y + p.height && s.y > a.y + a.height);
      await button('成果（0）').click();
      const r = await result.boundingBox();
      const top = await actions.boundingBox();
      assert.ok(r.y > top.y + top.height);
      assert.equal(await prompt.isVisible(), false);
      await button('設定').click();
    }

    await page.getByText('工作區來源', { exact: true }).click();
    await page.getByLabel('Prompt 來源', { exact: true }).selectOption({ label: '胸上特寫照' });
    const source = await input.inputValue();
    assert.ok(source.trim());
    await input.press('End');
    await page.keyboard.insertText(' with soft light');
    assert.equal(await ratio.isDisabled(), true);
    await button('還原來源文字').click();
    assert.equal(await input.inputValue(), source);

    const external = 'A quiet mountain lake.\nReflections in the morning light.';
    await page.evaluate(text => navigator.clipboard.writeText(text), external);
    await input.press('ControlOrMeta+a');
    await input.press('ControlOrMeta+v');
    assert.equal(await input.inputValue(), external);
    assert.equal(await ratio.isEnabled(), true);
    page.once('dialog', dialog => dialog.dismiss());
    await page.getByLabel('Prompt 來源', { exact: true }).selectOption({ label: '胸上特寫照' });
    assert.equal(await input.inputValue(), external);
    assert.equal(await ratio.isEnabled(), true);

    await button('清除').click();
    assert.equal(await input.inputValue(), '');
    assert.equal(await input.evaluate(element => element === document.activeElement), true);
    assert.equal(await button('生成圖像').isDisabled(), true);
    await input.press('ControlOrMeta+v');
    await ratio.selectOption({ label: '1:1' });
    const resolution = settings.getByRole('combobox', { name: '解析度' });
    const seed = settings.getByRole('spinbutton', { name: 'Seed', exact: true });
    await resolution.selectOption('custom');
    await settings.getByRole('spinbutton', { name: 'Seedream 寬度' }).fill('100');
    assert.equal(await button('生成圖像').isDisabled(), true);
    assert.ok((await actions.getByRole('status').first().textContent()).length);
    await resolution.selectOption('2k');
    await seed.fill('42');
    assert.match(await actions.innerText(), /1:1 · 2K · 1 張/);
    assert.match(await actions.innerText(), /Seed：42/);
    await page.reload();
    await input.waitFor();
    assert.equal(await input.inputValue(), external);
    assert.equal(await ratio.inputValue(), '1:1');
    assert.equal(await ratio.isEnabled(), true);

    // Only the isolated development simulator may execute this test job.
    assert.equal(await page.getByText(/本機模擬驗收/).isVisible(), true);
    await button('加入待生成').click();
    await actions.getByText('已加入待生成清單', { exact: true }).waitFor();
    const history = page.getByRole('button', { name: /^任務與歷史/ });
    await history.click();
    await drawer.getByText('待執行 1 筆', { exact: true }).waitFor();
    await page.keyboard.press('Escape');
    await drawer.waitFor({ state: 'hidden' });
    assert.equal(await history.evaluate(element => element === document.activeElement), true);
    await input.fill('Text for the next generation.');
    await history.click();
    await drawer.getByRole('button', { name: '開始清單' }).click();
    await drawer.getByRole('button', { name: /自訂.*完成/ }).click();
    await drawer.waitFor({ state: 'hidden' });
    await page.getByText('查看實際生成設定', { exact: true }).click();
    assert.equal(await result.locator('pre').innerText(), external);
    assert.match(await result.locator('.dll-task-details').innerText(), /Seed 42/);
    await result.getByRole('button', { name: '沿用設定' }).click();
    await page.waitForFunction(expected => document.querySelector('#dll-full-prompt')?.value === expected, external);
    assert.equal(await input.inputValue(), external);
    assert.equal(await ratio.isEnabled(), true);

    const direct = 'Still life in soft window light.';
    await input.fill(direct);
    await button('生成圖像').click();
    const busy = actions.getByRole('button', { name: '生成中...' });
    await busy.waitFor();
    assert.equal(await busy.isDisabled(), true);
    await button('生成圖像').waitFor();
    if (viewport.width <= 820) await button('成果（2）').click();
    const latest = result.getByRole('button', { name: '回到本次成果' });
    if (await latest.isVisible()) await latest.click();
    const details = result.locator('.dll-task-details');
    if (await details.getAttribute('open') === null) await details.locator('summary').click();
    assert.equal(await details.locator('pre').innerText(), direct);
    assert.match(await details.innerText(), /背景 transparent/);
    assert.deepEqual(errors, []);
    console.log(`${viewport.width}×${viewport.height}: panel placement, live settings, direct paste, source locks, draft restore, task drawer and snapshot reuse passed`);
    await context.close();
  }
} finally {
  await browser.close();
}
