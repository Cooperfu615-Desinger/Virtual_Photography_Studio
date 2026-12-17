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
