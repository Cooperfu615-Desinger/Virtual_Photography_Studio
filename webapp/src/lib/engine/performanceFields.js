export const choice=(label,zh,en)=>[label,zh.split('/').map((name,i)=>[name,en.split('/')[i]])];
export const hand=choice('人物用手','左手/右手','left/right');
export const strength=choice('強度','細微/自然/明顯','subtle/natural/pronounced');
export const usedHand=s=>s.used==='both'?'both hands':'her '+(s.used==='right'?'right':'left')+' hand';
export const words=(defs,s)=>Object.entries(defs).flatMap(([k,[,choices]])=>choices.some(([,v])=>v===s[k]) && k!=='hand' ? [s[k]] : []);
export const present=id=>!!id && !['random','none'].includes(id) && !/全無|無額外/.test(id);
