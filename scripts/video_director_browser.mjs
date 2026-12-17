// Offline only. Mount the actual view with a memory-only owner and stub provider.
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch();
const base='http://127.0.0.1:5175/Virtual_Photography_Studio/';
try {
  for (const width of [1440,390]) {
    const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block',permissions:['clipboard-write','clipboard-read']});
    page.setDefaultTimeout(12000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
    await page.route('**/*',r=>r.request().method()==='GET' && r.request().url().startsWith(base)?r.continue():r.abort());
    await page.goto(base);
    await page.getByText('加入最愛',{exact:true}).first().waitFor();
    await page.evaluate(async()=>{
      const load=p=>import(new URL(p,location.href));
      const {VideoWorkspaceView}=await load('src/components/VideoWorkspace.jsx');
      const {createVideoController}=await load('src/lib/videoWorkspaceController.js');
      const {default:React}=await load('node_modules/.vite/deps/react.js');
      const {default:client}=await load('node_modules/.vite/deps/react-dom_client.js');
      const c=createVideoController();
      await c.setUser(null);
      const canvas=document.createElement('canvas');
      canvas.width=2048;canvas.height=1024;
      canvas.getContext('2d').fillRect(0,0,2048,1024);
      c.open({src:canvas.toDataURL(),width:2048,height:1024});
      window.calls=[];
      async function mock(uid,p){
        window.calls.push(p);
        if(window.fail) throw Error();
        return {usage:{cost:.006,daily:1,monthly:.006},proposals:Array.from({length:p.mode==='ideas'?3:1},(_,i)=>({
          motion:'Walk '+i,camera:'Push in',motionZh:'走路',cameraZh:'推近',analysis:'合成圖片',timeline:'0–1.7 秒｜起步 ／ 固定\n1.7–3.3 秒｜向前走 ／ 推近\n3.3–5 秒｜停下 ／ 固定',reason:'自然',warning:''
        }))};
      }
      function View(){
        const state=React.useSyncExternalStore(c.subscribe,c.getSnapshot);
        return React.createElement(VideoWorkspaceView,{state:{...state,uid:'offline'},controller:{...c,getSnapshot:()=>({...c.getSnapshot(),uid:'offline'})},directorRequest:mock,quotaLoader:async()=>({checkedAt:Date.now()})});
      }
      document.querySelector('#root').hidden=true;
      const div=document.body.appendChild(document.createElement('div'));
      div.className='container video-page';
      client.createRoot(div).render(React.createElement(View));
    });
    const root=page.locator('.video-page:visible .video-workspace').last();
    const button=name=>root.getByRole('button',{name,exact:true}).first();
    const motion=root.locator('#video-settings textarea').first();
    await motion.fill('走');
    await button('✦ 快速優化').click();
    await button('只套動作').click();
    assert.equal(await motion.inputValue(),'Walk 0');
    await root.locator('#video-director').getByText('復原上次套用').click();
    assert.equal(await motion.inputValue(),'走');
    await button('創意提案').click();
    await button('✦ 開始 AI 分析').click();
    await button('C 創意').click();
    await root.getByText('3.3–5 秒｜停下 ／ 固定').waitFor();
    await button('複製').click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'Walk 2\nPush in');
    await button('套用全部').click();
    assert.equal(await motion.inputValue(),'Walk 2');
    assert.deepEqual(await page.evaluate(()=>calls.map(p=>p.images.length)),[0,1]);
    assert.equal(await page.evaluate(async()=>{const i=new Image(); i.src=calls[1].images[0]; await i.decode();return i.width;}),1024);
    await button('影片紀錄').click();
    await button(width===390?'✦ AI 助手':'✦ AI 導演助手').click();
    await button('C 創意').waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if(process.env.DIRECTOR_EVIDENCE) await page.screenshot({path:process.env.DIRECTOR_EVIDENCE+'/director-'+width+'.png',fullPage:true});
    await root.locator('#video-director summary').first().click();
    await root.locator('#video-director textarea').first().fill('changed');
    assert.ok(await button('套用全部').isDisabled());
    await page.evaluate(()=>{window.fail=true;});
    await button('✦ 開始 AI 分析').click();
    await root.getByText(/未自動重送/).waitFor();
    assert.equal(await motion.inputValue(),'changed');
    assert.deepEqual(errors,[]);
    console.log(width,'OK');
    await page.close();
  }
} finally {await browser.close();}
