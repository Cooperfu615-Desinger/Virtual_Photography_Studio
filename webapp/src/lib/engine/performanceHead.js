export const axes={yaw:[-75,-60,-35,-15,0,15,35,60,75],pitch:[-40,-25,0,20,35],roll:[-30,-10,0,10,30]};
export const axesZh={yaw:'水平',pitch:'上下',roll:'側傾'};
export const quick=[
 ['自然端正'],['自然抬頭',0,20],['自然低頭',0,-25],['明顯後仰',0,35],['明顯低頭',0,-40],
 ['微轉',15],['自然轉',35],['明顯側臉',60],['近側臉',75],['臉朝鏡頭'],['轉向畫面外',60],
 ['微歪',0,0,10],['明顯歪',0,0,30],['頭靠近肩膀',0,-25,30],['下巴靠近肩線',35,-25,10],
 ['微轉低頭',15,-25],['微轉抬頭',15,20],['三分之四低頭',35,-25],['三分之四抬頭',35,20],['側臉抬頭',60,20],['轉頭反向側傾',35,0,-10],['越肩回望',75,-25]
].map(([zh,yaw=0,pitch=0,roll=0],i)=>({zh,yaw,pitch,roll,code:'T'+String(i+1).padStart(2,'0'),id:'head-v2-'+(i+1),group:i<5?'基礎':i<11?'轉向':i<15?'肩頸':'複合'}));
export const heads=old=>[...quick,...old.map(o=>({...o,group:'舊設定',zh:o.zh+'（舊設定）'}))];
export const headFields=()=>({});
export function frameSign(locks,action){
  const n=Number(locks.orbitId?.split(':').at(-1));
  if(action?.orientationId?.includes('lying')||[3,7].includes(n)||!n||locks.propId==='selfie-natural-right-arm')return 0;
  return (n>=4&&n<=6?1:-1)*(locks.propId==='selfie-mirror-phone-visible'?-1:1);
}
export const direction=(v,k)=>v===0?'正中':k==='pitch'?v>0?'抬頭':'低頭':v>0?'右':'左';
export function angles(o,s={}){
  return Object.fromEntries(Object.entries(axes).map(([k,steps])=>[k,steps.includes(s[k])?s[k]:o?.[k]||0]));
}
export function headRule(o,s,locks,role,ctx,rule){
  if(o.original)return;
  const a=rule.angles=angles(o,s);
  if(Math.abs(a.yaw)===75 && (Math.abs(a.roll)===30 || Math.abs(a.pitch)>25))rule.note='大角度組合，可能受限';
  if(ctx.action?.orientationId==='lying-prone' && a.pitch===35)rule.reason='趴臥支撐限制後仰';
  if(ctx.action?.ownsHead)rule.reason='由動作決定';
}
export function headText(o,s,rule){
  const {yaw:y,pitch:p,roll:r}=rule.angles||angles(o,s);
  const side=v=>v<0?'left':'right';
  const target=!Object.hasOwn(s,'yaw')&&({T10:'face turned toward the camera',T11:'face turned out of frame',T22:'looking back over her '+side(y)+' shoulder'})[o.code];
  return [target||(y?'head turned '+Math.abs(y)+' degrees to her '+side(y):'head facing forward'),p&&'chin '+(p>0?'lifted ':'lowered ')+Math.abs(p)+' degrees',r&&'head tilted '+Math.abs(r)+' degrees to her '+side(r)].filter(Boolean).join(', ');
}
