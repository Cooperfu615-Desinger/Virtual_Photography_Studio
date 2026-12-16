import {choice,strength,words} from './performanceFields.js';

// Display order is independent of catalog and random order. Columns reference
// the original public sequence, followed by the appended manual-only entries.
const groups=[
 ['自然',[2,3,5,6,7,8,19,20,21,22,23]],
 ['笑容',[1,4,9,17,18,24,25,26,27]],
 ['時尚',[28,29,30,31,32,33]],
 ['俏皮',[10,15,34,35,36,37,38]],
 ['情緒',[11,12,0,39,40,41,42]],
 ['驚訝',[13,14,43,0,44]],
 ['閉眼',[16]]
];
export function expressions(old){
  return groups.flatMap(([group,indexes],i)=>indexes.map((n,j)=>n && old[n-1] && ({
    ...old[n-1],group,code:'ABCDEFG'[i]+String(j+1).padStart(2,'0'),original:n<=18,manual:n>18
  })).filter(Boolean));
}
const defs={
 strength,
 lips:choice('嘴型','自然閉唇/輕微張唇/自然微張/明顯張嘴/輕微抿嘴/緊抿嘴唇/嘟嘴/飛吻/輕咬下唇/輕吐舌尖/自然吐舌/小圓嘴','closed lips/barely parted lips/parted lips/open mouth/lightly pressed lips/tightly pressed lips/pouting lips/puckered kiss/biting lower lip/tongue tip showing/tongue out/small round mouth'),
 teeth:choice('露齒','不露齒/微露上齒/自然露上齒/自然露齒笑/開懷露齒笑','teeth hidden/hint of upper teeth/upper teeth showing/toothy smile/open toothy laugh'),
 corner:choice('嘴角','水平/雙側微揚/人物左揚/人物右揚/雙側微垂','level lip corners/upturned lip corners/left lip corner raised/right lip corner raised/downturned lip corners'),
 eyes:choice('眼睛','自然睜眼/微睜大/明顯睜大/微瞇/自然瞇眼/半垂眼簾/半睜眼/輕閉/用力閉眼/左 Wink/右 Wink/自然 Wink','open eyes/slightly widened eyes/wide eyes/slightly narrowed eyes/narrow open eye slits/drooping eyelids/half-open eyes/gently closed eyes/tightly closed eyes/left eye winking/right eye winking/one eye winking'),
 brow:choice('眉毛','自然放鬆/雙眉微抬/雙眉抬高/左眉微挑/右眉微挑/輕皺眉/眉心收緊/內眉上提/眉毛微壓','relaxed brows/slightly raised brows/raised brows/left brow arched/right brow arched/slight frown/knitted brows/inner brows raised/brows slightly lowered'),
 tears:choice('眼淚','無/濕潤/泛淚/單滴/淚痕/自然流淚','dry eyes/moist eyes/pooled tears/one teardrop/tear tracks/tears rolling down'),
 cheeks:choice('臉頰','放鬆/輕提/明顯上提/雙頰微鼓/單側鼓起','relaxed cheeks/slightly raised cheeks/high lifted cheeks/puffed cheeks/one cheek puffed'),
 jaw:choice('下顎','放鬆/微緊/明顯收緊','relaxed jaw/slightly tense jaw/clenched jaw')
};
const subset=(k,indexes)=>[defs[k][0],indexes.map(n=>defs[k][1][n])];
const closed=c=>['G01','B09'].includes(c);
const tongue=c=>['D02','D07'].includes(c);
export function expressionFields(o,s){
  const f={...defs},c=o.code;
  if(closed(c))f.eyes=subset('eyes',[7,8]);
  if(c==='B04')f.eyes=subset('eyes',[9,10,11]);
  if(c==='B05')f.eyes=subset('eyes',[3,4]);
  if(tongue(c)){
    f.lips=subset('lips',[9,10]);
    f.direction=choice('舌尖','中央/左/右','centered/to her left/to her right');
  }
  if(c==='D01')f.lips=subset('lips',[4,6]);
  if(c==='D03'){f.cheeks=subset('cheeks',[3,4]);f.lips=subset('lips',[0,4,5])}
  if(c==='D04'||c==='D05')delete f.lips;
  if(s.tears==='one teardrop')f.tearSide=choice('單滴位置','左/右','on her left cheek/on her right cheek');
  if(tongue(c)||['D01','D03','D04','D05'].includes(c)||/closed|pressed|pout|kiss|biting|tongue/.test(s.lips))delete f.teeth;
  return f;
}
export function expressionRule(o,s,locks,role,context,rule){
  rule.closed=closed(o.code)||expressionFields(o,s).eyes[1].some(([,en])=>s.eyes===en && en.includes('closed eyes'));
  rule.wink=o.code==='B04'||/winking/.test(s.eyes);
  if(s.teeth&& !expressionFields(o,s).teeth)rule.note='嘴型優先，暫停露齒';
}
// Authored muscle cues for local edits and the two non-original levels.
// Each part is replaced as a whole; the legacy natural text is never parsed.
const cues={
 A01:['softly open eyes','smooth brows','closed lips','level mouth corners'],
 A02:['round open eyes','relaxed brows','gently closed lips','soft cheeks'],
 A03:['softened eyelids','inner brows drawn inward','relaxed lips','a little tension in the cheeks'],
 A04:['steady lids','level brows','pressed lips','still cheeks'],
 A05:['softly open eyes','relaxed brows','gently closed lips','slightly lifted cheeks'],
 A06:['lowered lids','smooth brows','closed lips','loose cheeks'],
 A07:['soft lids','smooth brows','relaxed lips','loose cheeks'],
 A08:['heavy lids','level brows','parted lips','relaxed cheeks'],
 A09:['half-open sleepy eyes','raised inner brows','barely parted lips','relaxed cheeks'],
 A10:['attentive eyes','level brows','evenly pressed lips','still cheeks'],
 A11:['wide eyes','one raised brow','parted lips','relaxed cheeks'],
 B01:['narrowed eyes','relaxed brows','softly parted smiling lips','lifted cheeks'],
 B02:['softly narrowed eyes','relaxed brows','pressed lips','raised cheeks'],
 B03:['bright open eyes','raised brows','parted smiling lips','lifted cheeks'],
 B04:['one eye closed in a wink, the other open','relaxed brows','smiling lips','lifted cheeks'],
 B05:['narrow open eye slits','relaxed brows','smiling lips','lifted cheeks'],
 B06:['soft eyes','relaxed inner brows','closed smiling lips','lifted cheeks'],
 B07:['smiling eyes','lifted brows','open laughing mouth','high cheeks'],
 B08:['relaxed eyes','level brows','one lip corner lifted','asymmetrical cheek lift'],
 B09:['both eyes closed','arched brows','wide smile','lifted cheeks'],
 C01:['lowered lids','level brows','flat closed lips','still cheeks'],
 C02:['steady open eyes','relaxed brows','confident closed-lip smile','raised cheeks'],
 C03:['narrowed eyes','straight lowered brows','level lips','firm cheeks'],
 C04:['lowered lids','one brow raised','one raised lip corner','uneven cheek lift'],
 C05:['softly narrowed eyes','relaxed brows','restrained closed smile','raised cheeks'],
 C06:['drooping lids','flat brows','downturned lips','slack cheeks'],
 D01:['alert eyes','brows drawn together','pouting lips','puffed cheeks'],
 D02:['narrowed eyes','one raised brow','tongue out','tense cheeks'],
 D03:['open eyes','raised brows','firmly closed lips','puffed cheeks'],
 D04:['soft eyes','inner brows raised','lower lip pushed forward','soft cheeks'],
 D05:['relaxed lids','smooth brows','lips puckered for a kiss','drawn-in cheeks'],
 D06:['narrowed eyes','lifted brows','smiling lips','raised cheeks'],
 D07:['playful eyes','raised eyebrows','only the tongue tip showing','lifted cheeks'],
 E01:['lowered eyelids','raised inner brows','downturned lips','tense cheeks'],
 E02:['narrowed eyes','lowered knitted brows','pressed lips','firm cheeks'],
 E04:['glossy lower eyelids','raised inner brows','downturned lips','soft cheeks'],
 E05:['tight lower lids','raised inner brows','pressed lips','tense cheeks'],
 E06:['soft eyes','raised inner brows','pressed lips','tense chin'],
 E07:['tired eyes','uneven brows','wry smile','uneven cheek lift'],
 F01:['wide eyes','raised brows','parted lips','relaxed cheeks'],
 F02:['alert widened eyes','brows drawn together','pressed lips','tense cheeks'],
 F03:['wide eyes','arched brows','open smile','lifted cheeks'],
 F05:['alert eyes','one raised brow and one lowered brow','parted lips','still cheeks'],
 G01:['both eyes closed','relaxed brows','softly parted lips','relaxed cheeks']
};
const profiles=[
 'serene clear thoughtful reserved tender tranquil relaxed languid sleepy intent curious',
 'gentle amused joyful playful cheerful bashful laughing amused radiant',
 'aloof confident piercing dismissive enigmatic weary',
 'sulky rebellious playful pouty playful playful cheeky',
 'sad angry x tearful strained hurt rueful',
 'surprised tense delighted x puzzled','contented'
];
export function expressionText(o,s){
  const c=o.code,i='ABCDEFG'.indexOf(c[0]);
  const f=expressionFields(o,s);
  const selected=words(f,s);
  if(!s.mouthBusy&&selected.every(v=>v==='natural'))return o.en;
  const light=s.strength==='subtle',strong=s.strength==='pronounced';
  const degree=light?'slightly ':strong?'distinctly ':'';
  const mood=profiles[i].split(' ')[Number(c.slice(1))-1];
  const [eye,brow,mouth,cheeks]=cues[c];
  const part=(key,fallback)=>f[key]&&selected.includes(s[key])?s[key]:fallback;
  const intensity=light?'slight':strong?'pronounced':'natural';
  const cheekTone=cheeks==='lifted cheeks'||cheeks==='raised cheeks'?intensity+' cheek lift'
    :cheeks==='puffed cheeks'?intensity+' cheek puff':cheeks;
  const eyebrow=brow==='raised brows'?intensity+' brow lift':brow;
  const lips=part('lips',s.corner||s.teeth&&f.teeth?'':mouth);
  const jaw=i===4?degree+'tense jaw':i===0?'relaxed jaw':'';
  return [degree+mood+' expression',part('eyes',eye),part('brow',eyebrow),part('cheeks',cheekTone),
    c==='D06'&&'slight nose scrunch',part('tears',c==='E04'?'pooled tears':''),part('tearSide',''),
    ...s.mouthBusy?[]:[lips,part('direction',''),part('corner',''),
      part('teeth',!s.lips&&['B04','B05','B07','B09'].includes(c)?'upper teeth showing':''),part('jaw',jaw)]].filter(Boolean).join(', ');
}
