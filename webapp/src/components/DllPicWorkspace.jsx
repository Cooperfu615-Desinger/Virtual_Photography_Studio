import { gifSizeLabel } from '../lib/openaiImage26.js';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Download, Film, History, Images, ArrowUpRight, UserRound, Trash2, RotateCcw, Play, Pause, Upload, X } from 'lucide-react';
import { RequestDetails } from './DllGenerationReview.jsx';
import DllPicProPanel from './DllPicProPanel.jsx';
import GenerationAccessNotice from './GenerationAccessNotice.jsx';
import { taskSummary } from './generationUi.js';
import { readVideoImage } from './videoImageSource.js';
import { useGenerationAccess } from '../lib/useGenerationAccess.js';
import { resolveGenerationAccess } from '../lib/generationAccess.js';
import { restoreDllWritingSource } from '../lib/promptWritingVersions.js';
import DllHistoryPreview from './DllHistoryPreview.jsx';
import DllDialog from './DllDialog.jsx';
import DllImageViewer from './DllImageViewer.jsx';
import { dllWorkspace, DLL_LOCAL_ACCEPTANCE } from '../lib/dllWorkspaceRuntime.js';
import { DLL_TASK_LABELS, taskNeedsAttention } from '../lib/dllWorkspaceController.js';
import { getDllPicModelConfig, getDllPicLoraSelection, getDllPicApiKeyStorageKeys } from '../lib/dllPicProClient.js';
import { openVideoWorkspace, prepareVideoPng } from '../lib/comfyVideoClient.js';
import { downloadImageFile } from '../lib/imageDownload.js';
import { downloadMagnificImageViaFirebase } from '../lib/magnificProxyClient.js';
import { readComfyPending } from '../lib/comfyCloudProxyClient.js';
import { prepareUpscaleUpload } from '../lib/dllUpscaleUpload.js';
import '../styles/dllWorkspace.css';

function queueAccess({ uid, canGenerate }, owner, task) {
  const { kind, modelKey } = task.snapshot;
  const usesServerProxy = kind === 'upscale' || getDllPicModelConfig(modelKey).usesServerProxy;
  let hasApiKey = false;
  if (!usesServerProxy && !DLL_LOCAL_ACCEPTANCE) {
    try { hasApiKey = getDllPicApiKeyStorageKeys(modelKey).some(key => localStorage.getItem(key)?.trim()); }
    catch { /* The runner also requires a readable key. */ }
  }
  const access = resolveGenerationAccess({ uid, owner, canGenerate, usesServerProxy, hasApiKey, localAcceptance: DLL_LOCAL_ACCEPTANCE });
  const label = kind === 'upscale' ? 'SeedVR2' : getDllPicModelConfig(modelKey).label;
  return access.allowed ? access : { ...access, reason: `${label} · ${access.reason}` };
}

export default function DllPicWorkspace(props) {
  const state = useSyncExternalStore(dllWorkspace.subscribe, dllWorkspace.getSnapshot);
  return <ImageSession key={state.owner} state={state} {...props} />;
}

