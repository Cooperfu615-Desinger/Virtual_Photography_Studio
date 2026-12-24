// 從執行中的產品（模擬模式，不生成、不讀真實紀錄）擷取 DLL_PIC Pro 的版面、樣式與每個模型的設定，寫成 product.json。
// 用法：先啟動 5175 開發伺服器，再執行 node capture.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../../webapp/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage({ viewport: { width: 1440, height: 1400 } });
const PROMPT = `Image Type:\nCreate a photorealistic editorial portrait.\n\nComposition:\nKnee-up shot, waist-level view, front view.\n\nSubject:\nAn adult woman in her late 20s with a calm expression and short dark hair.\n\nWardrobe:\nShe wears a navy cable knit turtleneck, wide wool trousers and leather loafers.\n\nScene:\nA quiet bookshop aisle with tall wooden shelves.\n\nLighting:\nSoft window daylight from the left with gentle shadows.\n\nImaging:\n35mm lens, natural color, fine film grain.`;
await page.goto('http://127.0.0.1:5175/Virtual_Photography_Studio/?dllAcceptance=1');
await page.getByRole('button', { name: 'DLL_PIC Pro', exact: true }).click();
await page.getByText('工作區來源').first().click();
await page.getByRole('button', { name: /帶入.*來源/ }).first().click();
await page.locator('.dll-prompt-editor textarea').first().fill(PROMPT);
await page.waitForTimeout(500);
await page.evaluate(() => {
  window.grab = element => {
    const copy = element.cloneNode(true), from = element.querySelectorAll('*'), to = copy.querySelectorAll('*');
    from.forEach((node, index) => {
      const next = to[index];
      if (node.matches('textarea')) next.textContent = node.value;
      if (node.matches('input')) { if (['checkbox', 'radio'].includes(node.type)) next.toggleAttribute('checked', node.checked); else if (node.type !== 'file') next.setAttribute('value', node.value); }
      if (node.matches('option')) next.toggleAttribute('selected', node.selected);
      if (node.matches('details')) next.removeAttribute('open');
    });
    return copy.outerHTML;
  };
});
const shell = await page.evaluate(() => {
  const copy = document.querySelector('.dll-page').cloneNode(true);
  copy.querySelector('.dll-workspace').innerHTML = '';
  return copy.outerHTML;
});
const select = page.locator('.dll-workspace-form select[aria-label="模型"]');
const models = {};
const collect = () => page.evaluate(() => {
  // 只留下目前畫面用得到的規則，並保留巢狀的寬度條件
  const strip = text => text.replace(/\[data-theme="?\w+"?\]/g, '').replace(/::?(?:before|after|placeholder|marker|file-selector-button|-webkit-[\w-]+|-moz-[\w-]+|selection|hover|focus-visible|focus-within|focus|active)\b/g, '');
  const used = selector => selector.split(/,(?![^(]*\))/).some(part => { try { return document.querySelector(strip(part).trim() || '*'); } catch { return true; } });
  const walk = rules => [...rules].map(rule => {
    if (rule instanceof CSSStyleRule) return used(rule.selectorText) || /dll-|mobile-/.test(rule.selectorText) ? rule.cssText : '';
    if (rule instanceof CSSMediaRule) { const inside = walk(rule.cssRules); return inside && `@media ${rule.conditionText}{${inside}}`; }
    return rule instanceof CSSKeyframesRule ? '' : rule.cssText;
  }).filter(Boolean).join('\n');
  return [...document.styleSheets].map(sheet => walk(sheet.cssRules));
});
const values = await select.locator('option').evaluateAll(list => list.map(option => [option.value, option.text]));
for (const [value, label] of values) {
  await select.selectOption(value); await page.waitForTimeout(150);
  models[value] = { label, ...await page.evaluate(() => ({ form: grab(document.querySelector('.dll-workspace-form')), bar: grab(document.querySelector('.dll-generation-bar')) })) };
}
await select.selectOption('comfySeedream5Pro'); await page.waitForTimeout(300);
await page.locator('.dll-page').screenshot({ path: process.env.SHOT || '/dev/null', type: 'png' }).catch(() => {});
const css = (await collect()).join('\n');
writeFileSync(new URL('product.json', import.meta.url), JSON.stringify({ shell, css, models, prompt: PROMPT }));
console.log(values.length, '個模型', 'css', css.length, 'form', Object.values(models).map(m => m.form.length).join(' '));
await browser.close();
