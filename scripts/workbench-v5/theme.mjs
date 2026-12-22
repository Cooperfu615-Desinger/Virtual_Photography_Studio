// Run with a separate, ephemeral Chromium profile. No application writes over HTTP.
import assert from 'node:assert/strict'
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
const url = 'http://127.0.0.1:5175/Virtual_Photography_Studio/'
const errors = []
const handbook = new URL('../../Docs/VPS-Session-Starter.html',import.meta.url)
async function session(width,manual=false) {
  const page = await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'})
  page.setDefaultTimeout(10000)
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
    size:[...document.querySelectorAll('.v5-thumbs img')].filter(i=>i.getClientRects().length&&(i.offsetWidth!==100||i.offsetHeight!==100)).length
  }))
  assert.ok(report.overflow<=1&&!report.images.length&&!report.size,tag+' '+JSON.stringify(report))
}
try {
  for(const width of [1440,390]){
    const p=await session(width)
    for(const theme of ['light','dark']){
      await p.locator('.settings-trigger').click()
      await p.locator('.settings-appearance-option').nth(theme==='dark'?1:0).click()
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('html').getAttribute('data-theme'),theme)
      for(let i=0;i<6;i++){
        const tab=p.locator('.page-mode-button').nth(i)
        await tab.click()
        await p.locator('.workspace-loading').waitFor({state:'hidden'})
        await inspect(p,width+theme+i)
        if(process.env.V5_SHOTS)await p.screenshot({path:process.env.V5_SHOTS+'-'+width+'-'+theme+'-'+i+'.png'})
      }
      console.log(width,theme,'six workspaces')
    }
    await p.close()
  }
  assert.deepEqual(errors,[])
} finally {await browser.close()}
