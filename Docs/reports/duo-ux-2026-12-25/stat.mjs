// 量測目前雙人模式「隨機生成」實際抽到什麼。在專案根目錄執行：node Docs/reports/duo-ux-2026-12-25/stat.mjs
const e=await import('../../../webapp/src/lib/engine.js'),{actions}=await import('../../../webapp/src/lib/engine/duoActions.js');
const N=600,base={...e.createEmptyLocks(),subjectCount:'2'},keys=['五官相同','體態相同','五官或體態相同','從背後或側後方拍','只拍到臉','只拍到臉，卻抽到蹲、坐、躺、走','從背後拍，卻抽到看鏡頭','上面兩種矛盾任一','抽到性感類情境','抽到 116 款雙人動作'],hit=Object.fromEntries(keys.map(k=>[k,0]));
const same=(s,k)=>s[k+'AId']&&s[k+'AId']===s[k+'BId']&&!/全無|none/.test(s[k+'AId']);
for(let i=0;i<N;i++){const s=e.generatePrompts(1,base,[],{random:e.createSeededRandom('odds-'+i)})[0].selection,face=same(s,'facialFeatures'),body=same(s,'bodyType'),back=/背面|左後|右後/.test(s.orbitId),close=/intimate-facial|portrait-headshot/.test(s.framingId),a=close&&['low-crouching','reclining','walking','seated'].includes(s.duoPoseBaseId),b=back&&/direct|camera/.test(s.duoExpressionId);
 [face,body,face||body,back,close,a,b,a||b,/sensual|erotic/.test(s.duoPoseId),!!s.duoStudio?.action].forEach((v,j)=>{if(v)hit[keys[j]]++})}
for(const k of keys)console.log(k,Math.round(hit[k]/N*100)+'%');console.log('組數',N,'雙人動作',actions.length);
// 一人套裝、一人單品時，單品指定的顏色有沒有寫進 Prompt。
const list=k=>e.getLockControls().find(c=>c.key===k).options,id=(k,re)=>list(k).find(o=>re.test(o.zh)).id;
for(const [zh,x] of [['洋裝',{dressBId:id('dressBId',/針織長/),dressBColorId:'burgundy'}],['上衣',{topBId:id('topBId',/^短袖上衣/),topBColorId:'burgundy',pantsBId:id('pantsBId',/直筒牛仔/)}]])for(const [who,y] of [['人物 1 穿套裝',{outfitPresetAId:id('outfitPresetAId',/西裝長褲/)}],['人物 1 穿洋裝',{dressAId:id('dressAId',/針織長/)}]]){const t=e.generatePrompts(1,{...base,...x,...y},[],{random:e.createSeededRandom('c')})[0].grokPrompt.split('Woman 2:')[1];console.log(who+'，人物 2 '+zh+'指定酒紅：',/burgundy/i.test(t.split('\n\n')[0])?'有寫進 Prompt':'顏色消失')}
// 人物稱呼：人物段落寫 first woman，動作段落寫 Woman 1。
const p=(await import('../../../webapp/src/lib/page1PromptOutputs.js')).buildPage1GenerationPromptCards(e.generatePrompts(1,{...base,duoStudio:{action:'link'}},[],{writingVersions:true,random:e.createSeededRandom('n')})[0]);
for(const c of p)console.log(c.title,'稱呼',/first woman/i.test(c.value)&&/Woman 1/.test(c.value)?'不一致':'一致');
