import {perform,option} from './duoPerformance.js';
export const captureFields={
  source:['拍攝來源',{self:['主動人物自拍','front camera held at arm’s length by $1'],mirror:['鏡面自拍','mirror reflection with phone visible in the hand of $1'],
    friend:['朋友代拍','a friend’s candid view'],companion:['男友／閨蜜視角','close companion’s viewpoint just outside the pair'],
    photographer:['攝影師','external photographer’s viewpoint'],observer:['旁觀抓拍','unobtrusive observer at a distance'],timer:['腳架自拍','tripod-mounted timer shot']}],
  awareness:['鏡頭察覺',{both:['兩人都知道','both aware of the camera'],none:['兩人都沒注意','both unaware of the camera'],
    A:['只有人物 1','only Woman 1 notices the camera'],B:['只有人物 2','only Woman 2 notices the camera'],just:['剛發現','both just noticing the camera']}],
  moment:['抓拍時機',{start:['剛開始','at the onset of the gesture'],mid:['進行中','mid-gesture'],end:['完成瞬間','as the gesture reaches completion'],after:['餘韻','as the gesture subsides']}],
};
export function capturePair(s) {
  const pair=perform(s);
  const selfie=['self','tight','peek','peace','high','low','jump','adjust'].includes(s.action);
  const paused=[];
  const lead=s.lead==='B'?'B':'A';
  if (['self','mirror'].includes(s.source) && !selfie && s.action!=='reflection'
    && (pair.owned.includes('hand'+lead)||s['hand'+lead])) paused.push('source');
  if (s.source==='self' && s.action==='reflection') paused.push('source');
  if (s.awareness && (pair.owned.some(k=>k.startsWith('gaze')) || ['A','B'].some(r=>s['gaze'+r]==='camera' && !['both','just',r].includes(s.awareness)))) paused.push('awareness');
  const parts=Object.entries(captureFields).map(([key,[,table]])=>!paused.includes(key)&&option(table,s[key])).filter(Boolean);
  if (selfie && ['friend','observer','photographer','companion'].includes(s.source)) parts.push('selfie phone visible in the frame');
  return {paused,text:parts.length?pair.bind(parts.join(', '))+'.':''};
}
