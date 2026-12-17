import {axes,axesZh,direction,quick} from '../lib/engine/performanceHead.js';
import {pairs} from '../lib/engine/performanceGaze.js';
import {directions} from '../lib/engine/headGaze.js';
import {headCards,angleLabel,referenceFor} from '../lib/engine/headCards.js';

export default function HeadStudio({model,apply,sign,scale,photo}){
  const {head,gaze}=model.state;
  const values=model.rules.head.angles;
  const selected=referenceFor(head,values,sign);
  const setAxis=(k,v)=>apply({head:{...(values?{}:{id:quick[0].id}),[k]:v,reference:null}});
  return <>
    <fieldset disabled={!!head.locked}>
      {Object.entries(axes).map(([k,steps])=>{
        const factor=k==='pitch'?1:scale;
        const current=(values?.[k]||0)*factor;
        return <div className="hg-axis" key={k}>
          <label>{axesZh[k]} · {angleLabel(k,current)}
            <input type="range" min="0" max={steps.length-1} value={steps.indexOf(current)}
              aria-valuetext={axesZh[k]+angleLabel(k,current)}
              onChange={e=>setAxis(k,steps[e.target.value]*factor)}/>
          </label>
          <div className="hg-wrap">{steps.map(v=><button key={v} aria-pressed={!!values&&current===v}
            onClick={()=>setAxis(k,v*factor)}>{direction(v,k)}{v?Math.abs(v)+'°':''}</button>)}</div>
        </div>;
      })}
      <div className="hg-wrap"><button onClick={()=>apply({head:{id:quick[0].id}})}>回正</button>
        <button onClick={()=>apply({head:{id:'none'}})}>清除頭部</button></div>
      <details><summary>快速姿態 · 22</summary><div className="hg-wrap">{quick.map(o=>
        <button key={o.id} onClick={()=>apply({head:{id:o.id}})}>{o.code} {o.zh}</button>)}</div></details>
    </fieldset>
    {['水平轉頭','上下與側傾','頭部與眼神搭配'].map((title,i)=><section key={title}>
      <h4>{title}</h4><div className="hg-grid hg-head">{headCards.slice(i*9,i*9+9).map(card=>{
        const a=card.pose(sign||-1);
        return <button key={card.code} disabled={head.locked&&(i!==2||gaze.locked)}
          aria-pressed={selected===card.code} onClick={()=>apply({
            ...(!head.locked&&{head:{id:quick[0].id,...a,reference:card.code}}),
            ...(i===2&&!gaze.locked&&{gaze:{id:directions[card.eye].id}})
          })}>{photo('head-'+card.code,card.zh)}{card.code} {card.zh||angleLabel(card.axis,a[card.axis]*(card.axis==='pitch'?1:scale))}</button>;
      })}</div></section>)}
    <details><summary>快捷搭配 · 10</summary><div className="hg-wrap">{pairs.map((p,i)=>
      <button key={p.zh} disabled={head.locked&&gaze.locked} onClick={()=>apply({
        ...(!head.locked&&{head:p.head}),...(!gaze.locked&&{gaze:p.gaze})
      })}>Q{String(i+1).padStart(2,'0')} {p.zh}</button>)}</div></details>
  </>;
}
