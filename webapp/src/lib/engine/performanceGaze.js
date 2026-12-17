import {choice,words,present} from './performanceFields.js';
import {quick,angles} from './performanceHead.js';

const groups=[
 ['自由方向','左上/上/右上/左/正前/右/左下/下/右下','up to her left/upward/up to her right/to her left/straight ahead along her face/to her right/down to her left/downward/down to her right'],
 ['鏡頭','直視鏡頭/鏡頭旁/鏡頭上方/鏡頭下方/側眼看鏡頭/抬眼看鏡頭/垂眼看鏡頭/剛注意到鏡頭/回眸','into the camera/beside the lens/above the lens/below the lens/sideways at the lens/up at the camera/down at the camera/just noticing the camera/back at the camera'],
 ['環境','遠方/地面/天空/窗外/畫面外/附近物件/自己倒影/光源方向','into the distance/at the ground/skyward/out the window/out of frame/at a nearby detail/at her reflection/toward the light'],
 ['自身','手/指尖/服裝/飾品/腳邊/耳環倒影','at her hand/at her fingertips/at her clothes/at her jewelry/near her feet/at her reflected earring'],
 ['道具','手機螢幕/書頁/花/飲品/相機螢幕/觀景窗/手持鏡','at the phone display/at the open pages/at the flowers/at her drink/at the camera display/through the viewfinder/into the hand mirror'],
 ['雙人','對方/對方眼睛/對方臉/對方手/對方道具/共同方向/避開視線','at the other woman/into the other woman’s eyes/at the other woman’s face/at the other woman’s hand/at the other woman’s prop/in the same direction as her companion/away from her companion']
];
const targets=groups.flatMap(([group,names,en],i)=>names.split('/').map((zh,j)=>({
  id:'look-v2-'+i+'-'+j,group,zh,en:en.split('/')[j],code:'UVWXYZ'[i]+'0'+(j+1),
  eye:i===0?[j%3-1,Math.floor(j/3)-1]:null
})));
export const gazes=old=>[...targets,...old];
export const pairs=['自然看鏡頭','低頭抬眼','抬頭垂眼','側臉回看','歪頭看鏡頭','低頭沉思','抬頭遠望','側臉遠望','越肩回眸','不經意一瞥'].map((zh,i)=>({
  zh,head:{id:quick[[0,2,1,7,11,2,1,7,21,5][i]].id},
  gaze:{id:targets[[9,14,15,13,9,7,18,18,17,3][i]].id,...i===9?{focus:'brief glance'}:{}}
}));
export function gazeFields(o){
  const f={
    focus:choice('注視方式','自然/專注/輕柔/短暫一瞥/失焦放空','natural gaze/focused gaze/soft gaze/brief glance/unfocused gaze'),
    coupling:choice('頭眼配合','自然配合/獨立控制/跟隨頭部','auto/independent/follow')
  };
  if(o.eye){
    f.offset=choice('偏移','輕微/自然/明顯','slightly/naturally/distinctly');
    f.distance=choice('距離','自然/近/中/遠/無明確焦點','natural distance/near focus/middle distance/far focus/without clear focus');
  }
  return f;
}
export function gazeRule(o,s,locks,role,context,rule){
  const c=o.code;
  const own=locks.performance?.[role];
  if(c.startsWith('Z')){
    if(role==='single')rule.reason='限雙人拍攝';
    else if(c==='Z05'&&!present(locks.performance?.[role==='A'?'B':'A']?.prop?.id))rule.reason='對方沒有道具';
  }
  const mirror=locks.propId==='selfie-mirror-phone-visible'||/mirror|鏡/.test(locks.locationId);
  if(c==='W04'&&!/window|窗/.test(locks.locationId))rule.note='場景窗戶未確認';
  if(c==='W07'&&!mirror)rule.note='需要反射條件';
  if(c==='X06'&&(!mirror||!['left','right'].some(k=>present(locks.jewelry?.[role]?.[k]?.id))))rule.reason='需佩戴耳環並有倒影';
  if(c==='X04'&&!['neck1','neck2','neck3','waist','belt','body'].some(k=>present(locks.jewelry?.[role]?.[k]?.id)))rule.reason='缺少可直視的飾品';
  const h=own?.head||{};
  const a=angles(quick.find(q=>q.id===h.id),h);
  const scale=({slightly:.45,distinctly:1.3})[s.offset]||1;
  rule.eye=s.coupling==='follow'?[0,0]:o.eye?o.eye.map(v=>v*scale):c.startsWith('V')||c==='L01'?[-Math.sign(a.yaw),Math.sign(a.pitch)]:[0,0];
  if(c.startsWith('V')&&Math.abs(a.yaw)>=60)rule.note='大角度回看可能受限';
  if(s.focus==='unfocused gaze'&&!o.eye)rule.note='明確目標優先，暫停放空';
  if(context.action?.ownsHead)rule.reason='由動作決定';
}
export function gazeTargetRule(o,prop,s,rule){
  if(o?.group!=='道具')return;
  const valid={Y01:['C04','L10','L14'],Y02:['E02','E03','E07','L12'],Y03:['F'],Y04:['A'],Y05:['D03','D04','D05','L06'],Y06:['D02','D03','D05','L06'],Y07:['H05']};
  if(!prop||!valid[o.code].some(v=>v===prop.type||v===prop.code)||s.open==='closed'||s.use==='behind her back')rule.reason='目標道具目前不可見';
}
export function gazeText(o,s){
  if(o.manualOnly)return o.en;
  const f=gazeFields(o);
  delete f.coupling;
  if(!o.eye&&s.focus==='unfocused gaze')delete f.focus;
  if(s.focus==='unfocused gaze')delete f.distance;
  if(s.focus==='focused gaze'&&s.distance==='without clear focus')delete f.distance;
  return [s.coupling==='follow'?'eyes aligned with the head':'eyes looking '+o.en,...words(f,s)].join(', ');
}
