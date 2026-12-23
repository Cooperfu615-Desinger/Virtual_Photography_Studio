// Run with a separate, ephemeral Chromium profile. No application writes over HTTP.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined})
const url = 'http://127.0.0.1:5175/Virtual_Photography_Studio/'
const errors = []
const sizes = [1920,1844,1600,1512,1440,1366,1281,1280,1279,1180,1100,1024,834,820,801,800,799,430,390,375,360,320,844]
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
async function modes(width) {
  const p=await session(width)
  const loc=s=>p.locator(s)
  const press=name=>p.getByRole('button',{name,exact:true}).first().click()
  async function checkDetail(field) {
    await loc(`.v5-rail [data-field="${field}"]`).first().click()
    const detail=loc('.v5-details')
    assert.equal(await detail.getAttribute('data-current'),field)
    assert.equal(await detail.locator('[data-detail-active=true]').count(),1)
    assert.equal(await detail.locator('.v5-choice:visible').count(),
      await detail.locator('[data-text-field][data-detail-active=true]').count()?0:1,field)
    assert.equal(await detail.locator('[data-detail-active=false]:visible').count(),0,field)
    assert.equal(await detail.locator('.v5-classic:visible').count()<=1,true)
    assert.ok(await detail.evaluate(node=>node.scrollWidth<=node.clientWidth+1),field)
  }
  const source=loc('[aria-label="Prompt 來源"]').first()
  const ratio=loc('select[aria-label=比例]').first()
  const tabs=loc('.output-switch button')
  const before=await loc('.output-sheet textarea').inputValue()
  await p.getByText('更多操作',{exact:true}).first().click()
  await press('回填 Prompt')
  assert.ok(await p.getByRole('button',{name:'確認回填'}).isDisabled())
  await loc('.prompt-import-textarea').fill(before)
  await p.keyboard.press('Escape')
  assert.equal(await loc('.output-sheet textarea').inputValue(),before)
  await p.getByText('更多操作',{exact:true}).first().click()
  await ratio.selectOption('1:1')
  for(const [n,r] of [[1,'1:1'],[5,'4:5'],[6,'9:16'],[0,'1:1']]){
    assert.equal(await source.inputValue(),'follow')
    await tabs.nth(n).click()
    assert.match(await loc('.v5-source').innerText(),/跟隨閱讀/)
    assert.equal(await ratio.inputValue(),r)
  }
  await source.selectOption('gpt')
  await tabs.nth(6).click()
  assert.equal(await source.inputValue(),'gpt')
  assert.equal(await ratio.inputValue(),'1:1')
  await source.selectOption('follow')
  assert.equal(await ratio.inputValue(),'9:16')
  await tabs.first().click()
  await press('複製 Prompt')
  assert.ok(await p.evaluate(()=>window.copied && window.copied===document.querySelector('.output-sheet textarea').value))
  await p.keyboard.press('Escape')
  for(const mode of ['單人','雙人','觀察式抓拍']){
    if(mode==='觀察式抓拍')await press('單人')
    await press(mode)
    if(mode!=='觀察式抓拍'){
      await press('編輯設定 ↗')
      await press('B 神情姿態')
      assert.equal(await loc('.v5-tiles button').count(),mode==='單人'?57:116)
      if(mode==='單人'){
        await press('站姿')
        await press('自然站姿')
        await loc('[data-field=gesture]').click()
      }
      await loc('.v5-tiles button:enabled').first().click()
      await press('復原')
      await press('重做')
      await inspect(p,width+mode+' B')
      for(const key of ['gesture','prop','head','gaze','expression']){
        await checkDetail(key)
        assert.equal(await loc('.va-part:visible').count(),1)
        assert.equal(await loc('.v5-performance:visible').count(),1)
        assert.equal(await loc('.page1-pose-controls .va-clearable:visible').count()<=1,true)
      }
      await loc('.v5-tiles button:enabled').first().click()
      await loc('.v5-performance .bp-levels').waitFor()
      await checkDetail(mode==='單人'?'specifiedActionId':'duoAction')
      assert.equal(await loc('.v5-performance:visible,.va-part:visible').count(),0)
      if(mode==='單人'){
        await p.keyboard.press('Escape')
        await loc('.v5-thumbs [title=手勢]').click()
        assert.equal(await loc('.v5-rail [aria-pressed=true]').getAttribute('data-field'),'gesture')
        await press('A 人物設定')
        await checkDetail('hairColorId')
        await checkDetail('bodyTypeId')
        assert.equal(await loc('.single-identity-card:visible').count(),1)
        await press('角色卡')
        assert.equal(await loc('.v5-tiles button').count(),33)
        await press('身份基底')
        await press('C 穿搭設定')
        await press('上下身單件')
        await loc('[data-field=bottomChoiceId]').click()
        await loc('.v5-tiles button:enabled').first().click()
        const bottom = await loc('.v5-rail [aria-pressed=true]').getAttribute('data-field')
        assert.match(bottom,/^(pants|skirt)Id$/)
        await p.keyboard.press('Escape')
        await loc('.v5-block').filter({hasText:'穿搭設定'}).locator('.v5-thumbs button').first().click()
        assert.equal(await loc('.v5-rail [aria-pressed=true]').getAttribute('data-field'),bottom)
        assert.equal(await loc('.wardrobe-editor-card:visible').count(),1)
        assert.ok(await loc('.wardrobe-editor-card--bottom').isVisible())
        await press('鞋襪與外層')
        await loc('.v5-tiles button:enabled').first().click()
        await loc('.v5-details summary').filter({hasText:'外套穿法'}).first().click()
        await loc('.v5-details summary').filter({hasText:'外套配色'}).first().click()
        await loc('.v5-swatch-list i').first().waitFor({state:'attached'})
        await inspect(p,width+' wardrobe')
        await press('配件細節')
        await press('沒鎖的拿掉')
        assert.equal(await loc('.acc-row').count(),0)
        const wear=async(part,name)=>{
          if(await loc('.acc-add').isVisible())await press('加配件')
          await loc('.acc-filters').getByRole('button',{name:part,exact:true}).click()
          await loc('.acc-tile').filter({hasText:name}).first().click()
        }
        const back=async()=>{if(await loc('.acc-gallery header .acc-phone').isVisible())await loc('.acc-gallery header .acc-phone').click()}
        await wear('臉','粗框眼鏡')
        await wear('頸','鎖骨細金屬鏈')
        await back()
        assert.equal(await loc('.acc-row').count(),2)
        await press('鎖定這件')
        await wear('頸','多條層疊的水晶項鍊與頸鏈')
        assert.match(await loc('.acc-ask').innerText(),/已鎖定/)
        await press('知道了')
        await inspect(p,width+' accessories')
        await back()
        await press('已鎖定')
        await loc('.acc-go').first().click()
        assert.ok(await loc('.acc-detail').getByRole('group',{name:'戴法'}).isVisible())
      }else{
        await press('A 人物設定')
        await checkDetail('hairColorAId')
        await press('雙人對照')
        await checkDetail('hairColorBId')
        assert.equal(await loc('.duo-person').count(),2)
      }
      for(const tab of ['A 人物設定','C 穿搭設定','D 場景環境','E 攝影成像','F MJ 參數設定']){
        await press(tab)
        if(tab==='D 場景環境'){
          if(mode==='單人'){
            await press('固定構圖')
            await checkDetail('fixedCompositionSetId')
            await press('場景建模匯入')
            await checkDetail('importedScene')
            await press('一般場景')
            await checkDetail('location')
          }
          await checkDetail('visibleText')
          await checkDetail('lightDirectionId')
          await checkDetail('lightingId')
          assert.equal(await loc('.scene-editor-card:visible').count(),0)
          await loc('.scene-editor-light-reference').click()
          assert.ok(await loc('dialog.reference-modal').evaluate(el=>el.matches(':modal')))
          await p.keyboard.press('Escape')
          assert.ok(await loc('dialog.v5-modal').isVisible())
        }
        if(tab==='E 攝影成像'){
          for(const key of ['angleId','framingId','apertureId','lensId']){
            await checkDetail(key)
            assert.equal(await loc('.photography-editor-field-slot:visible').count(),1)
          }
        }
        await inspect(p,width+mode+tab)
      }
    } else {
      assert.equal(await loc('.v5-rail button').count(),9)
      await loc('.v5-tiles button:enabled').first().click()
      await loc('[data-field="scene"]').click()
      await loc('.v5-tiles button:enabled').first().click()
      for(const key of ['action','discovery','position','foreground','lens','lighting','texture','scene']){
        await checkDetail(key)
        assert.equal(await loc('.capture-group:visible').count(),1)
        assert.equal(await loc('.capture-imagine-composition:visible').count(),Number(key==='lens'))
      }
      await inspect(p,width+mode+' scene')
    }
    await press('完成')
    await tabs.first().waitFor()
    assert.equal(await tabs.count(),mode==='雙人'?5:7)
    for(const tab of await tabs.all()){
      await tab.click()
      assert.ok((await loc('.output-sheet textarea').inputValue()).trim())
    }
    await inspect(p,width+mode)
    if(process.env.V5_SHOTS){
      await p.evaluate(()=>window.scrollTo(0,0))
      await p.screenshot({path:process.env.V5_SHOTS+'-'+width+'-'+mode+'.png'})
    }
    console.log(width,mode,'OK')
  }
  for(const link of await loc('.page-mode-button').all()){
    const label=await link.innerText()
    await link.click()
    await p.waitForTimeout(300)
    await inspect(p,width+label)
    console.log(width,label,'OK')
  }
  await p.close()
}
try{
  const p=await session(1440)
  for(const width of sizes){
    await p.setViewportSize({width,height:width===844?390:900})
    await inspect(p,width)
    assert.ok(await p.evaluate(()=>{
      const header=document.querySelector('.page-header').getBoundingClientRect()
      return header.bottom<=document.querySelector('.v5-modes').getBoundingClientRect().top+1
    }),'mode bar overlaps header at '+width)
    const columns=await p.locator('.v5-shell').evaluate(e=>getComputedStyle(e).display==='block'?1:getComputedStyle(e).gridTemplateColumns.split(' ').length)
    assert.equal(columns,width>=1280?3:width>800?2:1,'columns '+width)
  }
  console.log(sizes.length,'sizes OK')
  await p.close()
  for(const w of [1440,820,390])await modes(w)
  for(const w of [1440,390]){
    const doc=await session(w,true)
    const md=readFileSync(new URL('./VPS-Session-Starter.md',handbook),'utf8')
    for(const text of await doc.locator('pre').allTextContents())assert.ok(md.includes(text),text.slice(0,30))
    await doc.fill('#q','prompt-workbench-v5')
    await doc.locator('article:visible button').first().click()
    assert.ok(await doc.evaluate(()=>window.copied.includes('prompt-workbench-v5')))
    await doc.locator('nav a').first().click()
    assert.equal(await doc.inputValue('#q'),'')
    await inspect(doc,'handbook '+w)
    await doc.close()
    console.log('handbook',w,'OK')
  }
  assert.deepEqual(errors,[])
} finally {
  if(errors.length)console.error(errors.slice(0,5))
  await browser.close()
}

// Theme and mode geometry are required for every UI acceptance run.
await import("./theme.mjs")
