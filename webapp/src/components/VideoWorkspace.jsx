import { prepareReferenceFile, supportsVideoReference } from '../lib/videoReference.js';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { RefreshCw, PlayCircle, Download, Film, LoaderCircle, Upload, Copy, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { firebaseAuth } from '../lib/firebase.js';
import { VIDEO_MODELS, VIDEO_STATUS, getVideoSession, downloadVideo, videoMessage, prepareVideoPng, videoSourceRatio } from '../lib/comfyVideoClient.js';
import { createVideoController } from '../lib/videoWorkspaceController.js';
import { useGenerationAccess } from '../lib/useGenerationAccess.js';
import GenerationAccessNotice from './GenerationAccessNotice.jsx';
import { videoBlocker } from './generationUi.js';
import { videoImageChoices } from './videoImageSource.js';
import { dllWorkspace, DLL_LOCAL_ACCEPTANCE } from '../lib/dllWorkspaceRuntime.js';
import '../styles/videoWorkspace.css';
import '../styles/videoDirector.css';
import DirectorTabs from './DirectorTabs.jsx';
import VideoDirector from './VideoDirector.jsx';
import { useVideoDirector } from '../lib/useVideoDirector.js';

const VideoImagePicker = lazy(() => import('./VideoImagePicker.jsx'));

function focusPanel(ref) {
  const heading = ref.current;
  if (!heading) return;
  heading.focus({ preventScroll: true });
  if (window.matchMedia('(max-width: 1100px)').matches) heading.scrollIntoView({ block: 'start' });
  else heading.scrollIntoView({ block: 'nearest' });
}

const formatNumber = value => Number.isFinite(value) ? value.toLocaleString('zh-TW', { maximumFractionDigits: 2 }) : '—';
const loadVideoQuota = async (uid, selection) => {
  const session = await getVideoSession();
  if (session.uid !== uid) throw new Error('登入帳號已變更');
  return session.call({ action: 'quota', ...selection });
};

function VideoQuota({ uid, draft, refreshToken, loadQuota = loadVideoQuota }) {
  const { modelKey, resolution, duration, audio, ratio, mode, loraStrength, referenceVideo } = draft;
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ data: null, loading: Boolean(uid), error: '' });
  useEffect(() => {
    if (!uid) return;
    let active = true;
    Promise.resolve().then(async () => {
      if (!active) return;
      setState(previous => ({ ...previous, loading: true, error: '' }));
      try {
        const data = await loadQuota(uid, { modelKey, resolution, duration, audio, ratio, mode, loraStrength, referenceVideo });
        if (active) setState({ data, loading: false, error: '' });
      } catch (error) {
        if (active) setState(previous => ({ ...previous, loading: false, error: videoMessage(error) }));
      }
    });
    return () => { active = false; };
  }, [uid, modelKey, resolution, duration, audio, ratio, mode, loraStrength, referenceVideo, revision, refreshToken, loadQuota]);
  const fetching = state.loading && !state.data;
  return <section className="video-quota" aria-label="影片額度" aria-busy={state.loading}>
    <div className="video-quota-heading"><strong>Comfy Cloud 額度</strong>
      <button className="video-text-button" type="button" disabled={!uid || state.loading} onClick={() => setRevision(value => value + 1)}>
        <RefreshCw size={14} className={state.loading ? 'video-spin' : ''} />重新整理
      </button></div>
    <dl aria-live="polite"><div><dt>剩餘額度</dt><dd>{!uid ? '請先登入' : fetching ? '查詢中…' : state.data?.credits == null ? '暫無法取得' : `${formatNumber(state.data.credits)} Credits`}</dd></div>
      <div><dt>本次預估</dt><dd>{!uid ? '—' : fetching ? '查詢中…' : state.data?.estimatedCredits == null ? '暫無法估算' : `約 ${formatNumber(state.data.estimatedCredits)} Credits`}</dd></div>
      <div><dt>預估可生成</dt><dd>{!uid ? '—' : fetching ? '查詢中…' : state.data?.estimatedVideos == null ? '暫無法估算' : `約 ${formatNumber(state.data.estimatedVideos)} 支`}</dd></div></dl>
    <p className="video-help">{referenceVideo ? `包含參考影片 ${formatNumber(referenceVideo.duration)} 秒，實際扣額以 Comfy Cloud 為準。` : VIDEO_MODELS[modelKey]?.unpriced ? '此模型尚無可靠費用估算，實際扣額依 Comfy Cloud 為準。' : '依模型公開費率估算，不含可能的工作流執行費，實際扣額可能不同。'}</p>
    {state.data && <p className="video-help">更新於 {new Date(state.data.checkedAt).toLocaleTimeString('zh-TW')}{state.data.rateDate && (' · 費率 ' + state.data.rateDate)}</p>}
    {state.error && <p className="video-error" role="status">{state.error}</p>}
  </section>;
}


