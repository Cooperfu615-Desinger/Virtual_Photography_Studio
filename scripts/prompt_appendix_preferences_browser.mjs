import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = new URL('http://127.0.0.1:5175/Virtual_Photography_Studio/?dllAcceptance=1');
const locks = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')).locks : { subjectCount: '1' };
const note = 'Keep the aged books visible.\nPreserve the window light.';
const browser = await chromium.launch();

async function checkDllAppendixImport(page) {
  const button = name => page.getByRole('button', { name, exact: true });
  const source = page.getByRole('combobox', { name: 'Prompt 來源', exact: true });
  const noteInput = page.getByRole('textbox', { name: '自訂攝影備註' });
  const editor = page.getByRole('textbox', { name: '自訂本次 Prompt' });
  const zCard = page.getByRole('textbox', { name: 'Z-Image 預覽' });
  await button('Z-Image').click();
  const bring = button('帶入Prompt 工作台來源');
  const sources = page.locator('.dll-workspace-sources');
  async function expandSources() {
    if (await sources.getAttribute('open') === null) await sources.locator('summary').click();
  }

  // An existing source-bound draft must refresh only on explicit import.
  await page.getByLabel('Z-Image 寫法', { exact: true }).selectOption('2.0');
  const raw = await zCard.inputValue();
  await button('DLL_PIC Pro').click();
  await expandSources();
  await source.selectOption('grok');
  assert.equal(await editor.inputValue(), raw);
  await button('Prompt 工作台').click();
  await button('Z-Image').click();
  await button('自訂附加').click();
  const marker = 'ABCDEFG123456';
  await noteInput.fill(marker);
  const expected = await zCard.inputValue();
  assert.equal(expected, raw + '\n\n' + marker);
  await button('DLL_PIC Pro').click();
  assert.equal(await editor.inputValue(), raw);
  await expandSources();
  await bring.click();
  assert.ok((await editor.inputValue()).endsWith(marker), 'direct DLL import must include the current PAGE1 note');
  assert.equal(await editor.inputValue(), expected);

  // A previous quick-panel transfer must not mask later workbench edits.
  await button('Prompt 工作台').click();
  await source.selectOption('grok');
  await button('開啟完整版').click();
  await expandSources();
  await bring.click();
  const edited = expected.replace(marker, 'Use soft window light.');
  await editor.fill(edited);
  await button('Prompt 工作台').click();
  await button('Z-Image').click();
  await noteInput.fill('Keep the book titles visible.');
  const latest = await zCard.inputValue();
  await button('DLL_PIC Pro').click();
  assert.equal(await editor.inputValue(), edited);
  await expandSources();
  page.once('dialog', dialog => dialog.dismiss());
  await bring.click();
  assert.equal(await editor.inputValue(), edited);
  page.once('dialog', dialog => dialog.accept());
  await bring.click();
  assert.equal(await editor.inputValue(), latest);

  // Refresh a quick-panel handoff while the full workspace stays open.
  await button('Prompt 工作台').click();
  const workbenchTab = await page.context().newPage();
  await workbenchTab.goto(url.href);
  await workbenchTab.getByRole('textbox', { name: '自訂攝影備註' }).waitFor();
  await source.selectOption('grok');
  await button('開啟完整版').click();
  await expandSources();
  await workbenchTab.getByRole('button', { name: '清除附加', exact: true }).click();
  assert.equal(await editor.inputValue(), latest);
  await bring.click();
  assert.equal(await editor.inputValue(), raw);
  await workbenchTab.close();
  await button('Prompt 工作台').click();
}

try {
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 900 }]) {
    const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
    await context.route('**/*', route => {
      const req = route.request();
      return new URL(req.url()).origin === url.origin && ['GET', 'HEAD'].includes(req.method())
        ? route.continue() : route.abort();
    });
    await context.addInitScript(initial => {
      if (!localStorage.getItem('vps.locks')) localStorage.setItem('vps.locks', JSON.stringify(initial));
    }, locks);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const button = name => page.getByRole('button', { name, exact: true });
    const template = button('日常生活照');
    const custom = button('自訂附加');
    const reference = button('參考圖人物與穿搭');
    const clear = button('清除附加');
    const input = page.getByRole('textbox', { name: '自訂攝影備註' });
    const subjects = page.getByRole('combobox', { name: '人物數量', exact: true });
    const outputs = page.locator('.prompt-preview-textarea');
    async function readAllOutputs() {
      const choices = page.locator('.output-switch button');
      const values = [];
      for (const choice of await choices.all()) {
        await choice.click();
        values.push(await outputs.inputValue());
      }
      await choices.first().click();
      return values;
    }
    async function checkEnabled(referenceEnabled = true) {
      assert.equal(await template.getAttribute('aria-pressed'), 'true');
      assert.equal(await custom.getAttribute('aria-pressed'), 'true');
      assert.equal(await input.inputValue(), note);
      assert.equal(await reference.getAttribute('aria-pressed'), String(referenceEnabled));
      const values = await readAllOutputs();
      assert.ok(values.length > 0);
      for (const value of values) {
        assert.equal(value.split(note).length, 2);
        assert.equal(value.split('Create a series of casual everyday snapshots').length, 2);
        assert.equal(value.includes('attached reference image'), referenceEnabled);
      }
    }

    await page.goto(url.href);
    assert.equal(await clear.isDisabled(), true);
    await checkDllAppendixImport(page);
    await reference.click();
    await template.click();
    await custom.click();
    await input.fill(note);
    await button('隨機生成').click();
    await checkEnabled();
    await button('套用目前預覽').click();
    await checkEnabled();
    await subjects.selectOption('2');
    assert.ok(await reference.isDisabled());
    await checkEnabled(false);
    await subjects.selectOption('1');
    await checkEnabled();
    await button('加入最愛').click();
    await button('Saved Cards').click();
    await button('套用目前預覽').click();
    await checkEnabled();
    await page.reload();
    await checkEnabled();
    assert.equal(await input.evaluate(el => el === document.activeElement), false);

    await custom.click();
    await button('角色建模').click();
    await button('Prompt 工作台').click();
    await page.reload();
    assert.equal(await custom.getAttribute('aria-pressed'), 'false');
    assert.equal(await template.getAttribute('aria-pressed'), 'true');
    assert.equal(await input.count(), 0);
    assert.ok((await outputs.first().inputValue()).includes('casual everyday snapshots'));
    assert.ok(!(await outputs.first().inputValue()).includes(note));
    await custom.click();
    await checkEnabled();
    await button('四張多機位').click();
    assert.equal(await template.getAttribute('aria-pressed'), 'false');
    assert.ok((await outputs.first().inputValue()).endsWith(note));
    const otherTab = await context.newPage();
    await otherTab.goto(url.href);
    assert.equal(await otherTab.getByRole('textbox', { name: '自訂攝影備註' }).inputValue(), note);
    await otherTab.getByRole('button', { name: '清除附加', exact: true }).click();
    await input.waitFor({ state: 'detached' });
    assert.equal(await clear.isDisabled(), true);
    await otherTab.close();
    await page.reload();
    assert.equal(await clear.isDisabled(), true);
    assert.equal(await reference.getAttribute('aria-pressed'), 'true');
    assert.equal(await input.count(), 0);
    for (const value of await readAllOutputs()) {
      assert.doesNotMatch(value, /aged books visible|four separate photographs of the same moment|casual everyday snapshots/);
    }
    await custom.click();
    assert.equal(await input.inputValue(), '');
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`${viewport.width}×${viewport.height} appendix persistence passed`);
  }
} finally {
  await browser.close();
}
