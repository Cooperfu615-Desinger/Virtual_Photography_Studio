import {choice,hand,words,usedHand,present} from './performanceFields.js';
import {phoneCaptureStatus,isPhoneProp} from './phoneCapture.js';

const families=[
 ['飲品','05 06 07 08 09 10 12 13','熱咖啡紙杯/陶瓷馬克杯/玻璃拿鐵/珍珠奶茶/水果氣泡飲/鋁罐/紅酒/雞尾酒','paper cup of hot coffee/ceramic mug/latte in a clear glass/bubble tea/sparkling fruit drink/aluminum drink can/glass of red wine/cocktail'],
 ['甜點','03 04 05 06 07 08 09 10','甜筒冰淇淋/霜淇淋/冰棒/甜甜圈/草莓/櫻桃/馬卡龍/可頌','ice cream cone/soft serve cone/popsicle/doughnut/strawberry/cherry/macaron/croissant'],
 ['電子','04 05 06 09','復古摺疊手機/有線耳機/無線耳機盒/掌上型遊戲機','vintage flip phone/wired earbuds/wireless earbud case/handheld game console'],
 ['攝影','02 03 04 05 07','底片相機/拍立得/小型數位相機/專業無反相機/拍立得相片','film camera/instant camera/compact digital camera/mirrorless camera/instant print'],
 ['生活','02 03 04 07 08 10','書本/時尚雜誌/報紙/筆記本/原子筆或鋼筆/摺扇','book/fashion magazine/newspaper/notebook/pen/folding fan'],
 ['花卉','01 02 03 04 05 06','玫瑰/鬱金香/向日葵/雛菊/野花/包裝花束','rose/tulip/sunflower/daisy/wildflower/wrapped bouquet'],
 ['時尚','02 03 04 05 07','墨鏡/帽子/透明傘/素色傘/手拿包','sunglasses/hat/clear umbrella/plain umbrella/clutch bag'],
 ['彩妝','02 05 06','唇蜜/手持小鏡子/香水瓶','lip gloss/hand mirror/perfume bottle']
];
export function props(old){
  const categories='HAAAA DBBICGECC'.replace(' ','');
  return old.map((o,i)=>({...o,type:categories[i],object:['lipstick','clear cup of iced coffee','glass of whisky','champagne flute','water bottle','FUJIFILM X100V camera','swirl lollipop','round lollipop','cigarette','smartphone','glasses','open book','smartphone','smartphone'][i]})).concat(
    families.flatMap(([group,n,zh,en],i)=>zh.split('/').map((name,j)=>{
      const type='ABCDEFGH'[i],code=type+n.split(' ')[j];
      return {group,type,code,zh:name,id:'prop-v2-'+code.toLowerCase(),object:en.split('/')[j]};
    })));
}
const all={
 side:['身側','at her side'],hip:['腰側','at her hip'],chest:['胸前','at chest level'],both:['雙手胸前','at chest level with both hands'],face:['臉旁','beside her face'],cheek:['雙手臉旁','beside her face with both hands'],
 lip:['靠唇','near her lips'],sip:['啜飲','sipping from the rim'],straw:['吸管','sipping through a straw'],toast:['舉杯','raised in a toast'],show:['展示','shown toward the lens'],eat:['進食','taking a bite'],bit:['已咬一口','a bite missing'],
 scroll:['單手滑','scrolling'],type:['雙手操作','typing with both hands'],call:['通話','at her ear for a call'],voice:['錄語音','recording a voice message'],shoot:['拍前方','photographing ahead'],view:['觀景拍攝','viewfinder to the right eye'],screen:['查看螢幕','checking the display'],strap:['整理背帶','adjusting the strap'],eye:['遮單眼','covering one eye'],look:['觀看','examining it'],
 read:['閱讀','open for reading'],hug:['抱書','hugged to her chest'],hide:['遮半臉','partly hiding her face'],cover:['封面朝外','cover facing outward'],mouth:['遮嘴','covering her lips'],fan:['搧風','fanning herself'],smell:['聞花','just below her nose'],back:['藏身後','behind her back'],admire:['低頭賞花','looking down at the flowers'],
 temple:['握鏡腳','held by the temple'],frame:['拿鏡框','held by the frame'],wear:['戴上','putting it on'],remove:['取下','taking it off'],up:['撐頭頂','open overhead'],shoulder:['搭肩','resting on her shoulder'],arm:['夾臂','under her arm'],elbow:['掛肘','over her elbow'],apply:['塗抹','applying it to her lips'],spray:['噴灑','spraying a fine mist']
};
const color=choice('主色','白/黑/銀/金/灰/紅/粉/藍/綠/紫/米色/棕','white/black/silver/gold/gray/red/pink/blue/green/purple/cream/brown');
const size=choice('尺寸','小/中/大','small/medium/large');
export function propFields(o,s){
  const {type:t,code:c}=o;
  if(!t||['L08','L09','L13'].includes(c))return {};
  const f={hand,color};
  let actions={A:'side hip chest both face cheek lip sip toast show',B:'chest face lip eat bit show',C:'side chest show',D:'side chest both screen view face show strap',E:'side chest read hug hide cover',F:'side chest face smell eye mouth both back show admire',G:'side face wear remove',H:'chest lip apply show'}[t];
  if(['A08','A09','L02'].includes(c))actions=actions.replace('sip','straw');
  if(['A05','F06','L07','G07'].includes(c))f.size=size;
  if(['A05','L02'].includes(c)){
    f.lid=choice('杯蓋','有/無','with lid/lidless');
    f.sleeve=choice('杯套','有/無','with sleeve/without sleeve');
  }
  if(c==='L02') f.coffee=choice('飲品','美式/拿鐵/摩卡','iced Americano/iced latte/iced mocha');
  if(c==='A06'){
    f.handle=choice('持握','握柄/杯身','by its handle/around the cup');
    f.surface=choice('陶瓷','霧面/亮面','matte/glazed');
  }
  if(['A06','A13','L02'].includes(c))f.shape=choice('杯型','高杯/矮杯/圓杯','tall cup/short cup/round cup');
  if(c==='A13'){
    f.garnish=choice('裝飾','檸檬/櫻桃/薄荷','lemon slice/cherry/mint');
    f.ice=choice('冰塊','有/無','on ice/no ice');
    f.liquid=['酒液',color[1]];
  }
  if(t==='B'){
    delete f.color;
    if(c==='L07')f.pattern=choice('糖果花紋','彩虹/粉白/紅白/藍白/黑白/馬卡龍','rainbow/pink and white/red and white/blue and white/black and white/pastel spirals');
    if(['B03','B04','B05','B06','B09'].includes(c))f.flavor=choice(c==='B06'?'糖霜':'口味','香草/草莓/巧克力/抹茶','vanilla/strawberry/chocolate/matcha');
    if(c==='B03')f.scoops=choice('球數','一球/兩球','one scoop/two scoops');
    if(c==='B04')f.swirl=choice('旋紋','單色/雙色','single swirl/two-tone swirl');
    if(c==='B08')f.fruit=choice('數量','單顆/雙顆','single fruit/paired cherries joined at the stems');
  }
  if(c==='C04'||c==='L10')actions='scroll type call voice chest shoot';
  if(['L10','L14'].includes(c)){
    f.style=choice('機身','極簡/方形三鏡頭/直列雙鏡頭/水平模組/現代摺疊','minimalist/square triple camera/vertical dual camera/horizontal module/foldable');
    f.shell=choice('手機殼','無殼/透明/霧面/矽膠/皮革/金屬邊框','bare/clear case/matte case/silicone case/leather case/metal bumper');
    if(s.shell!=='bare') f.accent=['殼色',color[1]];
  }
  if(c==='D07')actions='eye look show';
  else if(t==='D')f.strap=choice('背帶','無帶/腕帶/頸帶/斜背','strapless/wrist strap/neck strap/cross-body strap');
  if(t==='E'){
    if(c==='E08'){actions='side chest show';f.style=choice('筆型','原子筆/鋼筆','ballpoint/fountain pen')}
    else if(c==='E10'){
      f.style=choice('扇型','日式/中式/蕾絲','Japanese/Chinese/lace');
      actions='chest mouth hide fan';
      f.open=choice('展開','收起/半開/展開','folded/half open/fully open');
    }else{
      if(c!=='L12') f.open=choice('開合','打開/闔上','open/closed');
      if(['E02','L12','E07'].includes(c)){
        f.style=choice('裝幀','精裝/平裝/文庫本','hardcover/paperback/pocket edition');
        f.material=choice('封面','素色/簡約圖案/皮革','plain/minimal pattern/leather');
      }
    }
  }
  if(t==='F'){
    f.color=choice('花色','白/紅/粉/黃/橘','white/red/pink/yellow/orange');
    if(c==='F03')delete f.color;
    if(c==='F06'){
      f.material=choice('包裝','牛皮紙/薄紗/玻璃紙','kraft paper/tulle/cellophane');
      f.flowers=choice('花材','玫瑰/鬱金香/混合花材','roses/tulips/mixed flowers');
      f.accent=['包裝色',color[1]];
    }
  }
  if(['G02','G03','L11'].includes(c)){
    f.source=choice('來源','獨立物件/沿用 C','separate/worn');
    if(c!=='G03')actions+=' temple frame';
    if(s.source==='worn')delete f.color;
  }
  if(['G04','G05'].includes(c)){
    actions='up shoulder side both';
    f.open=choice('傘面','開/合','open/folded');
  }
  if(c==='G07'){
    actions='side chest both arm elbow';
    f.material=choice('材質','皮革/帆布/編織','leather/canvas/woven');
    f.accent=choice('五金色','金/銀','gold/silver');
  }
  if(c==='H05')actions='face look show';
  if(c==='H06'){
    actions='chest show spray';
    f.shape=choice('瓶型','圓形/方形','round/square');
    f.material=choice('玻璃','透明/霧面','clear glass/frosted glass');
    f.accent=['瓶蓋',color[1]];
  }
  if(c==='L14') {delete f.hand;return f}
  f.use=['使用方式',actions.split(' ').map(k=>all[k])];
  if(s.use?.includes?.('both hands'))delete f.hand;
  return f;
}
export function propRule(o,s,locks,role,context,rule){
  if(isPhoneProp(o.id)) {
    const status=phoneCaptureStatus({...locks,propId:o.id},context.action);
    if(status.reason||role!=='single')rule.reason=status.reason||'限單人拍攝';
    rule.side='right';
  }
  if(o.code==='L08')rule.side='right';
  if([all.view[1],all.eye[1]].includes(s.use))rule.contact='eyes';
  if([all.sip,all.straw,all.eat,all.apply].some(a=>a[1]===s.use)||o.code==='L08'||o.code==='L01'&&!s.use)rule.contact='mouth';
  if([all.both,all.cheek,all.type].some(a=>a[1]===s.use)||o.code==='C09')rule.both=true;
  if(s.source==='worn'&&!present(locks[(o.code==='G03'?'headAccessory':'eyewear')+(role==='single'?'':role)+'Id']))rule.reason='需要 C 的穿戴物件';
  if(context.action?.hands?.mode && context.action.hands.mode!=='free'&&!o.original)rule.reason='指定動作使用手部';
  if(s.strap==='strapless'&&s.use===all.strap[1]||s.open==='closed'&&s.use===all.read[1]||s.open==='folded'&&[all.up[1],all.fan[1]].includes(s.use)) rule.reason='使用方式與款式衝突';
  if(s.strap && locks.jewelry?.[role]?.neck1)rule.note='留意背帶與頸飾重疊';
}
export function propText(o,s){
  const defs=propFields(o,s);
  delete defs.source;
  const attrs=words(defs,s).map(v=>v===s.accent?'secondary color '+v:v);
  const noun=/^[aeiou]/.test(o.object)?'an ':'a ';
  const plural=['sunglasses','glasses','wired earbuds'].includes(o.object);
  return [usedHand(s)+' holding '+(plural?'':noun)+o.object,...attrs].join(', ');
}