function ReferencePreview({ file }) {
  const video = useRef(null);
  useEffect(() => {
    if (!file?.blob || !video.current) return;
    const element = video.current;
    const url = URL.createObjectURL(file.blob); element.src = url;
    return () => { element.pause(); element.removeAttribute('src'); element.load(); URL.revokeObjectURL(url); };
  }, [file]);
  return <video ref={video} className="video-reference-preview" aria-label="參考影片預覽" controls playsInline preload="metadata" />;
}

export function VideoWorkspaceView({ state, controller, directorRequest, quotaLoader, download = downloadVideo, onChooseImage, returning, onReturned, handoffError }) {
  const fileInput = useRef(null);
  const referenceInput = useRef(null);
  const tailInput = useRef(null);
  const directorHeading = useRef(null);
  const historyHeading = useRef(null);
  const settingsHeading = useRef(null);
  const previewHeading = useRef(null);
  const [filter, setFilter] = useState('all');
  const [mobilePanel, setMobilePanel] = useState('settings');
  const [picking, setPicking] = useState(false);
  const closePicker = useCallback(() => setPicking(false), []);
  const imageState = useSyncExternalStore(dllWorkspace.subscribe, dllWorkspace.getSnapshot);
  const choices = useMemo(() => DLL_LOCAL_ACCEPTANCE ? [] : videoImageChoices(imageState, state.uid), [imageState, state.uid]);
  const [downloading, setDownloading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState(handoffError || '');
  const access = useGenerationAccess({ owner: state.uid || 'anonymous', usesServerProxy: true });
  const blocker = videoBlocker(state, uploading);
  const canSubmit = access.allowed && !blocker;
  const model = VIDEO_MODELS[state.draft.modelKey] || VIDEO_MODELS.wan3;
  const result = state.results.find(item => item.requestId === state.selected);
  const resultSource = state.sources?.[result?.sourceId];
  const previewSource = state.tab === 'video' && result ? resultSource : state.source;
  const locked = state.busy || Boolean(state.pending) || uploading;
  const sourceLocked = locked || !state.ready || Boolean(state.incomingGuest);
  const showPanel = panel => {
    setMobilePanel(panel);
    requestAnimationFrame(() => focusPanel(panel === 'settings' ? settingsHeading : panel === 'director' ? directorHeading : historyHeading));
  };
  const ai = useVideoDirector(state, controller, showPanel, sourceLocked, directorRequest);
  const tabs = {panel:mobilePanel, show:showPanel, count:state.results.length, pending:state.pending, busy:ai.busy};
  useEffect(() => {
    if (!returning || !state.ready) return;
    const frame = requestAnimationFrame(() => { focusPanel(settingsHeading); onReturned(); });
    return () => cancelAnimationFrame(frame);
  }, [returning, state.ready, onReturned]);
  const applyImage = (source, owner) => {
    const latest = controller.getSnapshot();
    if (owner !== (latest.uid || 'anonymous') || owner !== (firebaseAuth?.currentUser?.uid || 'anonymous')) {
      throw new Error('登入帳號已變更，請重新選擇圖片。');
    }
    if (!latest.ready || latest.busy || latest.pending || latest.incomingGuest) {
      throw new Error('請先處理目前的影片作業或草稿，再更換來源圖片。');
    }
    controller.open(source);
    controller.tab('source');
    setLocalError('');
    closePicker();
    showPanel('settings');
  };
  const sourceActions = preview => <div className="video-source-buttons">
    <button type="button" disabled={sourceLocked} onClick={() => fileInput.current?.click()}><Upload size={14} />{preview ? '上傳來源圖' : '上傳圖片'}</button>
    {choices.length > 0
      ? <button type="button" disabled={sourceLocked} aria-haspopup="dialog" onClick={() => setPicking(true)}><ImageIcon size={14} />{preview ? `選取現有成果（${choices.length}）` : '選擇 DLL 圖片'}</button>
      : <button type="button" disabled={sourceLocked || DLL_LOCAL_ACCEPTANCE || !imageState.ready} onClick={onChooseImage}><ImageIcon size={14} />{preview ? '前往生成圖片' : '前往 DLL_PIC Pro'}</button>}
  </div>;
  const ratio = videoSourceRatio(state.source);
  const quotaDraft = { ...state.draft, ...(model.referenceImage ? { ratio } : {}) };
  const history = [...state.results].sort((a, b) => b.createdAt - a.createdAt).filter(item => filter === 'all'
    || (filter === 'complete' ? item.status === 'succeeded' : filter === 'pending'
      ? ['submitting', 'queued', 'running', 'canceling'].includes(item.status)
      : ['uncertain', 'failed', 'rejected', 'canceled', 'expired'].includes(item.status)));
  const activeResult = result?.status === 'succeeded' && result.video;
  const upload = async (event, tail = false) => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file || locked) return;
    const uid = controller.getSnapshot().uid;
    setUploading(true); setLocalError('');
    const url = URL.createObjectURL(file);
    try {
      const png = await prepareVideoPng(url);
      if (controller.getSnapshot().uid !== uid) return;
      if (tail) {
        if (controller.getSnapshot().draft.modelKey === state.draft.modelKey) controller.endFrame({ ...png, name: file.name });
        return;
      }
      applyImage({ ...png, name: file.name, origin: '本機上傳' }, uid || 'anonymous');
    } catch (error) { if (controller.getSnapshot().uid === uid) setLocalError(videoMessage(error)); }
    finally { URL.revokeObjectURL(url); setUploading(false); }
  };
  const uploadReference = async event => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file || locked) return;
    const uid = state.uid; const modelKey = state.draft.modelKey;
    setUploading(true); setLocalError('');
    try {
      const reference = await prepareReferenceFile(file, modelKey);
      if (controller.getSnapshot().uid === uid && controller.getSnapshot().draft.modelKey === modelKey) controller.reference(reference);
    } catch (error) { if (controller.getSnapshot().uid === uid) setLocalError(videoMessage(error)); }
    finally { setUploading(false); }
  };
  const handleDownload = async () => {
    setDownloading(true); setLocalError('');
    try { await download(result.requestId); }
    catch (error) { setLocalError(videoMessage(error)); }
    finally { setDownloading(false); }
  };
  return <section className="video-workspace" aria-label="DLL_VIDEO Pro">
    <div className="video-workspace-intro">
      <p><span>1</span>選擇來源圖片<ArrowRight size={14} /><span>2</span>設定動作與模型<ArrowRight size={14} /><span>3</span>生成、播放與下載</p>
      <span className="video-help">{state.uid ? '影片紀錄保存在此瀏覽器，請下載保存成品' : '訪客設定僅保留在目前分頁，重新整理後會清除。'}</span>
    </div>
    <DirectorTabs mobile {...tabs}/>
    <div className="video-workspace-body" data-mobile-panel={mobilePanel}>
      <aside className="video-history-column" aria-label="影片紀錄與導演助手">
        <DirectorTabs {...tabs}/>
        <div id="video-director" hidden={mobilePanel !== 'director'}>
          <h2 ref={directorHeading} tabIndex={-1}>✦ AI 導演助手</h2>
          <VideoDirector ai={ai} state={state} controller={controller} locked={sourceLocked} model={model}/>
        </div>
        <div id="video-history" className="director-stack" hidden={mobilePanel === 'director'}>
        <h2 ref={historyHeading} id="video-history-title" tabIndex={-1}>影片紀錄</h2>
        <div className="video-history-filters" role="group" aria-label="影片篩選">
          {[['all', '全部'], ['pending', '生成中'], ['complete', '已完成'], ['attention', '待處理']].map(([key, label]) =>
            <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
        </div>
        <div className="video-history-list">
          {history.map(item => {
            const source = state.sources?.[item.sourceId];
            const settings = item.meta || item.draft;
            return <button className="video-history-card" type="button" key={item.requestId} aria-pressed={item.requestId === state.selected}
              onClick={() => { setLocalError(''); controller.select(item.requestId); requestAnimationFrame(() => focusPanel(previewHeading)); }}>
              {source?.src ? <img src={source.src} alt="" /> : <span className="video-thumb-empty"><Film size={22} /></span>}
              <span><strong>{source?.name || '影片創作'}</strong><small>{VIDEO_MODELS[settings?.modelKey]?.label || '影片'} · {settings?.duration || '—'} 秒 · {settings?.resolution}{settings?.mode && ` · ${settings.mode}`}{settings?.loraStrength != null && ` · 強度 ${settings.loraStrength}`}{item.draft?.endFrame && ' · 含尾圖'}</small>
                <span className={'video-record-status ' + (item.status === 'succeeded' ? 'is-complete' : '')}>{VIDEO_STATUS[item.status] || '待查詢'}</span></span>
            </button>;
          })}
          {!history.length && <div className="video-empty"><Film size={28} /><p>{filter === 'all' ? '開始你的第一支影片' : '目前沒有符合的影片'}</p><small>選擇圖片並設定動作，結果會保留在這裡。</small></div>}
        </div>
        </div>
      </aside>
      <section className="video-preview-column">
        <div className="video-preview-heading"><h2 ref={previewHeading} tabIndex={-1}>影片預覽</h2><div className="video-tabs" role="group" aria-label="預覽內容">
          <button type="button" aria-pressed={state.tab === 'source'} onClick={() => controller.tab('source')}>來源圖片</button>
          <button type="button" aria-pressed={state.tab === 'video'} disabled={!result} onClick={() => controller.tab('video')}>影片結果</button>
        </div></div>
        <p className="video-preview-title">{previewSource?.name || (previewSource ? 'DLL 生成圖片' : '選擇一張圖片，讓畫面動起來')}</p>
        <div className="video-preview-well">
          {state.tab === 'video' && activeResult ? <video key={result.video.src} aria-label="生成影片預覽" controls playsInline preload="metadata" src={result.video.src}
            poster={resultSource?.src} onError={() => setLocalError('影片暫時無法播放，請重新取得影片連結')} onLoadedData={() => setLocalError('')} />
            : previewSource?.src ? <img src={previewSource.src} alt="影片來源圖片" />
              : <div className="video-empty"><PlayCircle size={36} /><p>上傳圖片或從 DLL_PIC Pro 選擇成果</p>
                {sourceActions(true)}
                <small>{DLL_LOCAL_ACCEPTANCE ? '圖片模擬驗收模式不提供影片選圖。'
                  : imageState.error && !imageState.ready ? '暫時無法讀取圖片成果，仍可上傳圖片。'
                  : !imageState.ready ? '正在讀取圖片成果…' : choices.length ? '帶入圖片會保留影片設定。' : '尚無可用成果。可前往 DLL_PIC Pro 生成圖片後返回。'}</small>
              </div>}
        </div>
        {state.tab === 'video' && result && <div className="video-result-meta">
          <span>{VIDEO_MODELS[(result.meta || result.draft)?.modelKey]?.label}</span><span>{(result.meta || result.draft)?.duration} 秒</span>
          <span>{(result.meta || result.draft)?.resolution}</span><span>{(result.meta || result.draft)?.audio ? '含音訊' : '無音訊'}</span>
        </div>}
        {state.tab === 'video' && result && <div className="video-result-actions">
          <button type="button" className="secondary" disabled={!activeResult || downloading} onClick={handleDownload}><Download size={16} />{downloading ? '下載中…' : '下載 MP4'}</button>
          <button type="button" className="secondary" disabled={sourceLocked || !resultSource} onClick={() => { controller.reuse(result.requestId); showPanel('settings'); }}><Copy size={16} />沿用設定</button>
          <button type="button" className="secondary" disabled={sourceLocked || !resultSource} onClick={() => { controller.reuse(result.requestId, true); showPanel('settings'); }}><RefreshCw size={16} />同圖再生成</button>
        </div>}
        {state.tab === 'video' && result && <div className="video-result-footer">
          <span role="status">{VIDEO_STATUS[result.status] || ''}</span>
          {activeResult && <button className="video-text-button" type="button" onClick={() => { setLocalError(''); void controller.refreshResult(result.requestId); }}><RefreshCw size={14} />重新取得影片連結</button>}
          {state.pending?.requestId === result.requestId && <button className="video-text-button" type="button" disabled={state.busy} onClick={() => controller.resume()}>重新查詢影片</button>}
          {result.error && <p className="video-error">{result.error}</p>}
        </div>}
        <div className="video-source-summary">
          {previewSource?.src && <img src={previewSource.src} alt="來源縮圖" />}
          <div><strong>來源圖片</strong><p>{previewSource?.origin || (previewSource ? '來自 DLL_PIC Pro' : '尚未選擇圖片')}</p></div>
        </div>
        <p className="video-help">生成期間可切換分頁，回來後繼續查看進度。影片連結有保存期限，請下載保存。</p>
        {localError && <p className="video-error" role="alert">{localError}</p>}
      </section>
      <form id="video-settings" aria-labelledby="video-settings-title" className="video-settings-column" onSubmit={event => { event.preventDefault(); if (canSubmit) { showPanel('history'); void controller.generate(); } }}>
        <h2 ref={settingsHeading} id="video-settings-title" tabIndex={-1}>生成設定</h2>
        {state.ready && state.incomingGuest && <div className="video-guest-choice">
          <p role="status">已保留帳號草稿。要換成登入前準備的圖片與影片設定嗎？{locked && '請先完成或查詢目前任務。'}</p>
          <div className="video-source-buttons">
            <button type="button" disabled={locked} onClick={() => controller.resolveGuest(false)}>保留目前</button>
            <button type="button" disabled={locked} onClick={() => controller.resolveGuest(true)}>帶入訪客設定</button>
          </div>
        </div>}
        <fieldset disabled={sourceLocked}>
          <legend className="video-sr-only">影片設定</legend>
          <div className="video-field"><span>{model.referenceImage ? '參考圖片' : '來源圖片'}</span>
            <div className="video-source-picker">
              {state.source?.src ? <img src={state.source.src} alt="目前生成來源" /> : <ImageIcon size={32} />}
              <div><strong>{state.source?.name || (state.source ? 'DLL 生成圖片' : '尚未選擇圖片')}</strong>
                {sourceActions(false)}</div>
            </div>
            <input ref={fileInput} aria-label="上傳來源圖片檔案" type="file" accept="image/png,image/jpeg,image/webp,image/avif" className="video-sr-only" tabIndex={-1} onChange={upload} />
          </div>
          <label className="video-field">選擇模型<select value={state.draft.modelKey} onChange={event => controller.draft({ modelKey: event.target.value })}>
            {Object.entries(VIDEO_MODELS).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
          </select></label>
          {model.endFrame && <div className="video-reference">
            <strong>尾圖（選填）</strong>
            {state.draft.endFrame && <>
              {state.sources[state.draft.endFrame.id]?.src ? <img width="96" height="96" style={{ objectFit: 'contain' }} src={state.sources[state.draft.endFrame.id]?.src} alt="影片尾圖" /> : <p role="alert">尾圖無法取得，請重新上傳或移除。</p>}
            </>}
            <input ref={tailInput} className="video-sr-only" tabIndex={-1} type="file" aria-label="上傳尾圖檔案"
              accept="image/png,image/jpeg,image/webp" onChange={event => upload(event, true)} />
            <div className="video-source-buttons">
              <button type="button" onClick={() => tailInput.current?.click()}><Upload size={14} />{state.draft.endFrame ? '更換尾圖' : '上傳尾圖'}</button>
              {state.draft.endFrame && <button type="button" onClick={() => controller.endFrame(null)}>移除尾圖</button>}
            </div>
            {state.draft.modelKey === 'kling45' && <p className="video-help">首圖為 @Image1，加入尾圖後可用 @Image2 指定結尾。</p>}
          </div>}
          {model.lora && <label className="video-field">HMNSFW V4 LoRA 強度
            <select value={state.draft.loraStrength ?? ''} onChange={event => controller.draft({ loraStrength: Number(event.target.value) })}>
              <option value="" disabled>請選擇強度</option>
              {model.lora.strengths.map(value => <option key={value} value={value}>{value.toFixed(2)}</option>)}
            </select>
          </label>}
          {model.modes && <label className="video-field">生成模式<select value={state.draft.mode} onChange={event => controller.draft({ mode: event.target.value })}>
            <option value="quality">Quality</option><option value="fast">Fast</option>
          </select></label>}
          {(model.referenceImage || state.draft.referenceVideo) && <p className="video-help">以圖片作為參考，影片開頭可能與原圖不同。</p>}
          {model.unpriced && <p className="video-help">使用單張首圖，尺寸跟隨來源圖片並對齊至 32 像素；較大圖片可能增加耗時與費用。5 秒設定實際輸出約 5.17 秒。</p>}
          <label className="video-field">動作描述<textarea value={state.draft.motion} maxLength={8000} rows={2} required placeholder="人物緩慢抬頭，望向鏡頭並自然微笑。" onChange={event => controller.draft({ motion: event.target.value })} /></label>
          <label className="video-field">運鏡描述（選填）<textarea value={state.draft.camera} maxLength={1500} rows={2} placeholder="鏡頭緩慢推近，保持平穩。" onChange={event => controller.draft({ camera: event.target.value })} /></label>
          <div className="director-actions video-tabs">
            <button type="button" disabled={ai.blocked || !!ai.quick.issue} onClick={()=>ai.run(true)}>✦ 快速優化</button>
            <button type="button" onClick={()=>showPanel('director')}>✦ AI 導演助手</button>
          </div>
          <p className="video-help">快速優化會立即送出描述與設定至 OpenAI，預估 US${ai.quick.fee}，不傳圖片。{!state.uid && '請先登入。'}</p>
          {ai.undoable && <button type="button" className="video-text-button" onClick={ai.undo}>復原上次套用</button>}
          {supportsVideoReference(state.draft.modelKey) && <div className="video-reference" aria-label="動作與運鏡參考影片">
            <strong>參考影片（選填）</strong>
            <p className="video-help">單支 MP4／H.264，2～15 秒、20 MB 以內。請在文字中說明要參考的動作或運鏡；不保證逐幀複製。</p>
            <input ref={referenceInput} className="video-sr-only" tabIndex={-1} type="file" accept="video/mp4,.mp4" onChange={uploadReference} aria-label="上傳參考影片檔案" />
            {state.draft.referenceVideo && <>
              <p className="video-help">{state.draft.referenceVideo.name} · {formatNumber(state.draft.referenceVideo.duration)} 秒</p>
              {state.referenceVideo?.id === state.draft.referenceVideo.id
                ? <ReferencePreview file={state.referenceVideo} />
                : <p className="video-error">此歷史設定的影片不在目前草稿中，請重新上傳或移除參考。</p>}
              <p className="video-help">圖片與影片將一起作為參考，圖片不再保證是第一幀。參考影片也會計入費用。</p>
            </>}
            <div className="video-source-buttons">
              <button type="button" onClick={() => referenceInput.current?.click()}><Upload size={14} />{state.draft.referenceVideo ? '更換參考影片' : '上傳參考影片'}</button>
              {state.draft.referenceVideo && <button type="button" onClick={() => controller.reference(null)}>移除參考影片</button>}
            </div>
          </div>}
          <div className="video-settings-row">
            <label className="video-field">秒數<select value={state.draft.duration} onChange={event => controller.draft({ duration: Number(event.target.value) })}>{Array.from({ length: model.maxDuration - model.minDuration + 1 }, (_, index) => model.minDuration + index).map(value => <option key={value} value={value}>{value} 秒</option>)}</select></label>
            <label className="video-field">解析度<select value={state.draft.resolution} onChange={event => controller.draft({ resolution: event.target.value })}>{model.resolutions.map(value => <option key={value} value={value}>{value.replace('P', 'p')}</option>)}</select></label>
          </div>
          {model.ratios && !model.referenceImage ? <label className="video-field">輸出比例<select value={state.draft.ratio} onChange={event => controller.draft({ ratio: event.target.value })}>
            {model.ratios.map(value => <option key={value} value={value}>{['auto', 'adaptive'].includes(value) ? '自動適應' : value}</option>)}
          </select></label> : <p className="video-help">輸出比例：{model.referenceImage ? ratio === 'adaptive' ? '自動適應（額度採保守預估）' : ratio : state.draft.referenceVideo ? '由參考素材自動決定' : '跟隨來源圖片'}</p>}
          {model.audioToggle ? <label className="video-audio"><input type="checkbox" checked={state.draft.audio} onChange={event => controller.draft({ audio: event.target.checked })} />生成音訊</label>
            : <p className="video-help">{model.usdPerSecond ? '音訊由模型決定，無獨立開關。' : `${model.label} 會生成音訊，此模型不提供關閉選項。`}</p>}
        </fieldset>
        <div className="video-submit-area">
          {(access.allowed || access.action === 'login') && <VideoQuota key={[state.uid, state.draft.modelKey, state.draft.resolution, state.draft.duration, state.draft.audio, quotaDraft.ratio, state.draft.mode, state.draft.referenceVideo?.id].join(':')} uid={state.uid}
            draft={quotaDraft} refreshToken={state.results.filter(item => item.status === 'succeeded').length} loadQuota={quotaLoader} />}
          {state.notice && <p className="video-help" role="status">{state.notice}</p>}
          {state.error && <p className="video-error" role="alert">{state.error}</p>}
          <GenerationAccessNotice access={access} />
          {state.pending ? <button className="video-primary" type="button" disabled={state.busy || !access.allowed || !state.ready} onClick={() => controller.resume()}>
            {state.busy && <LoaderCircle size={18} className="video-spin" />}{state.busy ? VIDEO_STATUS[state.status] || '正在查詢' : '重新查詢影片'}
          </button> : <button className="video-primary" type="submit" disabled={!canSubmit}>
            {state.busy ? <LoaderCircle size={18} className="video-spin" /> : <Film size={18} />}{state.busy ? VIDEO_STATUS[state.status] || '正在處理' : '生成影片'}
          </button>}
          {(state.ready || !state.error) && <p role="status" className="video-submit-note">{blocker || '按下生成才會提交付費任務'}</p>}
        </div>
      </form>
    </div>
    {picking && <Suspense fallback={<p role="status">載入選圖視窗…</p>}>
      <VideoImagePicker choices={choices} onChoose={applyImage} onCancel={closePicker} />
    </Suspense>}
  </section>;
}

export default function VideoWorkspace({ active = false, onChooseImage, onNavigate }) {
  const [controller] = useState(() => createVideoController());
  const [returning, setReturning] = useState(false);
  const [handoffError, setHandoffError] = useState('');
  const onReturned = useCallback(() => { setReturning(false); setHandoffError(''); }, []);
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot);
  useEffect(() => {
    const handler = event => {
      const latest = controller.getSnapshot();
      const { owner, ...image } = event.detail;
      if (owner && (owner !== (latest.uid || 'anonymous') || owner !== (firebaseAuth?.currentUser?.uid || 'anonymous'))) {
        setHandoffError('登入帳號已變更，請重新選圖。');
      } else if (!latest.ready || latest.incomingGuest) {
        setHandoffError('請先完成影片草稿載入與確認，再選擇圖片。');
      } else {
        controller.open(image);
        if (!latest.busy && !latest.pending) controller.tab('source');
      }
      setReturning(true);
    };
    window.addEventListener('dll-video-open', handler);
    const unsubscribe = firebaseAuth ? onAuthStateChanged(firebaseAuth, user => { void controller.setUser(user?.uid || null); }) : null;
    if (!firebaseAuth) void controller.setUser(null);
    return () => { window.removeEventListener('dll-video-open', handler); unsubscribe?.(); };
  }, [controller]);
  if (!active) return state.pending ? <button className="video-resume-button" type="button" onClick={onNavigate}><Film size={17} />查看影片作業</button> : null;
  return <VideoWorkspaceView key={state.uid || 'anonymous'} state={state} controller={controller} returning={returning} handoffError={handoffError}
    onReturned={onReturned} onChooseImage={() => { setReturning(true); onChooseImage(); }} />;
}
