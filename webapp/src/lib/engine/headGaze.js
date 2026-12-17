export const moodGroups = '自然清透 溫柔情感 迷濛慵懶 魅力撩人 高冷時尚 自信氣場 情緒故事 俏皮靈動'.split(' ');
export const moods = [
  ['gaze-mood-001','B01','清澈','clear, lucid eyes'],
  ['gaze-mood-002','B02','明亮','bright, lively eyes'],
  ['gaze-mood-003','B03','純真','an open, unguarded gaze'],
  ['gaze-mood-004','B04','無辜','a soft, guileless gaze'],
  ['gaze-mood-005','B05','好奇','a naturally curious gaze'],
  ['gaze-mood-006','B06','專注','a focused, attentive gaze'],
  ['gaze-mood-007','B07','溫柔','a gentle, tender gaze'],
  ['gaze-mood-008','B08','含情','a softly affectionate gaze'],
  ['gaze-mood-009','B09','深情','a deeply affectionate, steady gaze'],
  ['gaze-mood-010','B10','眷戀','a lingering gaze filled with longing'],
  ['gaze-mood-011','B11','寵溺','a warm, fond gaze'],
  ['gaze-mood-012','B12','含蓄','a subtle, reserved gaze'],
  ['gaze-mood-013','B13','迷濛','dreamy, softly half-lidded eyes'],
  ['gaze-mood-014','B14','朦朧','a soft, distant, contemplative gaze'],
  ['gaze-mood-015','B15','慵懶','a languid gaze with relaxed eyelids'],
  ['gaze-mood-016','B16','睡眼惺忪','sleepy eyes with gently lowered eyelids'],
  ['gaze-mood-017','B17','微醺','a mellow gaze with subtly heavy eyelids'],
  ['gaze-mood-018','B18','陶醉','a serene, absorbed gaze'],
  ['gaze-mood-019','B19','撩人','a confident, playfully engaging gaze'],
  ['gaze-mood-020','B20','媚惑','a captivating gaze with softly lowered eyelids'],
  ['gaze-mood-021','B21','挑逗','a teasing, playful gaze'],
  ['gaze-mood-022','B22','勾人','a magnetic, lingering gaze'],
  ['gaze-mood-023','B23','性感','a confident, glamorous fashion-model gaze'],
  ['gaze-mood-024','B24','神秘','an enigmatic, unreadable gaze'],
  ['gaze-mood-025','B25','高冷','a cool, aloof gaze'],
  ['gaze-mood-026','B26','冷漠','an emotionally detached gaze'],
  ['gaze-mood-027','B27','冷冽','a cool, piercing gaze'],
  ['gaze-mood-028','B28','凌厲','an intense, incisive gaze'],
  ['gaze-mood-029','B29','傲氣','a proud, self-assured gaze'],
  ['gaze-mood-030','B30','厭世','a world-weary, disinterested gaze'],
  ['gaze-mood-031','B31','自信','a confident, steady gaze'],
  ['gaze-mood-032','B32','堅定','a resolute, unwavering gaze'],
  ['gaze-mood-033','B33','從容','a composed, effortless gaze'],
  ['gaze-mood-034','B34','強勢','an assertive, commanding gaze'],
  ['gaze-mood-035','B35','挑釁','a defiant, challenging gaze'],
  ['gaze-mood-036','B36','銳利','a sharp, perceptive gaze'],
  ['gaze-mood-037','B37','若有所思','a thoughtful, introspective gaze'],
  ['gaze-mood-038','B38','憂鬱','a quietly melancholic gaze'],
  ['gaze-mood-039','B39','哀傷','a deeply sorrowful gaze'],
  ['gaze-mood-040','B40','落寞','a lonely, wistful gaze'],
  ['gaze-mood-041','B41','失神','a distant, absent-minded gaze'],
  ['gaze-mood-042','B42','期待','a hopeful, expectant gaze'],
  ['gaze-mood-043','B43','俏皮','a playful gaze'],
  ['gaze-mood-044','B44','調皮','a mischievous gaze'],
  ['gaze-mood-045','B45','狡黠','a sly, knowing gaze'],
  ['gaze-mood-046','B46','靈動','a lively, animated gaze'],
  ['gaze-mood-047','B47','害羞','a shy, gentle gaze'],
  ['gaze-mood-048','B48','驚喜','bright eyes widened with pleasant surprise'],
].map(([id,code,zh,en],i)=>({id,code,zh,en,group:moodGroups[Math.floor(i/6)]}));
export const moodFor = s => moods.find(m=>m.id===s?.moodId);
export const directions = [
  ['none','自然視線'],['look-v2-1-0','直視鏡頭'],['look-v2-1-1','看向鏡頭旁'],
  ['look-avoid-camera','避開鏡頭','avoiding direct eye contact with the camera'],
  ['look-v2-1-4','側眼看鏡頭'],['look-v2-1-5','抬眼看鏡頭'],['look-v2-1-6','垂眼看鏡頭'],
  ['look-v2-0-3','看向左方'],['look-v2-0-5','看向右方'],['look-v2-0-1','看向上方'],
  ['look-v2-0-7','看向下方'],['look-v2-2-0','看向遠方'],['look-v2-2-4','看向畫面外'],
  ['look-glance','不經意一瞥','a fleeting casual glance to one side'],
  ['look-distant','視線放空','a distant, unfocused gaze'],['look-closed','閉眼','eyes softly closed'],
].map(([id,zh,en],i)=>({id,zh,en,code:'A'+String(i+1).padStart(2,'0')}));
export const extras = [
  ...directions.filter(o=>o.en),
  {id:'look-held',code:'P01',zh:'看向手持物',en:'looking at the object in her hand'},
  {id:'look-reflection',code:'P02',zh:'看向鏡中自己',en:'looking at her reflection'},
  {id:'look-mutual',code:'P03',zh:'與對方對視',en:'making mutual eye contact with her companion'},
].map(o=>({...o,group:'眼神',manualOnly:true}));

