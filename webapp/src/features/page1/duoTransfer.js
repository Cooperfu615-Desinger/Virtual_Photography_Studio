import {getDuoEditorGroups} from './duoEditor.js';
export function transferPair(locks, section, mode) {
  const panels=section==='character'?['identity']:['overall','garments','layers','accessories'];
  const keys=role=>panels.flatMap(panel=>getDuoEditorGroups(panel,role).flatMap(g=>g.keys));
  const a=keys('A'), b=keys('B');
  const next={};
  a.forEach((key,i)=>{
    const color=/Color|Palette/.test(key);
    if (mode==='color'&&!color || mode==='style'&&color) return;
    if (mode!=='B') next[b[i]]=locks[key]??'';
    if (mode==='B'||mode==='swap') next[key]=locks[b[i]]??'';
  });
  return next;
}
