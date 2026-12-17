import {axes,direction} from './performanceHead.js';

export const angleLabel=(k,v)=>direction(v,k)+' '+Math.abs(v)+'°';
// Atlas reference is a front-facing portrait. Convert once at selection.
export const headCards=[
  ...axes.yaw.map(y=>[y,0,0]),
  ...[35,20,0,-25,-40].map(p=>[0,p,0]),
  ...[-10,10,-30,30].map(r=>[0,0,r]),
  [0,0,0,1,'自然看鏡頭'],[0,-25,0,5,'低頭抬眼'],[0,20,0,6,'抬頭垂眼'],
  [35,0,0,4,'側臉回看'],[0,0,30,1,'歪頭看鏡頭'],[0,-25,0,10,'低頭沉思'],
  [-15,20,0,11,'抬頭遠望'],[35,0,0,1,'越肩回眸'],[15,0,0,13,'不經意一瞥']
].map(([y,p,r,eye,zh],i)=>({
  code:'ABD'[Math.floor(i/9)]+'0'+(1+i%9),eye,zh,axis:i<9?'yaw':i<14?'pitch':'roll',
  pose:sign=>({yaw:y*sign||0,pitch:p,roll:r*sign||0})
}));
export function referenceFor(head,a,sign){
  if(!a)return '';
  const factor=sign||-1;
  const exact=headCards.find(c=>c.code===head.reference);
  if(exact&&Object.entries(exact.pose(factor)).every(([k,v])=>a[k]===v))return exact.code;
  const weights={yaw:Math.abs(a.yaw)/75,pitch:Math.abs(a.pitch)/40,roll:Math.abs(a.roll)/30};
  const key=Object.keys(weights).sort((x,y)=>weights[y]-weights[x])[0];
  return headCards.find(c=>c.axis===key&&c.pose(factor)[key]===a[key])?.code;
}
