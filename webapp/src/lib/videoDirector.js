import options from '../../../functions/src/directorOptions.json' with { type: 'json' };
export { options };
export const defaults = {
  style: '自動判斷', intent: '自然優化', movement: '依圖片判斷', cameraSpeed: '依圖片判斷',
  keep: options.keep.slice(1,-1), note: '',
};
export function snapshot({ uid, draft, source }) {
  return JSON.stringify([uid, source?.id, source?.src, draft]);
}
export function textPayload(draft, prefs = {...defaults, intent:'保留原意'}, mode='text') {
  const {modelKey, duration, resolution, audio, ratio, loraStrength, referenceVideo} = draft;
  return {
    ...prefs, modelKey, duration:Number(duration), mode, images:[],
    motion:mode==='image'?'':draft.motion, camera:mode==='image'?'':draft.camera,
    settings:JSON.stringify({resolution,audio,ratio,loraStrength,mode:draft.mode,hasReferenceVideo:Boolean(referenceVideo),endFrame:Boolean(draft.endFrame)}),
  };
}
export function estimate(p, images=0) {
  const bytes = new TextEncoder().encode(JSON.stringify(p)).length;
  return ((0.75*(bytes+8192+images*1229)+4.5*(p.mode==='ideas'?2500:1200))/1e6).toFixed(4);
}
export async function requestDirector(uid,payload) {
  const [{firebaseApp,firebaseAuth},{getFunctions,httpsCallable}] = await Promise.all([import('./firebase.js'),import('firebase/functions')]);
  if (!uid || firebaseAuth?.currentUser?.uid!==uid) throw Error();
  const call=httpsCallable(getFunctions(firebaseApp),'openAIVideoDirector',{timeout:125000});
  return (await call({...payload,expectedUid:uid,requestId:crypto.randomUUID()})).data;
}
export function directorError({code,details}) {
  const status=details?.status;
  const message={
    initialization:'導演助手初始化失敗，尚未送出 GPT 分析。',
    reservation:'用量服務暫時無法使用，尚未送出 GPT 分析。',
    settlement:'分析已送出，用量結算未確認，請勿立即重送。',
    unknown:'分析費用未確認，暫保留預算，請勿立即重送。',
    invalid:'已收到回應，但格式或內容不符要求。本次估算 US$'+details?.cost+'。',
    providerQuota:'OpenAI API 額度不足，請確認帳戶狀態。',
    rateLimit:'OpenAI 請求頻率受限，請稍後再試。',
    rejected:'OpenAI 拒絕本次請求，請檢查設定或服務權限。',
  }[status];
  if (message) return message+'未自動重送。';
  return ({
    'functions/unauthenticated':'請先登入後使用 AI 導演助手。',
    'functions/failed-precondition':'請確認登入帳號或服務設定。',
    'functions/deadline-exceeded':'分析逾時，費用未確認，請勿立即重送。',
    'functions/resource-exhausted':'已達每日次數或每月預算上限。',
    'functions/already-exists':'前次請求仍在處理或已送出。',
    'functions/invalid-argument':'請確認圖片、描述及模型設定。',
    'functions/permission-denied':'帳號沒有使用權限。',
    'functions/not-found':'導演助手尚未部署。',
  })[code] || '導演助手尚未啟用或連線中斷。費用未確認，未自動重送。';
}

export const modes = {text:'文字優化',image:'圖片分析',both:'圖文整合',ideas:'創意提案'};
export function plan(state,{choice,tail,useImage,useText,prefs},quick=false) {
  const {draft,source,sources}=state;
  const hasText=Boolean(draft.motion.trim() || draft.camera.trim());
  const mode=quick?'text':choice || (source?.src ? hasText?'both':'image':'text');
  const image=mode==='ideas'?useImage:mode!=='text';
  const text=mode==='ideas'?useText:mode!=='image';
  const frames=image?[source?.src]:[];
  if (image && tail && draft.endFrame) frames.push(sources[draft.endFrame.id]?.src);
  const payload=textPayload(text?draft:{...draft,motion:'',camera:''},quick?undefined:prefs,mode);
  const issue=frames.some(src=>!src)?'請先選擇有效圖片':(!image || (text && mode!=='ideas')) && (!text || !hasText)?'請填寫動作或運鏡描述':'';
  return {mode,image,text,frames,payload,issue,fee:estimate(payload,frames.length)};
}
export function dimensions(w,h) {
  const scale=Math.min(1,1024/Math.max(w,h));
  return [w,h].map(v=>Math.max(1,Math.round(v*scale)));
}
export async function shrink(src) {
  const image=new Image();
  image.src=src;
  await image.decode();
  const canvas=document.createElement('canvas');
  [canvas.width,canvas.height]=dimensions(image.naturalWidth,image.naturalHeight);
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/png');
}
