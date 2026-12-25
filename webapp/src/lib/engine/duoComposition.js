import {option} from './duoPerformance.js';
export const composition={
  layout:['雙人構圖',{
    equal:['標準合照','equal scale in a two-shot'],balance:['左右平衡','balanced on either side'],thirds:['三分法','one figure on each vertical third'],
    center:['中央緊密','tightly grouped in the center'],depth:['前後層次','staggered depth'],diagonal:['對角線','diagonal arrangement'],
    levels:['高低差','faces at different heights'],shoulder:['肩後構圖','over the shoulder of Woman 1 toward Woman 2'],
    side:['側面對話','two profiles facing each other'],back:['背影同行','both seen from behind'],faces:['雙人特寫','close two-shot of both faces'],
    wide:['環境式寫真','small figures in expansive surroundings'],offset:['紀實偏移','off-center documentary framing'],
    glass:['隔著玻璃','framed through a window with faint reflections'],overhead:['由上往下','seen from directly above, the two figures forming one shape'],
  }],
  subject:['畫面主體',{both:['同等重要','equal visual weight'],A:['人物 1','visual emphasis on Woman 1'],B:['人物 2','visual emphasis on Woman 2']}],
  focus:['焦點',{both:['兩人清晰','both faces in focus'],A:['人物 1','focus on Woman 1'],B:['人物 2','focus on Woman 2'],
    near:['前景','nearer woman sharp'],far:['後景','more distant woman sharp'],contact:['互動位置','focus on the point of interaction'],deep:['環境清晰','deep focus through the surroundings']}],
  protect:['入鏡保護',{both:['兩人符合景別','maintain the selected crop for both women'],main:['主角符合景別','maintain the selected crop on the primary figure'],
    edge:['允許邊緣裁切','natural edge cropping'],faces:['兩張臉完整','both faces fully visible'],action:['互動完整','keep the shared gesture fully visible']}],
};
export function composePair(s) {
  const paused=[];
  if (['both','faces'].includes(s.protect) && ['shoulder','back'].includes(s.layout)) paused.push('layout');
  const text=Object.entries(composition).map(([k,[,table]])=>!paused.includes(k)&&option(table,s[k])).filter(Boolean).join(', ');
  return {paused,text:text?text+'.':''};
}
