const test = require('node:test');
const assert = require('node:assert/strict');
const d = require('../src/videoDirector');
test('every active video workflow has an explicit profile', () => {
  assert.deepEqual(Object.keys(d.profiles).sort(), Object.keys(require('../src/videoModels.json').models).sort());
  for (const key of Object.keys(d.profiles)) assert.ok(d.profile(key).length > 40);
  assert.throws(() => d.profile('constructor'));
});
const p = {modelKey:'wan3',duration:5,mode:'text',images:[],motion:'walk',camera:'',note:'',settings:'',style:'自動判斷',keep:[],intent:'自然優化',movement:'自然',cameraSpeed:'固定'};
test('server controls model, schema, restrictions and budgets',()=>{
  const {body,reserve}=d.prepare({...p,model:'other',secret:'hidden'});
  assert.equal(body.store,false);
  assert.equal(body.model,'gpt-5.4-mini');
  assert.ok(!JSON.stringify(body).includes('hidden') && reserve>d.cost(0,1200));
  for (const patch of [{images:['https://example.com'],mode:'both'},{duration:0},{motion:''},{mode:'image'},{keep:['other']}]) assert.throws(()=>d.prepare({...p,...patch}));
  assert.equal(d.prepare({...p,mode:'ideas'}).count,3);
  assert.throws(()=>d.parse({status:'incomplete'},1));
  assert.throws(()=>d.parse({status:'completed',output:[{type:'message',content:[{type:'refusal'}]}]},1));
});
function fake() {
  const records=new Map();
  const collection=k=>({doc:id=>({path:k+id,collection:s=>collection(k+id+s)})});
  return {records,collection,runTransaction:fn=>fn({get:ref=>({data:()=>records.get(ref.path)}),set:(ref,data)=>records.set(ref.path,data)})};
}
test('reserve before call, deduplicate, settle, block daily and monthly overage',async()=>{
  const db=fake();
  const q=(id,n,end)=>d.quota(db,'u',id,n,end,100);
  await q('1',100);
  assert.equal(await q('2',1),'already-exists');
  assert.equal((await q('1',100,{amount:10,status:'complete'})).monthly,.00001);
  assert.equal(await q('1',1),'already-exists');
  assert.equal(await q('2',10000000),'resource-exhausted');
  for(let i=2;i<=50;i++){await q(String(i),1);await q(String(i),1,{amount:1,status:'complete'});}
  assert.equal(await q('51',1),'resource-exhausted');
});
test('timeout retains reservation, no prompt or key stored, no retry',async()=>{
  let calls=0;
  const db=fake(), args={db,uid:'u',key:'private',data:{...p,requestId:'a'.repeat(36),expectedUid:'u'},send:()=>{calls++;throw Error();},Fail:Error};
  await assert.rejects(d.direct({...args,uid:'other'}));
  await assert.rejects(d.direct(args));
  await assert.rejects(d.direct(args));
  assert.equal(calls,1);
  assert.ok(db.records.get('directorUsageu').used>0);
  assert.doesNotMatch(JSON.stringify([...db.records]),/walk|private/);
});
test('real request shape accepts first + last PNG only on supported profiles and settles cached usage',async()=>{
  const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const data={...p,modelKey:'kling45',mode:'both',images:[png,png],expectedUid:'a',requestId:'1'.repeat(36)};
  assert.throws(()=>d.prepare({...data,modelKey:'wan3'}));
  assert.throws(()=>d.prepare({...data,images:[png,png,png]}));
  const db=fake();
  const send=async(url,opts)=>{
    const body=JSON.parse(opts.body);
    assert.equal(url,'https://api.openai.com/v1/responses');
    assert.equal(body.input[0].content.length,3);
    assert.equal(body.input[0].content[2].detail,'high');
    const item={motion:'Walk',camera:'Push',motionZh:'走',cameraZh:'推近',reason:'動作',warning:'',timeline:timeline(),analysis:'首尾呼應'};
    return {ok:true,json:async()=>({status:'completed',usage:{input_tokens:2000,input_tokens_details:{cached_tokens:1000},output_tokens:100},
      output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({proposals:[item]})}]}]})};
  };
  const res=await d.direct({db,uid:'a',key:'fake',data,send,Fail:Error});
  assert.equal(res.usage.cost,.001275);
  assert.equal(res.proposals[0].motion,'Walk');
  assert.doesNotMatch(JSON.stringify([...db.records]),/base64|Walk/);
});

