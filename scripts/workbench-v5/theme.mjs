// Run with a separate, ephemeral Chromium profile. No application writes over HTTP.
import assert from 'node:assert/strict'
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
const url = 'http://127.0.0.1:5175/Virtual_Photography_Studio/'
const errors = []
const handbook = new URL('../../Docs/VPS-Session-Starter.html',import.meta.url)
async function session(width,manual=false) {
  const page = await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'})
  page.setDefaultTimeout(25000)
  page.on('pageerror', e=>errors.push(e.message))
  page.on('console', m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  await page.route('**/*', route=>{
    const r=route.request()
    if(r.method()==='GET' && (manual?r.url()===handbook.href:r.url().startsWith(new URL(url).origin+'/')))return route.continue()
    errors.push('Unexpected request '+r.method()+' '+new URL(r.url()).pathname)
    return route.abort()
  })
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t}}}))
  await page.goto(manual?handbook.href:url)
  if(!manual)await page.locator('.page1-sidebar').waitFor()
  return page
}
async function inspect(p,tag) {
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const report=await p.evaluate(()=>({
    overflow:document.documentElement.scrollWidth-innerWidth,
    images:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getClientRects().length).map(i=>i.src),
    size:[...document.querySelectorAll('.draw-picture:not(:has([data-look]))')].filter(i=>i.getClientRects().length&&Math.abs(i.offsetWidth-i.offsetHeight)>1).length
  }))
  assert.ok(report.overflow<=1&&!report.images.length&&!report.size,tag+' '+JSON.stringify(report))
}
async function checkModes(p,width,theme){
  const btn=name=>p.getByRole('button',{name,exact:true}).first()
  let initial
  for(const name of ['單人','雙人','單人','觀察式抓拍']){
    await btn(name).click()
    if(name==='觀察式抓拍'){
      await p.locator('.scene-tile:enabled').first().click()
      const read=p.locator('.scene-views').getByRole('button',{name:'Prompt',exact:true})
      if(await read.isVisible())await read.click()
    }
    if(name==='雙人'){
      assert.ok(await btn('觀察式抓拍').isDisabled())
      for(const role of 'AB')await contrast(p,`.duo-badge[data-role=${role}]`)
      const read=p.locator('.scene-views').getByRole('button',{name:'Prompt 與生成',exact:true})
      if(await read.isVisible())await read.click()
    }
    await inspect(p,width+theme+name)
    await p.evaluate(()=>scrollTo(0,0))
    const coords=await p.locator('.v5-modes').evaluate(bar=>[
      // The capture screen has its own shortcuts, so its bar may be shorter. The three buttons never move.
      ...Array.from(bar.querySelectorAll('.v5-switch button'),b=>Math.round(b.getBoundingClientRect().left)),Math.round(bar.querySelector('.v5-switch').getBoundingClientRect().top+scrollY)
    ])
    assert.equal(coords.length,4)
    initial??=coords
    assert.deepEqual(coords,initial,width+theme+name)
    const tabs=p.locator('.output-switch button')
    await tabs.first().waitFor()
    assert.equal(await tabs.count(),name==='雙人'?5:7)
    for(const tab of await tabs.all()){
      if(await tab.isDisabled())continue
      await tab.click()
      assert.ok((await p.locator('.output-sheet textarea').inputValue()).trim())
    }
    await contrast(p,'.output-sheet textarea')
    await contrast(p,'.v5-switch [aria-pressed=true]')
  }
  await btn('單人').click()
  await btn('編輯設定 ↗').click()
  for(const label of ['A 人物設定','B 神情姿態','C 穿搭設定','D 場景環境','E 攝影成像']){
    await btn(label).click()
    await inspect(p,width+theme+label)
    await contrast(p,'.v5-tabs button[aria-pressed=true]')
  }
  await p.keyboard.press('Escape')
}
async function contrast(p,selector){
  const result=await p.locator(selector).first().evaluate(async el=>{
    await Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{})))
    const style=getComputedStyle(el)
    function lum(rgb){
      const [r,g,b]=rgb.match(/[\d.]+/g).map(Number).map(v=>v/255)
        .map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
      return .2126*r+.7152*g+.0722*b+.05
    }
    const x=lum(style.color),y=lum(style.backgroundColor)
    return [Math.max(x,y)/Math.min(x,y),style.color,style.backgroundColor]
  })
  assert.ok(result[0]>=4.5&&!result[2].startsWith('rgba'),selector+JSON.stringify(result))
}
try {
  for(const width of [1440,820,390]){
    let p=await session(width)
    await p.locator('.settings-trigger').click()
    await p.getByRole('button',{name:'跟隨系統'}).click()
    await p.keyboard.press('Escape')
    for(const colorScheme of ['dark','light']){
      await p.emulateMedia({colorScheme})
      await p.locator('html[data-theme='+colorScheme+']').waitFor()
    }
    for(const theme of ['light','dark']){
      if(theme==='dark'){
        await p.close()
        p=await session(width)
      }
      await p.locator('.settings-trigger').click()
      await p.locator('.settings-appearance-option').nth(theme==='dark'?1:0).click()
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('html').getAttribute('data-theme'),theme)
      for(let i=0;i<6;i++){
        const tab=p.locator('.page-mode-button').nth(i)
        await tab.click()
        await p.locator('.workspace-loading').waitFor({state:'hidden'})
        await inspect(p,width+theme+i)
        if(i===0)await checkModes(p,width,theme)
        await p.evaluate(()=>window.scrollTo(0,0))
        if(process.env.V5_SHOTS)await p.screenshot({path:process.env.V5_SHOTS+'-'+width+'-'+theme+'-'+i+'.png'})
      }
      console.log(width,theme,'six workspaces')
    }
    await p.close()
  }
  assert.deepEqual(errors,[])
} finally {await browser.close()}