function ImageSession({ state, workbenchSources, rawWorkbenchSources, incoming, writingVersions, onWritingChange, onReturnVideo }) {
  const fromVideo = Boolean(incoming?.fromVideo && onReturnVideo);
  const returnButton = useRef(null);
  const results = useRef(null);
  useEffect(() => {
    if (fromVideo && state.ready) returnButton.current?.focus();
  }, [fromVideo, state.ready]);
  const [revision, setRevision] = useState(0);
  const [historyId, setHistoryId] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [pickerPage, setPickerPage] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(Boolean(incoming?.showTasks));
  const apiKeysButton = useRef(null);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const [picking, setPicking] = useState(false);
  const closePicker = useCallback(() => setPicking(false), []);
  const [page, setPage] = useState(0);
  const [taskLimit, setTaskLimit] = useState(20);
  const [mobile, setMobile] = useState('settings');
  const [generationRegion, setGenerationRegion] = useState(null);
  const [checked, setChecked] = useState([]);
  const [viewer, setViewer] = useState(null);
  const [upscale, setUpscale] = useState(null);
  const [scale, setScale] = useState(2);
  const [uploading, setUploading] = useState(false);
  const [addingUpscale, setAddingUpscale] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const uploadSequence = useRef(0);
  const [error, setError] = useState('');
  const closeUpscale = useCallback(() => { uploadSequence.current++; setUpscale(null); setUploading(false); setAddingUpscale(false); setUploadError(''); }, []);
  const closeViewer = useCallback(() => setViewer(null), []);
  const upscaleTooLarge = Boolean(upscale?.width && (upscale.width * scale > 8192 || upscale.height * scale > 8192 || upscale.width * upscale.height * scale * scale > 32 * 1024 * 1024));
  const pending = DLL_LOCAL_ACCEPTANCE ? null : readComfyPending();
  const access = useGenerationAccess({ owner: state.owner, usesServerProxy: Boolean(upscale || sidebarOpen), localAcceptance: DLL_LOCAL_ACCEPTANCE });
  const tasks = [...state.tasks].reverse();
  const current = tasks.find(t => t.id === state.selected) || tasks[0];
  const activeTasks = tasks.filter(task => task.status === 'waiting' || taskNeedsAttention(task));
  const summary = taskSummary(activeTasks);
  const waiting = state.tasks.filter(task => task.status === 'waiting');
  const blocked = sidebarOpen && waiting.map(task => queueAccess(access, state.owner, task)).find(item => !item.allowed);
  const needsReview = Boolean(pending || activeTasks.some(taskNeedsAttention));
  const openKeys = () => {
    closeSidebar();
    setMobile('settings');
    requestAnimationFrame(() => apiKeysButton.current?.click());
  };
  const history = tasks.filter(task => task.status !== 'waiting' && !taskNeedsAttention(task));
  const historical = tasks.find(task => task.id === historyId);
  const displayed = historical || (current && !current.images.length && activeTasks.includes(current) ? tasks.find(task => task.images.length) || current : current);
  const visible = displayed ? [displayed] : [];
  const lastPage = Math.max(0, Math.ceil(history.length / 10) - 1);
  const currentPage = Math.min(page, lastPage);
  const displayedIndex = Math.min(imageIndex, Math.max(0, (displayed?.images.length || 1) - 1));
  const allImages = tasks.flatMap(task => (task.images || []).map((image, index) => ({ ...image, key: `${task.id}:${index}`, task, index, label: task.snapshot.kind === 'upscale' ? `放大版本 · ${task.snapshot.scale} 倍` : `${task.snapshot.sourceLabel || '生成圖片'} · 第 ${index + 1} 張` })));
  async function original(image) {
    if (image.src) return image;
    const task = await dllWorkspace.readTask(image.task);
    return { ...image, ...task.images[image.index] };
  }
  const view = images => run(async () => setViewer(await Promise.all(images.map(original))));
  const reuse = (task, seed) => run(async () => {
    const { snapshot } = await dllWorkspace.readTask(task);
    if (dllWorkspace.getSnapshot().owner !== state.owner) return;
    const source = { id: snapshot.sourceId, promptContext: snapshot.promptContext, label: snapshot.sourceLabel, value: snapshot.prompt, aspectRatio: snapshot.lockAspectRatio ? snapshot.aspectRatio : undefined, lockAspectRatio: snapshot.lockAspectRatio };
    applyDraft({ ...snapshot, sources: seed === undefined ? [source] : draft.sources, selectedSourceId: snapshot.sourceId, custom: true, customPrompt: snapshot.prompt, directInput: snapshot.workspace === '完整版' && snapshot.sourceId === 'custom' && !snapshot.lockAspectRatio, workspaceId: snapshot.workspace, ...(seed === undefined ? {} : { seed, count: 1 }) });
  });
  const selectedImages = allImages.filter(image => checked.includes(image.key));
  const draft = state.draft || { sources: workbenchSources, workspaceId: 'Prompt 工作台', custom: true, directInput: true };
  const applyDraft = next => { dllWorkspace.draft(next); setRevision(value => value + 1); setMobile('settings'); };
  const bringSources = () => {
    if (draft.custom && draft.customPrompt && !window.confirm('帶入新來源將取代目前自訂 Prompt，確定帶入？')) return;
    if (!draft.custom && draft.draftAppendix?.trim() && !window.confirm('帶入新來源將取代本次自訂附加，確定帶入？')) return;
    const workspaceId = incoming?.workspaceId || 'Prompt 工作台';
    const sources = workspaceId === 'Prompt 工作台' ? workbenchSources : incoming.sources || rawWorkbenchSources;
    applyDraft({ ...draft, ...incoming?.settings, sources, workspaceId, projection: {}, draftAppendix: undefined, custom: false, customPrompt: '', directInput: false });
  };
  const useCurrentOriginal = () => {
    if (!window.confirm('要換成工作台目前的人物與場景原文嗎？本次會取消附加，工作台的設定仍會保留。')) return;
    applyDraft({ ...draft, sources: rawWorkbenchSources, workspaceId: 'Prompt 工作台',
      projection: {}, draftAppendix: undefined, custom: false, customPrompt: '', directInput: false });
  };
  const run = async work => { setError(''); try { await work(); } catch (e) { setError(e.message); } };
  const openUploadUpscale = () => {
    uploadSequence.current++; setUploadError(''); setUploading(false); setScale(2);
    setUpscale({ owner: state.owner, sourceKind: 'upload' });
  };
  const openImageUpscale = image => run(async () => {
    const owner = state.owner;
    const source = await original(image);
    if (dllWorkspace.getSnapshot().owner !== owner) return;
    uploadSequence.current++; setUploadError(''); setUploading(false); setScale(2);
    setUpscale({ ...source, owner });
  });
  const chooseUpscaleUpload = async event => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    const owner = state.owner, sequence = ++uploadSequence.current;
    setUpscale({ owner, sourceKind: 'upload' }); setUploading(true); setUploadError('');
    try {
      const image = await prepareUpscaleUpload(file);
      if (sequence === uploadSequence.current && dllWorkspace.getSnapshot().owner === owner) setUpscale({ ...image, owner, sourceKind: 'upload' });
    } catch (e) {
      if (sequence === uploadSequence.current && dllWorkspace.getSnapshot().owner === owner) setUploadError(e.message);
    } finally {
      if (sequence === uploadSequence.current) setUploading(false);
    }
  };
  const compareUpscale = image => run(async () => {
    const owner = state.owner;
    let source;
    if (image.task.snapshot.sourceKind === 'upload') {
      const task = await dllWorkspace.readTask(image.task);
      source = task.snapshot.sourceImage && { ...task.snapshot.sourceImage, label: '上傳原圖' };
    } else {
      const parent = allImages.find(item => item.key === image.task.snapshot.parentId);
      if (parent) source = await original(parent);
    }
    if (!source?.src) throw new Error('原圖已從此瀏覽器刪除');
    const result = await original(image);
    if (dllWorkspace.getSnapshot().owner === owner) setViewer([source, result]);
  });
  const faceChoices = allImages.filter(image => !['image/gif', 'image/svg+xml'].includes(image.mimeType));
  const applyFace = image => run(async () => {
    const owner = state.owner;
    const png = await prepareVideoPng((await original(image)).src);
    const latest = dllWorkspace.getSnapshot();
    if (latest.owner !== owner) return;
    applyDraft({ ...(latest.draft || draft), faceReference: png.src });
    closePicker();
  });
  const selectedImage = allImages.find(image => image.task.id === displayed?.id && image.index === displayedIndex);
  const [preview, setPreview] = useState(null);
  const previewTask = selectedImage?.task;
  useEffect(() => {
    let active = true;
    if (previewTask?.summaryOnly) dllWorkspace.readTask(previewTask).then(task => {
      if (active) setPreview({ task: previewTask, index: displayedIndex, src: task.images[displayedIndex]?.src });
    }).catch(() => {});

    return () => { active = false; };
  }, [previewTask, displayedIndex]);
  const showHistory = task => {
    setHistoryId(task.id);
    setImageIndex(0);
    setSidebarOpen(false);
    setMobile('results');
    requestAnimationFrame(() => {
      results.current?.focus({ preventScroll: true });
      results.current?.scrollIntoView({ block: 'start' });
    });
  };
  const sendToVideo = image => run(async () => {
    const source = await readVideoImage(image, dllWorkspace);
    openVideoWorkspace({ ...source, owner: state.owner }, image.index);
  });
  const historyButton = <button type="button" className="secondary dll-history-toggle" aria-haspopup="dialog" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)}>
    <History size={16} aria-hidden="true" />任務與歷史{summary && <span>{summary}</span>}
  </button>;
  if (!state.ready) return <p role="status">{state.error || '正在載入此瀏覽器的圖片工作區…'}</p>;
  return <main className="dll-workspace">
    {fromVideo && <div className="dll-workspace-toolbar dll-video-return">
      <button ref={returnButton} type="button" className="secondary" onClick={onReturnVideo}><Film size={16} aria-hidden="true" />返回影片設定</button>
      <p>生成後在「成果」按「帶入影片」。返回 DLL_VIDEO Pro 會保留影片設定。</p>
    </div>}
    {DLL_LOCAL_ACCEPTANCE && <p className="dll-workspace-error" role="status">本機模擬驗收 · 不呼叫生成服務、不扣額；範例圖片與放大效果均為測試資料，使用獨立儲存空間。</p>}

    <div className="dll-mobile-tabs"><button aria-pressed={mobile === 'settings'} className={mobile === 'settings' ? 'tab-primary-active' : 'secondary'} onClick={() => setMobile('settings')}>設定</button><button aria-pressed={mobile === 'results'} className={mobile === 'results' ? 'tab-primary-active' : 'secondary'} onClick={() => setMobile('results')}>成果（{allImages.length}）</button>{historyButton}</div>
    {(error || state.error) && <p role="alert" className="dll-workspace-error">{error || state.error}</p>}
    <div className={`dll-workspace-grid mobile-${mobile}`}>
      <aside className="dll-workspace-form">
        <DllPicProPanel key={`${state.owner}:${revision}`} full generationRegion={generationRegion}
          onShowTasks={() => setSidebarOpen(true)} apiKeysButtonRef={apiKeysButton}
          rawWorkbenchSources={rawWorkbenchSources} fullWorkspacePromptSources={workbenchSources}
          onPickFace={() => { setPickerPage(0); setPicking(true); }} title="生成設定"
          onBringSources={bringSources} onUseOriginal={useCurrentOriginal} sourceWorkspace={incoming?.workspaceId} workspaceId={draft.workspaceId || '完整版'}
          promptSources={draft.workspaceId === 'Prompt 工作台' && draft.sources
            ? draft.sources.map(source => restoreDllWritingSource(source, rawWorkbenchSources)) : draft.sources || rawWorkbenchSources}
          writingVersions={writingVersions} onWritingChange={onWritingChange} initialSettings={draft} />
      </aside>
      <div className="dll-workspace-main">
        <section className="dll-generation-bar" aria-label="生成操作" ref={setGenerationRegion} />
        <section className="dll-results" aria-label="圖片成果" ref={results} tabIndex={-1}>
          <div className="dll-results-toolbar"><strong>{historical ? '歷史成果' : '本次成果'}</strong>
            {historical && <button className="dll-text-button" onClick={() => { setHistoryId(null); setImageIndex(0); }}>回到本次成果</button>}
            {displayed?.images.length > 1 && <div className="dll-row"><button className="secondary" disabled={!displayedIndex} onClick={() => setImageIndex(displayedIndex - 1)}>上一張</button><span>{displayedIndex + 1} / {displayed.images.length}</span><button className="secondary" disabled={displayedIndex + 1 >= displayed.images.length} onClick={() => setImageIndex(displayedIndex + 1)}>下一張</button></div>}
            <div className="dll-row"><button type="button" className="secondary" onClick={openUploadUpscale}><Upload size={14} />上傳圖片放大</button><button className="secondary" disabled={selectedImages.length !== 2} onClick={() => view(selectedImages)}>比較已選（{selectedImages.length}/2）</button>{historyButton}</div></div>
          {!visible.some(t => t.images?.length) && <div className="dll-empty"><Images size={40} /><h2>{displayed ? DLL_TASK_LABELS[displayed.status] || '等待結果' : '從一張圖片開始'}</h2><p>{displayed && taskNeedsAttention(displayed) ? '請在任務與歷史查看目前進度或核對任務。' : '生成後可在這裡查看圖片。'}</p></div>}
          {visible.map(task => <section key={task.id} className="dll-result-group">
            <div className="dll-result-heading"><div><strong>{task.snapshot.kind === 'upscale' ? '提升解析度' : task.snapshot.sourceLabel || '生成圖片'}</strong><small>{new Date(task.createdAt).toLocaleString('zh-TW')} · {DLL_TASK_LABELS[task.status]}</small></div>
              <div className="dll-row"><button className="dll-text-button" disabled={!task.snapshot.prompt} onClick={() => reuse(task)}><RotateCcw size={14} />沿用設定</button>
              <button className="dll-text-button" disabled={state.busy || taskNeedsAttention(task)} onClick={() => { if (window.confirm('刪除此筆本機紀錄與圖片？已下載的檔案不受影響。')) run(() => dllWorkspace.remove(task.id)); }}><Trash2 size={14} />刪除</button></div></div>
            <div className="dll-image-grid">{allImages.filter(image => image.task.id === task.id && image.index === displayedIndex).map(image => <article className={`dll-result-card ${checked.includes(image.key) ? 'selected' : ''}`} key={image.key}>
              <label className="dll-image-selection"><input type="checkbox" checked={checked.includes(image.key)} onChange={event => setChecked(list => event.target.checked ? [...list.slice(-1), image.key] : list.filter(id => id !== image.key))} />{image.label}</label>
              <button className="dll-image-open" onClick={() => view([image])}>{preview?.task === task && preview.index === image.index && preview.src ? <img src={preview.src} alt={image.label} /> : <DllHistoryPreview image={image} />}</button>
              <p className="dll-image-meta">{image.width && `${image.width} × ${image.height} · `}{task.snapshot.kind === 'upscale' ? 'SeedVR2' : getDllPicModelConfig(task.snapshot.modelKey).label} {task.snapshot.modelKey !== 'comfyFlux31Image' && image.meta?.seed != null && `· Seed ${image.meta.seed}`}</p>
              <div className="dll-card-actions"><button className="secondary" onClick={() => run(async () => downloadImageFile({ src: (await original(image)).src, index: image.index, remoteDownload: downloadMagnificImageViaFirebase }))}><Download size={14} />下載</button><button className="secondary" disabled={draft.modelKey !== 'comfySeedream5Pro' || ['image/gif', 'image/svg+xml'].includes(image.mimeType)} title="適用於 Seedream 5.0 Pro" onClick={() => applyFace(image)}><UserRound size={14} />用作臉部參考</button><button className="secondary" disabled={['image/gif', 'image/svg+xml'].includes(image.mimeType)} onClick={() => openImageUpscale(image)}><ArrowUpRight size={14} />提升解析度</button><button className="secondary" disabled={DLL_LOCAL_ACCEPTANCE || ['image/gif', 'image/svg+xml'].includes(image.mimeType)} title={DLL_LOCAL_ACCEPTANCE ? '影片入口請至一般模式驗收' : undefined} onClick={() => sendToVideo(image)}><Film size={14} />{fromVideo ? '帶入影片' : '製作影片'}</button></div>
              {task.snapshot.modelKey !== 'comfyFlux31Image' && Number.isSafeInteger(image.meta?.seed) && task.snapshot.kind !== 'upscale' && <button className="dll-text-button" onClick={() => reuse(task, image.meta.seed)}>沿用此張 Seed</button>}
              {(task.snapshot.parentId || task.snapshot.sourceKind === 'upload') && <button className="dll-text-button" onClick={() => compareUpscale(image)}>比較原圖與放大版本</button>}
            </article>)}</div>
            <details className="dll-task-details"><summary>查看實際生成設定</summary>
              <RequestDetails label={task.snapshot.sourceLabel} context={task.snapshot.promptContext}
                info={task.snapshot.requestInfo} roles={task.snapshot.referenceRoles} />
              {task.images.map((img, index) => img.meta?.reportedModel || img.meta?.revisedPrompt
                ? <div key={index}>
                  {img.meta.reportedModel && <p>第 {index + 1} 張服務回報模型 · {img.meta.reportedModel}</p>}
                  {img.meta.revisedPrompt && <details><summary>第 {index + 1} 張服務改寫的 Prompt</summary><pre>{img.meta.revisedPrompt}</pre></details>}
                </div> : null)}
              <p>{task.snapshot.kind === 'upscale' ? `SeedVR2 · ${task.snapshot.scale} 倍 · 保留原圖` : `${task.snapshot.outputFormat === 'gif' ? `${gifSizeLabel(task.snapshot.gifSize)}（GIF）` : task.snapshot.modelKey === 'comfyMinimaxH3Image' ? `${task.snapshot.aspectRatio} · ${getDllPicModelConfig(task.snapshot.modelKey).resolutionLabels?.[task.snapshot.resolution] || task.snapshot.resolution}` : task.snapshot.resolution === 'auto' ? '自動尺寸' : task.snapshot.resolution === 'custom' ? `${task.snapshot.customWidth} × ${task.snapshot.customHeight}` : `${task.snapshot.aspectRatio} · ${task.snapshot.resolution}`} · ${task.snapshot.count} 張 · ${task.snapshot.workspace}`}</p>{task.snapshot.modelKey === 'comfySeedream55' && <p>背景 {task.snapshot.background} · 浮水印 {task.snapshot.watermark ? '開啟' : '關閉'} · 參考圖 {task.snapshot.requestInfo?.referenceCount ?? task.snapshot.referenceImages?.length ?? '未記錄'} 張 · Seed {task.snapshot.seed === '' ? '隨機' : task.snapshot.seed}</p>}{task.snapshot.thinkingMode && <p>思考模式 · {task.snapshot.thinkingMode}</p>}{task.snapshot.flux31Mode && <p>生成模式 · {task.snapshot.flux31Mode}</p>}{task.snapshot.complexity && <><p>{task.snapshot.imageMode === 'edit' ? '圖片編輯' : '文字生圖'} · 複雜度 {task.snapshot.complexity} · 格式 {task.snapshot.outputFormat?.toUpperCase()} · 背景 {task.snapshot.background} · 內容審核 {task.snapshot.moderation}</p>{['jpeg', 'webp'].includes(task.snapshot.outputFormat) && <p>壓縮品質 · {task.snapshot.outputCompression}</p>}{task.snapshot.outputFormat === 'gif' && <p>影格數 · {task.snapshot.frameCount} · 每格 {task.snapshot.frameDurationMs} ms</p>}</>}{task.snapshot.quality && <p>畫質 · {{ auto: '自動', low: '低', medium: '中', high: '高', xhigh: '超高', max: '最高' }[task.snapshot.quality]}</p>}{task.snapshot.loraStrength !== undefined && <p>{getDllPicLoraSelection(task.snapshot.modelKey).label || 'LoRA'} · 強度 {task.snapshot.loraStrength}</p>}<pre>{task.snapshot.prompt || '此筆為圖片放大或舊任務，沒有保存 Prompt'}</pre>{task.message && <p>{task.message}</p>}</details>
          </section>)}
        </section>
      </div>
    </div>
    {sidebarOpen && <DllDialog label="任務與歷史" side onClose={closeSidebar}>
        <section className="dll-tasks" aria-label="任務清單">
          <div className="dll-drawer-heading"><h2>任務與歷史</h2><button type="button" className="secondary dll-drawer-close" aria-label="收合任務與歷史" onClick={closeSidebar}><X size={18} /></button></div>
          {(error || state.error) && <p role="alert" className="dll-workspace-error">{error || state.error}</p>}
          <div className="dll-results-toolbar"><strong role="status">{summary || '目前沒有待辦任務'}</strong>
          <div className="dll-row"><button className="secondary" disabled={!waiting.length || state.busy || Boolean(blocked) || needsReview} onClick={() => run(dllWorkspace.start)}><Play size={14} />開始清單</button><button className="secondary" disabled={!state.busy || state.paused} onClick={dllWorkspace.pause}><Pause size={14} />暫停清單</button></div></div>
          {blocked && <GenerationAccessNotice access={blocked} onKeys={openKeys} onBeforeAccount={closeSidebar} />}
          {needsReview && !state.busy && <p className="dll-help">請先查詢待確認的任務，再開始清單。</p>}
          <p className="dll-help">依序執行；暫停只停止下一筆。重新開啟後，待生成清單需手動開始。</p>
          {!activeTasks.length && <p className="dll-help">回到設定，按「加入待生成」保留草稿與設定，按「開始清單」才會送出。</p>}
          {pending && <button className="secondary" disabled={state.busy || Boolean(pending.uid && pending.uid !== state.owner)} onClick={() => run(() => dllWorkspace.recoverLegacy(pending))}>查詢上次 Comfy 任務</button>}
          {activeTasks.slice(0, taskLimit).map(task => <div className="dll-task-row" key={task.id}><button className="dll-text-button" onClick={() => { showHistory(task); }}>{task.snapshot.kind === 'upscale' ? '圖片提升解析度' : task.snapshot.sourceLabel || '自訂 Prompt'}</button><span>{DLL_TASK_LABELS[task.status] || task.status}{task.sequenceIndex ? ` · 第 ${task.sequenceIndex} 張` : ''}{task.queuePosition != null ? ` · 排隊 ${task.queuePosition}` : ''}</span><div className="dll-row">
            {taskNeedsAttention(task) && <button className="secondary" disabled={state.busy} onClick={() => run(() => dllWorkspace.resume(task.id))}>查詢</button>}
            {task.status === 'uncertain' && !state.busy && !pending && <button className="secondary" onClick={() => { if (window.confirm('請先在供應商確認這筆任務已結束。結束本機追蹤不會取消雲端作業，也不會重新提交。確定已核對？')) run(() => dllWorkspace.acknowledge(task.id)); }}>已核對並結束追蹤</button>}
            {(task.status === 'waiting' || taskNeedsAttention(task)) && <button className="secondary" onClick={() => run(() => dllWorkspace.cancel(task.id))}>{task.status === 'waiting' ? '移除待生成' : '請求取消'}</button>}
          </div></div>)}
          {activeTasks.length > taskLimit && <button className="secondary" onClick={() => setTaskLimit(value => value + 20)}>顯示更多任務</button>}
          <h3>歷史成果</h3>
          {!history.length && <p className="dll-help">還沒有歷史成果。</p>}
          {history.slice(currentPage * 10, currentPage * 10 + 10).map(task => {
            const image = allImages.find(item => item.task.id === task.id);
            return <button key={task.id} className="dll-history-item" aria-pressed={displayed?.id === task.id} onClick={() => showHistory(task)}>
              {image && <DllHistoryPreview image={image} />}
              <span>{task.snapshot.sourceLabel || '生成圖片'}<small>{DLL_TASK_LABELS[task.status]} · {new Date(task.createdAt).toLocaleString('zh-TW')}</small></span>
            </button>;
          })}
          {lastPage > 0 && <nav className="dll-row" aria-label="歷史成果分頁"><button className="secondary" disabled={!currentPage} onClick={() => setPage(currentPage - 1)}>上一頁</button><span>{currentPage + 1} / {lastPage + 1}</span><button className="secondary" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>下一頁</button></nav>}
        </section>
    </DllDialog>}
    {picking && <DllDialog onClose={closePicker} label="從成果選取"><h2>從成果選取</h2>
      {error && <p role="alert">{error}</p>}
      <div className="dll-face-choices">{faceChoices.slice(pickerPage * 10, pickerPage * 10 + 10).map(image =>
        <button className="secondary" key={image.key} onClick={() => applyFace(image)}><DllHistoryPreview image={image} /><span>{image.label}</span></button>)}</div>
      {!faceChoices.length && <p>目前沒有可選圖片。</p>}
      <div className="dll-row"><button className="secondary" disabled={!pickerPage} onClick={() => setPickerPage(pickerPage - 1)}>上一頁</button><button className="secondary" disabled={(pickerPage + 1) * 10 >= faceChoices.length} onClick={() => setPickerPage(pickerPage + 1)}>下一頁</button><button className="secondary" onClick={closePicker}>關閉</button></div>
    </DllDialog>}
    {upscale && upscale.owner === state.owner && <DllDialog onClose={closeUpscale}><h2>提升解析度</h2>
      <label className="field dll-upscale-upload"><span>{upscale.src ? '更換為本機圖片' : '選擇本機圖片'}</span><input type="file" aria-label="選擇放大來源圖片" accept="image/png,image/jpeg,image/webp,image/avif" disabled={uploading || addingUpscale} onChange={chooseUpscaleUpload} /></label>
      <p className="dll-help">PNG、JPEG、WebP 或 AVIF；原檔最多 25 MB，轉成 PNG 後最多 8 MB。來源至少 256 × 256，比例介於 2:5 和 5:2。</p>
      {uploading && <p role="status">正在準備圖片…</p>}{uploadError && <p role="alert" className="dll-workspace-error">{uploadError}</p>}
      {upscale.src && <><img src={upscale.src} alt="放大來源原圖" />{upscale.sourceKind === 'upload' && <p className="dll-upload-name">{upscale.name}</p>}<p>{upscale.sourceKind === 'upload' ? '原始檔不修改，瀏覽器保存 PNG 副本供比較。' : '保留原圖，另存放大版本。'}</p></>}
      {upscale.width && <p>原圖 {upscale.width} × {upscale.height} → 目標 {upscale.width * scale} × {upscale.height * scale}</p>}
      <label className="field">倍率<select value={scale} onChange={event => setScale(Number(event.target.value))}><option value={2}>2 倍</option><option value={4}>4 倍</option></select></label>
      <p className="dll-help">SeedVR2 · 費用暫無法估算。輸出最多 8192 邊長／32 MP；實際 Cloud 畫質尚待驗收。</p>
      {upscaleTooLarge && <p role="alert" className="dll-workspace-error">放大後超過尺寸上限，請選擇較低倍率或較小圖片。</p>}
      <GenerationAccessNotice access={access} onBeforeAccount={closeUpscale} />
      <div className="dll-row"><button className="secondary" disabled={addingUpscale} onClick={closeUpscale}>關閉</button><button className="primary-copy-btn" disabled={!upscale.src || uploading || addingUpscale || upscaleTooLarge || !access.allowed} onClick={async () => {
        const sequence = uploadSequence.current;
        setAddingUpscale(true); setUploadError('');
        try {
          if (dllWorkspace.getSnapshot().owner !== upscale.owner) throw new Error('登入帳號已變更，請重新選擇圖片');
          const sourceImage = upscale.sourceKind === 'upload' ? { src: upscale.src, width: upscale.width, height: upscale.height, mimeType: upscale.mimeType, name: upscale.name } : { src: upscale.src };
          await dllWorkspace.enqueue({ kind: 'upscale', modelKey: 'seedvr2', sourceImage, sourceKind: upscale.sourceKind, parentId: upscale.key, workspace: '完整版', sourceLabel: '圖片提升解析度', scale });
          if (sequence === uploadSequence.current) closeUpscale();
        } catch (e) { if (sequence === uploadSequence.current) setUploadError(e.message); }
        finally { if (sequence === uploadSequence.current) setAddingUpscale(false); }
      }}>加入放大任務</button></div></DllDialog>}
    {viewer && <DllImageViewer images={viewer} onClose={closeViewer} />}
  </main>;
}
