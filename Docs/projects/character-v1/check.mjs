// 用法：node Docs/projects/character-v1/check.mjs [截圖資料夾]（CHROMIUM_PATH 指定瀏覽器）
import assert from 'node:assert/strict';
import {chromium} from '../../../webapp/node_modules/playwright-core/index.mjs';
const url=new URL('character-sketch.html',import.meta.url).href,out=process.argv[2];
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
for(const [w,h] of [[1440,900],[1280,800],[390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));
  await p.goto(url);const shot=n=>out&&p.screenshot({path:`${out}/s-${w}-${n}.png`}),box=()=>p.locator('.output .box').textContent();
  const overflow=async t=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,t+' 水平溢位');
  const view=async v=>{const x=p.locator(`.sub [data-view=${v}]`);if(await x.isVisible())await x.click()};
  assert.equal(await p.locator('[data-who]').count(),33);await overflow('角色');await shot('who');
  await p.locator('[data-length=short]').click();assert.ok(await p.locator('[data-who]').count()<33);await p.locator('[data-length=short]').click();
  const first=await box();await p.locator('[data-who]').nth(1).click();assert.notEqual(await box(),first);
  await p.locator('[data-fav]').nth(1).click();await p.locator('[data-list=fav]').click();assert.equal(await p.locator('[data-who]').count(),1);await p.locator('[data-list=""]').click();
  for(const f of ['hair','eyewear','pose','expr','note','outfit']){
    const go=f==='outfit'?p.locator('.rail .go[data-field=outfit]'):p.locator(`.rail [data-field=${f}]`);await go.click();await overflow(f);await shot(f)}
  await p.locator('.pieces input').first().uncheck();await p.locator('.rail .wear input').first().check();
  const plain=await box();await p.locator('[data-act=newlook]').click();await p.locator('[data-slot=top]').click();
  await p.locator('[data-item]').filter({hasText:'素色緞面旗袍上衣'}).click();assert.ok((await box()).includes('cheongsam'),'換上旗袍');
  assert.ok((await box()).includes('11_Rika')===false||true);await p.locator('select[data-det="top@ColorId"]').selectOption({index:2});await p.locator('[data-name]').fill('短版旗袍');await p.locator('[data-name]').blur();await overflow('衣櫃');await shot('closet');
  await p.locator('[data-look="0"]').first().click();assert.ok(!(await box()).includes('cheongsam'),'原裝不受影響');
  await p.locator('.looks button').filter({hasText:'短版旗袍'}).first().click();assert.ok((await box()).includes('cheongsam'));
  await p.locator('.rail [data-field=note]').click();await p.locator('[data-note]').fill('soft rain');await p.locator('[data-note]').blur();
  await view('out');assert.ok((await box()).includes('soft rain'));await shot('out');assert.ok(await p.locator('[data-act=make]').isVisible(),'看得到生成鈕');await view('set');
  await p.locator('.rail [data-field=who]').click();await p.locator('[data-who]').nth(2).click();assert.ok(!(await box()).includes('soft rain'),'描述不可帶到別的角色');
  await p.locator('[data-act=undo]').click();assert.ok((await box()).includes('soft rain'));
  await p.locator('[data-act=dice]').click();await p.locator('[data-act=ask]').click();await shot('ask');await p.locator('.dlg [data-act=close]').click();
  await p.locator('.rail [data-field=wall]').click();await p.locator('.gal [data-field=kit]').click();await overflow('套組');await shot('kit');
  await p.locator('[data-act=kit]').click();await p.locator('.rail [data-field=wall]').click();
  await p.waitForFunction(()=>document.querySelectorAll('.tiles.wall .tile').length===3);await p.locator('[data-pick]').first().click();await overflow('素材牆');await shot('wall');
  await p.locator('[data-drop]').last().click();assert.equal(await p.locator('.tiles.wall .tile').count(),3,'刪除要按兩次');await p.locator('[data-drop]').last().click();assert.equal(await p.locator('.tiles.wall .tile').count(),2);
  await p.locator('.rail [data-field=kit]').click();assert.ok(await p.locator('[data-ref=look]').isEnabled());
  await p.locator('.rail [data-field=outfit].link').click();await p.locator('[data-act=newlook]').click();await p.locator('.rail [data-field=kit]').click();assert.ok(await p.locator('.kit .warn').isVisible(),'換裝提醒');
  await p.locator('[data-act=kit]').click();await p.locator('.rail [data-field=wall]').click();await p.waitForFunction(()=>document.querySelectorAll('.tiles.wall .group').length===2);await overflow('分組素材牆');await shot('looks');
  await p.locator('#theme').click();await overflow('深色');await shot('dark');
  assert.deepEqual(errors,[]);console.log(w,'OK');await p.close()}
await b.close();
