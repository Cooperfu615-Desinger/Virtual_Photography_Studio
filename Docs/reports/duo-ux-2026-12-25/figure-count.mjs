// 動作與神情需要幾張示意圖。在專案根目錄執行：node Docs/reports/duo-ux-2026-12-25/figure-count.mjs
import {readFileSync} from 'node:fs';import * as Core from '../../projects/duo-v3/core.js';
const code=readFileSync(new URL('../../projects/duo-v3/figure.js',import.meta.url),'utf8'),{thumb}=new Function('Core',code+';return {thumb}')(Core);
const {OPT,FINE,studioOf}=Core,a=OPT.action.length,l=OPT.look.length,draw=new Map();for(const x of OPT.action){const k=thumb(x.id);draw.set(k,[...(draw.get(k)||[]),x.zh])}
const same=[...draw.values()].filter(x=>x.length>1);
let effective=0;for(const x of OPT.action){const seen=new Set;for(const y of OPT.look){const st=studioOf({action:x.id,fine:y.set,lead:'A',position:'',layout:'',source:'',moment:''}).studio;seen.add(JSON.stringify(st))}effective+=seen.size}
const fixed=OPT.action.filter(x=>x.fixed).length,fine=Object.fromEntries(Object.entries(FINE).map(([k,v])=>[v.label,v.options.length])),one=Object.values(fine).reduce((n,x)=>n*(x+1),1);
console.log('動作',a,'（現有',OPT.action.filter(x=>!x.fresh).length,'新增',OPT.action.filter(x=>x.fresh).length,'）神情組合',l,'（現有',OPT.look.filter(x=>!x.fresh).length,'）');
console.log('分開畫：',a+l,'張；動作×神情：',a*l,'張；扣掉動作已決定視線或手部而重複的：',effective,'張');
console.log('再分誰主動：',effective*2,'張；再分左右與前後（固定站位的動作',fixed,'款不分）：動作×神情×主動×站位 =',[...OPT.action].reduce((n,x)=>n+l*2*(x.fixed?1:5),0),'張');
console.log('個別微調選項',fine,'單人組合',one,'；兩人自由微調 × 動作 =',(one*one*a).toLocaleString(),'種');
console.log('目前程式畫出的動作圖：',draw.size,'種不同圖形；完全相同的：',same.length?same.map(x=>x.join('＝')).join('、'):'無');
