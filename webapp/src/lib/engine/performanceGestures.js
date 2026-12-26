import { gesturePhrase } from './gesturePhrases.js';
import {choice,hand,strength,words,usedHand,present} from './performanceFields.js';
import {gestureFitsAction} from './gazeGesture.js';

// One row per reviewed concept. Variants share a base card and a stable key.
const groups=[
 ['自然','雙手自然垂放/單手扶腰/雙手扶腰/交叉抱胸/握另一側手腕/扶另一側手肘/單手插口袋/拇指勾口袋',
 'hanging loosely at her sides/resting on her waist/resting on her waist with elbows out/folded across her chest/holding the opposite wrist/supporting the opposite elbow/slipped into a pocket/thumb hooked over a pocket edge'],
 ['臉部','食指輕觸下唇/指尖碰嘴角/食指示意安靜/指尖碰臉頰/手背貼臉頰/遮半邊臉/碰鼻尖/遮單眼/單手托腮/雙手托腮',
 'index finger at her lower lip/fingertip at the corner of her mouth/index finger upright against her lips in a hush gesture/fingertips at her cheek/back of the hand against her cheek/covering half her face/touching the tip of her nose/shielding one eye/cupping her cheek/cradling her cheeks'],
 ['頭髮與頸部','繞髮尾/輕撫後頸/撩起後頸長髮/整理瀏海/雙手整理頭髮/撥髮至單側/收攏頭髮準備綁起',
 'twirling a lock of hair/stroking her nape/lifting long hair off her nape/smoothing her fringe/arranging her hair/sweeping her hair to one side/gathering her hair for a ponytail'],
 ['俏皮','單手 V/雙手 V/OK/比讚/揮手/握拳加油/雙指指臉頰/飛吻/勾指/雙手貓爪',
 'making a V sign/making matching V signs/forming an OK circle/giving a thumbs up/waving/raised in a cheering fist/index fingers pointing at her cheeks/blowing a kiss/beckoning with a curled finger/curled like cat paws'],
 ['時尚','遮陽/前臂橫額/張指遮臉/雙手框景/指尖伸向鏡頭/搭對側肩/舉高手腕交疊/伸手邀請牽手',
 'shading her eyes/forearm across her brow/covering her face with spread fingers/framing the view/reaching fingertips toward the lens/resting on the opposite shoulder/raised above her head with wrists crossed/offered toward the viewer'],
 ['服裝','整理衣領/雙手握外套領口/整理對側袖口/握拉鍊頭/輕捏裙側/雙手抓連帽抽繩/整理上衣下擺/整理肩帶',
 'straightening the collar/grasping the jacket lapels/adjusting the opposite cuff/holding the zipper pull/pinching the side of the skirt/holding the hoodie drawstrings/smoothing the top hem/adjusting a shoulder strap'],
 ['飾品','觸耳環/整理耳環/握項鍊墜飾/拉鍊身/觸頸圈/扶眼鏡/整理腰帶扣環/勾腰鍊/握褲鍊/觸身體鍊',
 'lightly touching the earring/adjusting the earring/holding the pendant/drawing the necklace chain outward/touching the choker/steadying the glasses/adjusting the belt buckle/lightly hooking the waist chain/holding the pants chain/touching the body chain'],
 ['姿勢專用','仰躺疊手腹部/仰躺輕遮雙眼/側躺上手沿身/側躺上手觸臉/趴臥下巴靠交疊手背/趴臥單手托腮另一手前伸',
 'stacked over her abdomen/resting lightly over her eyes/upper hand along her side/upper hand at her cheek/stacked under her chin/one supporting her cheek and the other reaching forward']
];
const both='A01 A03 A04 A05 A06 B10 C05 C07 D02 D07 D10 E04 E07 F02 F03 F06 H01 H02 H05 H06'.split(' ');
const variants={A03:'A02',B02:'B01',B10:'B09',D02:'D01',G02:'G01'};
export const concepts=groups.flatMap(([group,zh,en],i)=>zh.split('/').map((name,j)=>{
  const code=String.fromCharCode(65+i)+String(j+1).padStart(2,'0');
  return {id:code==='H05'?'gesture-prone-chin-hands':'gesture-v2-'+code.toLowerCase(),code,group,zh:name,en:en.split('/')[j],
    art:variants[code]||code,scope:i===7?['lying-supine','lying-side','lying-prone'][Math.floor(j/2)]:'general'};
}));
export function gestures(old){
  return old.map(o=>o.id==='gesture-prone-chin-hands'?{...o,code:'H05'}:o).concat(concepts.filter(o=>o.code!=='H05'));
}
// Reviewed single-hand variants omit the free-arm clause. Original English
// stays in the classic renderer when no hand detail or companion is chosen.
const jointHand={
  'gesture-tuck-hair':'tucking a strand of hair behind her ear',
  'gesture-prone-tuck-hair':'brushing back a strand of hair',
  'gesture-legacy-finger-heart':'making a finger heart with thumb and index finger crossed near their tips',
  'gesture-legacy-open-palm':'extended forward with open palm facing outward and fingers spread',
  'gesture-legacy-support-chin':'supporting her chin with fingertips beneath the jaw',
  'gesture-collarbone':'resting on her collarbone'
};
export const independentHand=o=>!!jointHand[o.id];
export function gestureFields(o,s) {
  const c=o.code;
  const defs={};
  if(c==='F01') defs.count=choice('手數','單手/雙手','one/both');
  if(!both.includes(c)&&s.count!=='both'&&(!o.original||independentHand(o))) defs.hand=hand;
  if(o.original && !defs.hand) return defs;
  defs.strength=strength;
  if(/^(B0[124]|G0[15])/.test(c)) defs.touch=choice('接觸','靠近/輕觸/貼合','hovering close/light contact/firm contact');
  if(['A02','A03'].includes(c)) defs.place=choice('位置','腰/髖','waist/hip');
  if(c==='B05') defs.cheekSide=choice('貼臉方式','手背/掌心','back/palm');
  if(c==='A05') defs.wrist=choice('握腕位置','身前/身後','in front/behind her back');
  if(['A07','A08'].includes(c)) defs.pocket=choice('口袋','褲袋/外套','trouser pocket/jacket pocket');
  if(/^C0[1367]/.test(c)) {
    defs.bundle=choice('髮量','一小束/整束','a narrow strand/a full lock');
    defs.hair=choice('位置','臉側/肩側/胸前','beside her cheek/at her shoulder/in front of her chest');
  }
  if(/^D0[12]/.test(c)||o.id.includes('heart')) {
    defs.placeSign=choice('位置','臉旁/胸前/頭頂','by her face/at chest level/above her head');
    defs.palm=choice('方向','掌心/手背','palm forward/back of hand forward');
  }
  if(['E05','E08'].includes(c)) defs.depth=choice('前景','自然/靠近/強烈前景','natural reach/near the lens/dominant in the foreground');
  if(['E03','B06','B08'].includes(c)) defs.cover=choice('遮擋','避開五官/局部/單眼/指縫','features clear/partial cover/one eye covered/eyes visible between fingers');
  if(/^G0[345]/.test(c)){
    defs.layer=choice('頸部','第一層/第二層/第三層','neck1/neck2/neck3');
    if(c!=='G05') defs.grip=choice('方式','輕捏/提起','gently pinched/lifted');
  }
  return defs;
}
export function gestureRule(o,s,locks,role,context,rule){
  const c=o.code;
  const id=k=>locks[k+(role==='single'?'':role)+'Id'];
  const j=locks.jewelry?.[role]||{};
  rule.both=both.includes(c)||c==='F01'&&s.count==='both'||o.original&&/雙|另一|左臂|手臂/.test(o.zh);
  if(/^B0[123]|bite-|teeth/.test(c+o.id)) rule.contact='mouth';
  if(c==='E03'||c==='B08') rule.contact='eyes';
  if(c==='B09'||c==='B10') rule.contact='chin';
  if(s.touch==='hovering close') delete rule.contact;
  if(!o.original && role==='single'&&!gestureFitsAction(o,context.action)) rule.reason='需要相容的自由手姿勢';
  function need(ids,pattern){
    const values=ids.filter(present);
    if(values.some(v=>!pattern||pattern.test(v))) return;
    if(ids.some(v=>!v||v==='random')) rule.note='穿搭尚未確認';
    else rule.reason='缺少可接觸的穿搭目標';
  }
  const required={pants:['pants'],upperGarment:['top','dress'],topHem:['top'],bottom:['pants','skirt'],outerwear:['outerwear'],eyewear:['eyewear']};
  if(o.meta?.requiresWardrobeRole&&required[o.meta.requiresWardrobeRole])need(required[o.meta.requiresWardrobeRole].map(id));
  if(['G01','G02'].includes(c)) {
    const sides=['left','right'].filter(k=>present(j[k]?.id??id('earrings')));
    if(!sides.length) need(['left','right'].map(k=>j[k]?.id??id('earrings')));
    if(sides.length===1){
      rule.side=sides[0];
      if(s.hand && s.hand!==rule.side) rule.reason='另一側未佩戴耳環';
    }
  }
  if(/^G0[345]/.test(c)){
    const slots=s.layer?[s.layer]:['neck1','neck2','neck3'];
    const pattern={G03:/pendant|墜|lock|cherries|char[m]|cross/,G04:/chain|鏈|鍊|necklace/,G05:/choker|頸圈/}[c];
    const available=slots.filter(k=>pattern.test(j[k]?.id||''));
    rule.layer=available[0];
    if(!rule.layer) need([j.neck1||s.layer?'none':id('neckAccessory')],pattern);
  }
  if(c==='G06') need([id('eyewear')]);
  const slot={G07:'belt',G08:'waist',G09:'pants',G10:'body'}[c];
  if(slot) need([j[slot]?.id||'none']);
  if(/^A0[78]/.test(c)) need(s.pocket?[id(s.pocket==='jacket pocket'?'outerwear':'pants')]:[id('outerwear'),id('pants')]);
  if(/^C0[1367]/.test(c)&&/短髮|短捲|pixie|buzz/.test(id('hairstyle'))) rule.reason='需要較長的頭髮';
  if(c.startsWith('F')){
    const pieces={F02:['outerwear'],F05:['skirt','dress'],F07:['top'],F08:['top','dress']}[c]||['top','dress','outerwear'];
    const pattern={F01:/領|collar|shirt|lapel/,F02:/領|襟|lapel|coat|jacket|blazer|西裝/,F03:/長袖|袖口|sleeve|cuff/,F04:/zip|拉鍊|拉鏈/,F06:/hood|帽/,F08:/肩帶|吊帶|strap|細肩/}[c];
    need(pieces.map(k=>{
      const key=k+(role==='single'?'':role)+'Id';
      const entry=context.controls?.find(x=>x.key===key)?.options.find(x=>x.id===id(k));
      return entry&&present(entry.id)?[entry.id,entry.en,JSON.stringify(entry.meta?.garmentStructure)].join(' '):id(k);
    }),pattern);
  }
}
export function selectedGesturePhrase(o, s, rule) {
  const defs = gestureFields(o, s);
  // A saved selection can outlive its field options. Only interpolate known choices.
  const details = {};
  for (const [key, [, options]] of Object.entries(defs)) {
    if (options.some(([, value]) => s[key] === value)) details[key] = s[key];
  }
  return gesturePhrase(o.code, details, s.used, rule);
}

export function gestureText(o, s, rule) {
  const phrase = selectedGesturePhrase(o, s, rule);
  if (phrase) return phrase;

  const defs = gestureFields(o, s);
  let en = jointHand[o.id] || o.en;
  if (s.place === 'hip') en = en.replace('waist', 'hip');
  delete defs.place;
  return [usedHand(s) + ' ' + en, ...words(defs, s)].join(', ');
}