// Separate target availability from the eye expression. Never mutate requests.
export function coordinateEyes(model,locks,role,other,peer){
  const {state,item,rules,active,paused,notes}=model;
  const g=state.gaze, id=g.id, mood=moodFor(g);
  const expression=active.expression&&rules.expression;
  const blink=expression?.wink;
  const explicitOpen=expression&&(state.expression.eyes
    ? /open|widened|wide eyes/.test(state.expression.eyes)
    : ['A11','F01','F02','F03'].includes(item.expression?.code));
  const held=active.prop&&state.prop.use!=='behind her back'&&state.prop.open!=='closed';
  const mirror=(held&&item.prop?.code==='H05')||locks.propId==='selfie-mirror-phone-visible'||/mirror|鏡/.test(locks.locationId);
  const stop=why=>{paused.gaze=rules.gaze.reason=why;delete active.gaze};
  if(id==='look-held'&&(!held||g.targetId&&g.targetId!==state.prop.id))stop('手持物目前不可見');
  if(id==='look-reflection'&&!mirror)stop('需要可用鏡面');
  if(item.gaze?.code==='X06'&&mirror&&['left','right'].some(k=>{
    const key=locks.jewelry?.[role]?.[k]?.id;
    return key&&key!=='none';
  })&&rules.gaze.reason==='需佩戴耳環並有倒影'){
    delete rules.gaze.reason;
    delete paused.gaze;
    active.gaze={...g};
  }
  if(!peer&&id==='look-mutual'&&(!other||other.active.gaze?.id!==id))stop('雙方需能同時注視');
  if(item.gaze?.code==='Z05'&&(!other?.active.prop||other.state.prop.use==='behind her back'||other.state.prop.open==='closed'))stop('對方道具不可見');
  if(id==='look-closed'&&(blink||explicitOpen))stop('閉眼暫停，請先更換表情');
  if(expression?.closed&&(id!=='none'||g.moodId))stop('閉眼期間保留視線');
  if(!g.moodId)return model;
  const blocked=rules.gaze.reason==='由動作決定'||rules.gaze.reason==='雙人互動已指定此部位';
  const pauseMood=why=>{
    notes.gaze=why;
    if(active.gaze)delete active.gaze.moodId;
  };
  if(!mood)pauseMood('無法辨識原眼神氛圍');
  else if(expression?.closed||id==='look-closed'&&active.gaze)pauseMood('閉眼期間保留氛圍');
  else if(blink&&mood.code==='B48'||explicitOpen&&['B13','B15','B16','B17','B20'].includes(mood.code))pauseMood('眼皮動作衝突，保留氛圍');
  else if(!active.gaze&&!blocked){
    active.gaze={id:'none',moodId:mood.id};
    if(paused.gaze)notes.gaze='方向暫停，氛圍有效';
  }
  return model;
}
