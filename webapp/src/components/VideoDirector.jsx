import {modes,options} from '../lib/videoDirector.js';

function Suggestions({ai}) {
  const {result,index,setIndex,language,blocked,stale,apply,edit}=ai;
  const {usage,proposals,original}=result;
  const item=proposals[index];
  const zh=language==='繁體中文';
  const motion=zh?item.motionZh:item.motion;
  const camera=zh?item.cameraZh:item.camera;
  const disabled=blocked || stale;
  async function copy() {
    try { await navigator.clipboard.writeText(motion+'\n'+camera); ai.setMessage('已複製。'); }
    catch { ai.setMessage('剪貼簿無法使用，請手動複製。'); }
  }
  return <section className="director-result">
    <strong>建議結果 · {modes[result.mode]}</strong>
    <p className="video-help">本次 US${usage.cost.toFixed(6)} · 今日 {usage.daily}/50 · 本月 US${usage.monthly.toFixed(4)}/10</p>
    {usage.warn && <p role="alert">用量已達 80%，請留意預算。</p>}
    {stale && <p className="video-error">來源、描述或設定已變更，請重新分析。</p>}
    {proposals.length>1 && <div className="video-tabs">{['A 自然','B 平衡','C 創意'].map((name,i)=>
      <button key={name} type="button" aria-pressed={i===index} onClick={()=>setIndex(i)}>{name}</button>)}</div>}
    <p>{item.analysis}</p><p>{item.reason}</p>
    <strong>時間軸 · 動作與運鏡</strong>
    {item.timeline.split('\n').map((line,i)=><p key={i}>{line}</p>)}
    {item.warning && <p role="status" className="video-error">{item.warning}</p>}
    <details><summary>對照原文</summary><p>{original.motion || '未填動作'}</p><p>{original.camera || '未填運鏡'}</p></details>
    {['motion','camera'].map(field=><div key={field}>
      {(language==='中英對照'?['','Zh']:[zh?'Zh':'']).map(suffix=>
        <label className="video-field" key={suffix}>{field==='motion'?'建議動作':'建議運鏡'} · {suffix?'中文':'English'}
          <textarea rows={3} value={item[field+suffix]} maxLength={field==='motion'?8000:1500} onChange={e=>edit(field+suffix,e.target.value)}/>
        </label>)}
    </div>)}
    <p className="video-help">複製及套用使用{zh?'中文':'英文'}。兩種語言可獨立修改。</p>
    <div className="director-actions video-tabs">
      <button type="button" disabled={disabled || !motion.trim()} onClick={()=>apply({motion})}>只套動作</button>
      <button type="button" disabled={disabled || !camera.trim()} onClick={()=>apply({camera})}>只套運鏡</button>
      <button type="button" onClick={copy}>複製</button>
    </div>
    <button type="button" className="video-primary" disabled={disabled || !motion.trim() || !camera.trim()} onClick={()=>apply({motion,camera})}>套用全部</button>
    {ai.undoable && <button type="button" className="video-text-button" onClick={ai.undo}>復原上次套用</button>}
  </section>;
}

export default function VideoDirector({ai,state,controller,locked,model}) {
  const {config,change,current,busy,blocked}=ai;
  const {prefs}=config;
  const update=patch=>change({prefs:{...prefs,...patch}});
  const select=key=><label className="video-field">{options[key][0]}
    <select value={prefs[key]} onChange={e=>update({[key]:e.target.value})}>{options[key].slice(1).map(v=><option key={v}>{v}</option>)}</select>
  </label>;
  const creative=current.mode==='ideas';
  function material(image,text) {
    change({choice:creative?'ideas':image?(text?'both':'image'):'text',useImage:image,useText:text});
  }
  return <div className="director-stack" aria-busy={busy}>
    <div className="director-actions">
      {state.source?.src && <img src={state.source.src} alt="目前來源圖"/>}
      <strong>{model.label} · {state.draft.duration} 秒</strong>
    </div>
    <details><summary>檢視與修改目前描述</summary>
      {['motion','camera'].map(k=><label key={k} className="video-field">{k==='motion'?'目前動作':'目前運鏡'}
        <textarea disabled={locked} value={state.draft[k]} maxLength={k==='motion'?8000:1500} onChange={e=>controller.draft({[k]:e.target.value})}/>
      </label>)}
    </details>
    <div className="video-tabs director-grid">{Object.entries(modes).map(([key,label])=>
      <button key={key} type="button" aria-pressed={key===current.mode} onClick={()=>change({choice:key,useImage:Boolean(state.source?.src),useText:true})}>{label}</button>)}</div>
    <div className="director-checks">
      <label><input type="checkbox" checked={current.image} onChange={e=>material(e.target.checked,!e.target.checked || current.text)}/>來源圖片</label>
      {model.endFrame && state.draft.endFrame && <label><input type="checkbox" disabled={!current.image} checked={current.image && config.tail} onChange={e=>change({tail:e.target.checked})}/>尾幀圖片</label>}
      <label><input type="checkbox" checked={current.text} onChange={e=>material(!e.target.checked || current.image,e.target.checked)}/>目前描述</label>
    </div>
    <div className="director-grid">{select('style')}{select('intent')}</div>
    <details><summary>進階設定 · 幅度、保留條件與其他要求</summary>
      <div className="director-stack">
        <div className="director-grid">{select('movement')}{select('cameraSpeed')}</div>
        <strong>保留元素</strong>
        <div className="director-checks">{options.keep.slice(1).map(v=><label key={v}>
          <input type="checkbox" checked={prefs.keep.includes(v)} onChange={e=>update({keep:e.target.checked?[...prefs.keep,v]:prefs.keep.filter(k=>k!==v)})}/>{v}</label>)}</div>
        <label className="video-field">其他要求<textarea maxLength={500} placeholder="例如：不要大幅轉身" value={prefs.note} onChange={e=>update({note:e.target.value})}/></label>
      </div>
    </details>
    <label className="video-field">輸出顯示<select value={ai.language} onChange={e=>ai.setLanguage(e.target.value)}>
      <option>中英對照</option><option>英文</option><option>繁體中文</option></select></label>
    <p className="video-help">GPT-5.4 mini · 預估 US${current.fee}（影片另計）<br/>送至 OpenAI 的內容包含設定、勾選的描述與 {current.frames.length} 張縮圖（最長 1024px），不傳影片。建議僅於本頁暫存，套用後會更新影片草稿。</p>
    <button type="button" className="video-primary" disabled={blocked || !!current.issue} onClick={()=>ai.run(false)}>{busy?'分析中…':'✦ 開始 AI 分析'}</button>
    <p role="status">{!state.uid?'請先登入使用助手。':ai.message || current.issue}</p>
    {ai.result && <Suggestions ai={ai}/>}
  </div>;
}
