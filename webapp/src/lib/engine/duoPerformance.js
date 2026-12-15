import { actions, variations } from './duoActions.js';
import { directPair } from './duoDirection.js';
export const expressions = {
  face:['神情',{
    smile:['微笑','smiles softly'],laugh:['大笑','laughs openly'],serious:['冷靜','looks composed'],
    surprise:['驚訝','raises her brows in surprise'],grin:['忍笑','suppresses a grin'],speak:['說話','speaks mid-sentence'],
  }],
  gaze:['視線',{
    camera:['看鏡頭','meets the lens'],other:['看對方','looks at $other'],hands:['看對方的手','watches the hands of $other'],
    glance:['偷瞄對方','steals a glance at $other'],away:['看向畫外','looks off frame'],down:['低眼','lowers her gaze'],
  }],
  head:['頭部',{
    up:['仰頭','lifts her chin'],down:['低頭','bows her head'],tilt:['側頭','tilts her head'],turn:['轉向對方','turns toward $other'],
  }],
  hand:['手部',{
    wave:['揮手','waves'],hair:['撥髮','brushes back her hair'],peace:['比耶','makes a peace sign'],
    waist:['手扶腰','rests a hand on her hip'],relax:['自然垂手','lets her arms hang loosely'],
  }],
};
export function option(table,key) {
  return Object.hasOwn(table,key) ? table[key][1] : '';
}
export function perform(s) {
  const action=actions.find(a=>a.id===s.action);
  const pair=directPair(s,action);
  const parts=[pair.text];
  for (const role of ['A','B']) {
    const verbs=[];
    for (const [name,[,options]] of Object.entries(expressions)) {
      const key=name+role;
      const verb=option(options,s[key]);
      if (verb && !pair.owned.includes(key)) verbs.push(verb.replace('$other',role==='A'?'Woman 2':'Woman 1'));
    }
    if (verbs.length) parts.push('Woman '+(role==='A'?1:2)+' '+verbs.join(', ')+'.');
  }
  const variation=option(variations,s.variation);
  if (variation) parts.push(variation+'.');
  return {...pair,text:parts.filter(Boolean).join(' ')};
}
