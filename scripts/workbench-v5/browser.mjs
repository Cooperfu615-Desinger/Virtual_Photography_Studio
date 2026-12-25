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
    size:[...document.querySelectorAll('.draw-picture:not(:has([data-look]))')].filter(i=>i.getClientRects().length&&Math.abs(i.offsetWidth-i.offsetHeight)>1).length
  }))
  assert.ok(report.overflow<=1&&!report.images.length&&!report.size,tag+' '+JSON.stringify(report))
}
async function modes(width) {
  const p=await session(width)
  const loc=s=>p.locator(s)
  // An open dialog covers the page, which may hold a button of the same name.
  const press=async name=>{
    const dialog=loc('dialog[open]')
    return (await dialog.count()?dialog.last():p).getByRole('button',{name,exact:true}).first().click()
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
      if(mode==='雙人'){
        // Two people have a screen of their own; the rarer settings still open the editor.
        await loc('.duo-shell').waitFor()
        await inspect(p,width+mode+' screen')
        const plain=loc('.scene-tile').filter({hasText:/^並肩站立$/})
        if(await plain.getAttribute('aria-pressed')!=='true')await plain.click()
        // A person's own look closes the finer pictures in the editor until it is left open.
        await loc('.scene-item').filter({has:p.locator('small',{hasText:/^神情與視線$/})}).locator('.scene-go').click()
        for(const at of [0,1])await loc('.duo-fine fieldset[data-role=A] select').nth(at).selectOption('')
        await loc('.duo-blocks summary').click()
        await loc('.capture-more .scene-link').first().click()
      }else await press('編輯設定 ↗')
      const shut=async()=>{const x=loc('.acc-gallery header .acc-phone');if(await x.isVisible())await x.click()}
      const show=async cat=>{
        if(!await loc('.acc-gallery').isVisible())await loc('.acc-add').first().click()
        await loc('.acc-filters button').getByText(cat,{exact:true}).first().click()
      }
      // Pick a picture, then expect it as the current row with its own detail.
      const pick=async(cat,at=1,row)=>{
        await show(cat)
        const tile=loc('.acc-tile:enabled')
        const target=typeof at==='string'?tile.filter({hasText:at}).first():tile.nth(at)
        await target.click()
        if(await loc('.acc-ask').count())await loc('.acc-ask button').first().click()
        await shut()
        const current=loc('.acc-row[data-current]')
        await current.waitFor()
        if(row)assert.equal(await current.getAttribute('data-row'),row,cat)
        assert.ok(await loc('.acc-detail').evaluate(node=>node.scrollWidth<=node.clientWidth+1),cat)
      }
      await press('B 神情姿態')
      await show(mode==='單人'?'動作':'雙人動作')
      assert.equal(await loc('.acc-tile').count(),mode==='單人'?59:136)
      if(mode==='單人')await pick('動作','自然站姿','specifiedActionId')
      else await pick('雙人動作',1,'duoAction')
      await press('復原')
      await press('重做')
      if(mode==='雙人')await press('復原')
      await inspect(p,width+mode+' B')
      for(const [cat,row] of [['手勢','gesture'],['道具','prop'],['頭部','head'],['眼神','gaze'],['表情','expression']])await pick(cat,2,row)
      assert.equal(await loc('.acc-levels .acc-tile').count(),3)
      await inspect(p,width+mode+' performance')
      if(mode==='單人'){
        await p.keyboard.press('Escape')
        await loc('.draw-tile[data-row=gesture] .draw-picture').click()
        assert.equal(await loc('.acc-row[data-current]').getAttribute('data-row'),'gesture')
        await press('A 人物設定')
        await pick('頭髮',2,'hairstyleId')
        assert.ok(await loc('.acc-detail').getByRole('combobox',{name:'髮色'}).isVisible())
        await pick('體態',2,'bodyTypeId')
        await show('角色卡')
        assert.ok(await loc('.acc-tile').count()>30)
        await shut()
        await press('C 穿搭設定')
        await pick('下身',5,'bottom')
        const worn=await loc('.acc-row[data-current] b').innerText()
        await p.keyboard.press('Escape')
        await loc('.draw-tile[data-row=bottom] .draw-picture').click()
        assert.equal(await loc('.acc-row[data-current] b').innerText(),worn)
        // A whole look asks before it removes a chosen piece, and cancel keeps it.
        await show('套裝')
        await loc('.acc-tile:enabled').nth(2).click()
        assert.match(await loc('.acc-ask').innerText(),/會拿掉/)
        await press('取消')
        await shut()
        assert.equal(await loc('.acc-row[data-row=bottom] b').innerText(),worn)
        await pick('外套',1,'outerwear')
        await loc('.acc-detail .acc-chips i').first().waitFor()
        await inspect(p,width+' wardrobe')
        await press('配件細節 ›')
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
        await press('兩人對照')
        assert.equal(await loc('.acc-person').count(),2)
        await loc('.acc-person[data-role=B] .acc-go').first().click()
        assert.match(await loc('.acc-detail').innerText(),/人物\s*2/)
      }
      for(const tab of ['A 人物設定','C 穿搭設定','D 場景環境','E 攝影成像','F MJ 參數設定']){
        await press(tab)
        if(tab==='D 場景環境'){
          await pick('室內',3,'scene')
          if(mode==='單人'){
            // One scene at a time: the new kind replaces the old one without asking.
            await pick('固定構圖場景',1,'scene')
            await pick('戶外',3,'scene')
          }
          await show('全部')
          assert.equal(await loc('.acc-list [data-cat=indoor] [aria-pressed=true]').count(),mode==='單人'?0:1)
          await show('畫面文字')
          await inspect(p,width+' text')
          await pick('人物受光',2,'lightDirectionId')
          await pick('環境光',2,'lightingId')
          await press('查看光線定位對照 ›')
          assert.ok(await loc('dialog.reference-modal').evaluate(el=>el.matches(':modal')))
          await p.keyboard.press('Escape')
          assert.ok(await loc('dialog.v5-modal').isVisible())
        }
        if(tab==='E 攝影成像'){
          await pick('景別','牛仔中景','framingId')
          for(const [cat,row] of [['光圈景深','apertureId'],['焦段','lensId']])await pick(cat,2,row)
          await show('攝影風格')
          assert.equal(await loc('.sec-style-card').count(),26)
          const zoom=loc('.sec-style-card').filter({hasText:'橫浪修'}).locator('.va-style-open')
          const held=await p.evaluate(()=>localStorage.getItem('vps.locks'))
          await zoom.click()
          await p.waitForFunction(()=>document.querySelector('.va-style .va-view img')?.naturalWidth===1792)
          assert.equal(await loc('.va-style .va-primary').count(),0)
          await p.keyboard.press('ArrowRight')
          await p.keyboard.press('Escape')
          assert.equal(await p.evaluate(()=>localStorage.getItem('vps.locks')),held)
          assert.ok(await zoom.evaluate(el=>el===document.activeElement))
          await pick('攝影風格','橫浪修','styleId')
          await loc('.acc-detail .va-photo').first().scrollIntoViewIfNeeded()
          await loc('.acc-detail img[src*="/photography-v1/preview/"]').waitFor()
        }
        if(tab==='F MJ 參數設定'){
          await press('Niji 8')
          await press('模型版本回到預設')
          assert.ok(await p.getByRole('button',{name:'V9',exact:true}).getAttribute('aria-pressed')==='true')
        }
        await inspect(p,width+mode+tab)
      }
    } else {
      await loc('.capture-shell').waitFor()
      for(const label of ['人物','場景','光線與天氣','人潮','動作','察覺鏡頭','拍法']){
        await loc('.scene-item').filter({has:p.locator('small',{hasText:new RegExp('^'+label+'$')})}).locator('.scene-go').click()
        await loc('.scene-tile:enabled').nth(1).click()
        await inspect(p,width+mode+label)
      }
      const read=loc('.scene-views').getByRole('button',{name:'Prompt',exact:true})
      if(await read.isVisible())await read.click()
      await inspect(p,width+mode+' scene')
    }
    if(mode!=='觀察式抓拍')await press('完成')
    if(mode==='雙人'){
      const read=loc('.scene-views').getByRole('button',{name:'Prompt 與生成',exact:true})
      if(await read.isVisible())await read.click()
    }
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
  await Promise.all([1440,820,390].map(modes))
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