test('cold and warm callable checks auth before initializing Admin and reserves before inference', async t => {
  const { getApps, deleteApp } = require('firebase-admin/app');
  const { Firestore } = require('firebase-admin/firestore');
  process.env.OPENAI_API_KEY='test-only';
  process.env.ALLOWED_FIREBASE_EMAILS='tester@example.com';
  const fn=require('../index').openAIVideoDirector;
  const uid='test', auth={uid,token:{email:'tester@example.com'}};
  const data={...p,expectedUid:uid,requestId:'a'.repeat(36)};
  const send=t.mock.method(global,'fetch',async()=>{throw Error('unexpected network');});
  const transaction=t.mock.method(Firestore.prototype,'runTransaction',async()=>{throw Error('offline');});
  await assert.rejects(fn.run({data}),{code:'unauthenticated'});
  await assert.rejects(fn.run({data,auth:{uid,token:{email:'other@example.com'}}}),{code:'permission-denied'});
  assert.equal(getApps().length,0);
  for(let i=0;i<2;i++) {
    await assert.rejects(fn.run({auth,data}),e=>e.details?.status==='reservation');
    assert.equal(getApps().length,1);
  }
  assert.equal(transaction.mock.callCount(),2);
  assert.equal(send.mock.callCount(),0);
  await deleteApp(getApps()[0]);
});

function timeline() {
  return Object.fromEntries(['0–1.7 秒','1.7–3.3 秒','3.3–5 秒'].map(k=>[k,{action:'向前走',camera:'固定'}]));
}
test('segment coverage, localized fields and distinct proposals are enforced',()=>{
  const item={motion:'Walk',camera:'Push',motionZh:'走',cameraZh:'推近',reason:'動作',warning:'',timeline:timeline(),analysis:'首尾呼應'};
  const result=proposals=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({proposals})}]}]});
  assert.equal(d.parse(result([item]),1,5)[0].timeline.split('\n').length,3);
  for (const patch of [{timeline:'0-5s'},{timeline:{}},{reason:'Keep clear'},{analysis:'No image'},{warning:'Avoid contact'},{camera:'固定'}]) {
    assert.throws(()=>d.parse(result([{...item,...patch}]),1,5));
  }
  assert.throws(()=>d.parse(result([item,item,item]),3,5));
  for(const duration of [2,5,10,30]){
    const keys=Object.keys(d.prepare({...p,duration}).body.text.format.schema.properties.proposals.items.properties.timeline.properties);
    assert.ok(keys[0].startsWith('0–') && keys.at(-1).endsWith('–'+duration+' 秒'));
  }
});
test('workflow bindings control visual claims without unsupported node tags',()=>{
  const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  for (const [modelKey,m] of Object.entries(require('../src/videoModels.json').models)) {
    const build=(images,cfg={})=>d.prepare({...p,modelKey,mode:'both',images,settings:JSON.stringify(cfg)}).body.instructions;
    assert.match(build([png]),m.referenceImage?/visual reference only/:/opening frame/);
    assert.doesNotMatch(build([png]),/@Image/);
    if (m.endFrame) {
      assert.match(build([png,png]),/visible endpoint/);
      assert.match(build([png],{endFrame:true}),/not supplied/);
    } else assert.throws(()=>build([png,png]));
    if (['minimaxH3','seedance25'].includes(modelKey)) assert.match(build([png],{hasReferenceVideo:true}),/video not visible/);
    else assert.throws(()=>build([png],{hasReferenceVideo:true}));
  }
});
