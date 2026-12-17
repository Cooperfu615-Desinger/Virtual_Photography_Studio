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
  return ((0.75*(bytes+4096+images*1229)+4.5*(p.mode==='ideas'?2500:1200))/1e6).toFixed(4);
}
export async function requestDirector(uid,payload) {
  const [{firebaseApp,firebaseAuth},{getFunctions,httpsCallable}] = await Promise.all([import('./firebase.js'),import('firebase/functions')]);
  if (!uid || firebaseAuth?.currentUser?.uid!==uid) throw Error();
  const call=httpsCallable(getFunctions(firebaseApp),'openAIVideoDirector',{timeout:125000});
  return (await call({...payload,expectedUid:uid,requestId:crypto.randomUUID()})).data;
}
export function directorError({code,details}) {
  if (details?.status) return '未取得可用建議。' + (details.status==='unknown'?'費用未確認，暫保留預算':'本次估算 US$'+details.cost) + '，未自動重送。';
  return ({
    'functions/resource-exhausted':'已達每日次數或每月預算上限。',
    'functions/already-exists':'前次請求仍在處理或已送出。',
    'functions/invalid-argument':'請確認圖片、描述及模型設定。',
    'functions/permission-denied':'帳號沒有使用權限。',
    'functions/not-found':'導演助手尚未部署。',
  })[code] || '導演助手尚未啟用或連線中斷。費用未確認，未自動重送。';
}
