import {useState} from 'react';
import {defaults, directorError, plan, requestDirector, shrink, snapshot} from './videoDirector.js';

export function useVideoDirector(state, controller, show, locked, send=requestDirector) {
  const [config,setConfig]=useState({prefs:defaults,useImage:true,useText:true,tail:false});
  const [language,setLanguage]=useState('中英對照');
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState(null);
  const [previous,setPrevious]=useState(null);
  const [message,setMessage]=useState('');
  const [index,setIndex]=useState(0);
  const current=plan(state,config);
  const quick=plan(state,config,true);
  const stamp=snapshot(state);
  const stale=result && (stamp!==result.stamp || (!result.quick && result.config!==config));
  const blocked=locked || busy || !state.uid;
  const original={motion:state.draft.motion,camera:state.draft.camera};
  const undoable=previous && previous.stamp===stamp && !locked && !busy;

  async function run(short) {
    const job=short?quick:current;
    if (blocked || job.issue) return;
    show('director');
    setBusy(true);
    setMessage('');
    try {
      const images=await Promise.all(job.frames.map(shrink));
      if (stamp!==snapshot(controller.getSnapshot())) return setMessage('設定已變更，未送出。');
      const response=await send(state.uid,{...job.payload,images});
      setIndex(0);
      setResult({...response,original,stamp,config,quick:short,mode:job.mode});
    } catch(error) { setMessage(directorError(error)); }
    finally { setBusy(false); }
  }
  function edit(key,value) {
    setResult({...result,proposals:result.proposals.map((p,i)=>index===i?{...p,[key]:value}:p)});
  }
  function apply(patch) {
    if (blocked || stale || stamp!==snapshot(controller.getSnapshot())) return;
    controller.draft(patch);
    const next=snapshot(controller.getSnapshot());
    setPrevious({original,stamp:next});
    setResult({...result,stamp:next});
    setMessage('已套用至生成設定，可復原。');
  }
  function undo() {
    if (!undoable || stamp!==snapshot(controller.getSnapshot())) return;
    controller.draft(previous.original);
    setPrevious(null);
    if (result?.stamp===stamp) setResult({...result,stamp:snapshot(controller.getSnapshot())});
    setMessage('已復原上次套用。');
  }
  return {config,change:patch=>setConfig({...config,...patch}),language,setLanguage,busy,result,message,setMessage,
    index,setIndex,current,quick,stale,blocked,original,undoable,run,edit,apply,undo};
}
