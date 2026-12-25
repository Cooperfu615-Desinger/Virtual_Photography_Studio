// 完整穿搭：欄位、分類與可選內容都取自正式版。w 只記有選的項目，鍵是正式設定名稱（@ 代表人物 A 或 B）。
import {getLockControls} from '../../../webapp/src/lib/engine.js';
import {available,garment} from '../../../webapp/src/features/visualAtlas/wardrobe.js';
const controls=getLockControls(),control=k=>controls.find(c=>c.key===k.replace('@','A'));
const NONE=o=>o.zh==='全無'||o.id==='none'||o.random||o.id==='random'||!o.id;
// 示範草圖不放貼身、情趣與學生制服類；正式版照舊。
const SKIP=/束縛|乳膠|內衣|內褲|兔女郎|女高生|水手服|比基尼|浴巾|膠帶|束帶|胸罩|睡衣|胸貼|丁字褲|三角褲|真理褲|泳裝|兔耳吊帶/;
const TOPS=[['襯衫',/襯衫/],['針織',/針織|毛衣/],['背心',/背心|細肩|掛脖|平口/],['T 恤與帽T',/T 恤|帽T|jersey|短袖上衣|長袖上衣/]];
let skipped=0;
const items=kind=>control(kind+'@Id').options.filter(o=>!NONE(o)&&available(kind,o)).filter(o=>!SKIP.test(o.zh)||(skipped++,false)).map(o=>{const g=garment(kind,o).group;return {id:o.id,kind,group:kind==='top'?TOPS.find(([,re])=>re.test(o.zh))?.[0]||'其他':kind==='pants'?'褲裝':kind==='skirt'?'裙裝':g,zh:o.zh.replace(/^(套裝|連身)：((短版|長版)｜)?/,'')}});
const COLOR='顏色';
export const SLOTS=[
 ['special','整套造型','衣服',['specialOutfit'],{'completeLookPalette@Id':'色系'}],
 ['preset','套裝','衣服',['outfitPreset'],{'outfitPreset@PrimaryColorId':COLOR,'outfitPreset@ContrastColorId':'對比色','outfitPreset@LockedPaletteId':'細節配色'}],
 ['dress','洋裝','衣服',['dress'],{'dress@ColorId':COLOR}],
 ['top','上身','衣服',['top'],{'top@ColorId':COLOR,'top@PatternId':'圖案','topFit@Id':'版型','topStyling@Id':'穿法','topBottomPalette@Id':'上下身配色'}],
 ['bottom','下身','衣服',['pants','skirt'],{'bottom@ColorId':COLOR,'bottom@PatternId':'圖案','bottomFit@Id':'版型','bottomRise@Id':'腰線','topBottomPalette@Id':'上下身配色'}],
 ['outerwear','外套','衣服',['outerwear'],{'outerwear@ColorId':COLOR,'outerwear@PatternId':'圖案','outerwear@FitId':'版型','outerwear@OpeningId':'開合','outerwear@StylingId':'穿法'}],
 ['legwear','襪子','衣服',['legwear'],{'legwear@ColorId':COLOR}],
 ['shoes','鞋子','衣服',['shoes'],{'shoes@ColorId':COLOR}],
 ['head','頭飾','配件',['headAccessory'],{'headAccessory@ColorId':COLOR}],
 ['eyewear','眼鏡','配件',['eyewear'],{'eyewear@ColorId':COLOR,'eyewear@PlacementId':'戴法'}],
 ['ears','耳環','配件',['earrings'],{}],['neck','頸部','配件',['neckAccessory'],{}],['waist','腰部','配件',['waistAccessory'],{}],
 ['phones','耳機','配件',['headphones'],{'headphones@ColorId':COLOR}],['mask','口罩','配件',['faceCovering'],{'faceCovering@ColorId':COLOR}],
].map(([id,zh,group,kinds,details])=>({id,zh,group,kinds,items:kinds.flatMap(items),details:Object.entries(details).map(([key,zh])=>({key,zh,color:zh===COLOR||zh==='對比色',options:control(key).options.filter(o=>!NONE(o)).map(o=>({id:o.id,zh:o.zh,pair:o.topColor&&[o.topColor.hex,o.bottomColor.hex]}))}))}));
export const SKIPPED=skipped;
export const slot=id=>SLOTS.find(s=>s.id===id);
const ITEM=new Map(SLOTS.flatMap(s=>s.items.map(o=>[o.id,o])));export const item=id=>ITEM.get(id);
export const worn=(w,s)=>{const k=slot(s).kinds.find(k=>w[k+'@Id']);return k?item(w[k+'@Id']):null};
const keysOf=s=>[...slot(s).kinds.map(k=>k+'@Id'),...slot(s).details.map(d=>d.key)],drop=(w,...ids)=>{const n={...w};for(const id of ids)for(const k of keysOf(id))delete n[k];return n};
export const MAINS=['special','preset','dress','top','bottom'];
// 哪些細節真的會改變 Prompt：打包時逐一跑正式引擎得出，沒有作用的不顯示。
let EFFECT=null;export const setEffect=e=>{EFFECT=e};
export const details=(s,id)=>slot(s).details.filter(d=>!EFFECT||EFFECT[id]?.includes(d.key));
export function put(w,s,id){
 const o=item(id);let n={...w};
 if(s==='special')n=w['specialOutfit@Id']?{...w}:{};
 else if(MAINS.includes(s)){n=drop(n,'special',...(s==='preset'?['dress','top','bottom']:s==='dress'?['preset','top','bottom']:['preset','dress']));for(const k of slot(s).kinds)delete n[k+'@Id']}
 n[o.kind+'@Id']=id;const ok=details(s,id).map(d=>d.key);
 for(const d of slot(s).details)if(!ok.includes(d.key)&&d.key!=='topBottomPalette@Id')delete n[d.key];
 return n;
}
export const take=(w,s)=>{const n=drop(w,s),pal=w['topBottomPalette@Id'];if(pal&&(s==='top'&&worn(w,'bottom')||s==='bottom'&&worn(w,'top')))n['topBottomPalette@Id']=pal;return n};
export function detail(w,key,value){
 const n={...w};if(value)n[key]=value;else delete n[key];
 if(value&&key==='topBottomPalette@Id'){delete n['top@ColorId'];delete n['bottom@ColorId']}
 if(value&&['top@ColorId','bottom@ColorId'].includes(key))delete n['topBottomPalette@Id'];
 return n;
}
const MAINCOLOR={preset:'outfitPreset@PrimaryColorId',dress:'dress@ColorId',top:'top@ColorId',bottom:'bottom@ColorId'};
export const mains=w=>MAINS.filter(s=>worn(w,s));
export const paintable=w=>{const m=mains(w);return m.length>0&&m.every(s=>MAINCOLOR[s]&&details(s,worn(w,s).id).some(d=>d.key===MAINCOLOR[s]))};
export const paint=(w,c)=>mains(w).reduce((n,s)=>detail(n,MAINCOLOR[s],c),w);
export const colorOf=w=>{const s=mains(w)[0];return s&&MAINCOLOR[s]?w[MAINCOLOR[s]]||'':''};
const any=a=>a[Math.floor(Math.random()*a.length)];
// 抽一整身：主要衣服必有，鞋子必有，其他單品按常見程度加入，避免每次都掛滿配件。
export function random(needColor=false){
 for(;;){
  const r=Math.random();let w={};const add=s=>{w=put(w,s,any(slot(s).items).id)};
  if(r<.2&&!needColor){add('special');return w}
  if(r<.42)add('preset');else if(r<.62)add('dress');else{add('top');add('bottom')}
  if(needColor&&!paintable(w))continue;
  add('shoes');if(Math.random()<.3)add('outerwear');if(Math.random()<.3)add('legwear');
  for(const [s,p] of [['ears',.35],['neck',.25],['head',.12],['eyewear',.12],['waist',.1]])if(Math.random()<p)add(s);
  if(!needColor)for(const s of mains(w)){const d=details(s,worn(w,s).id).find(d=>d.key===MAINCOLOR[s]);if(d&&Math.random()<.6)w=detail(w,d.key,any(['black','white','off-white','beige','light-grey','light-blue','dark-blue','pink','burgundy','dark-green','light-brown']))}
  return w;
 }
}
export const locks=(w,r)=>Object.fromEntries(Object.entries(w).map(([k,v])=>[k.replace('@',r),v]));
