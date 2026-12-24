import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Download, Film, Images, ArrowUpRight, LayoutGrid, UserRound, Trash2, RotateCcw, Upload } from 'lucide-react';
import DllPicProPanel from './DllPicProPanel.jsx';
import GenerationAccessNotice from './GenerationAccessNotice.jsx';
import { readVideoImage } from './videoImageSource.js';
import { useGenerationAccess } from '../lib/useGenerationAccess.js';
import { resolveGenerationAccess } from '../lib/generationAccess.js';
import { restoreDllWritingSource } from '../lib/promptWritingVersions.js';
import DllHistoryPreview from './DllHistoryPreview.jsx';
import DllDialog from './DllDialog.jsx';
import DllImageViewer from './DllImageViewer.jsx';
import DllGallery, { StarButton } from './DllGallery.jsx';
import DllPictureViewer from './DllPictureViewer.jsx';
import DllTaskDetails from './DllTaskDetails.jsx';
import DllTaskList from './DllTaskList.jsx';
import { deletionsByTask, galleryImages, nextKeyAfter } from '../lib/dllGallery.js';
import { dllWorkspace, DLL_LOCAL_ACCEPTANCE } from '../lib/dllWorkspaceRuntime.js';
import { DLL_TASK_LABELS, taskNeedsAttention } from '../lib/dllWorkspaceController.js';
import { getDllPicModelConfig, getDllPicApiKeyStorageKeys } from '../lib/dllPicProClient.js';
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

const RECENT = 12;
const UNDO_MS = 7000;
const isStill = image => !['image/gif', 'image/svg+xml'].includes(image.mimeType);

// One unfinished deletion. It lets the next visit finish it after the page was closed.
const DELETION_KEY = DLL_LOCAL_ACCEPTANCE ? 'dll_pic_acceptance_deletion_v1' : 'dll_pic_pending_deletion_v1';
function readDeletion(owner) {
  try {
    const saved = JSON.parse(localStorage.getItem(DELETION_KEY));
    return saved?.owner === owner && Array.isArray(saved.keys) && Array.isArray(saved.deletions) ? saved : null;
  } catch { return null; }
}
function writeDeletion(saved) { try { localStorage.setItem(DELETION_KEY, JSON.stringify(saved)); } catch { /* It still finishes on this page. */ } }
function clearDeletion({ owner, id }) { try { if (readDeletion(owner)?.id === id) localStorage.removeItem(DELETION_KEY); } catch { /* Nothing was saved. */ } }

// Hide first, delete for real once the undo time has passed or the user leaves this workspace.
function useUndoableDeletion(owner, onError) {
  const [resumed] = useState(() => readDeletion(owner));
  const [hidden, setHidden] = useState(() => new Set(resumed?.keys));
  const [undoText, setUndoText] = useState(resumed?.text || '');
  const job = useRef(null);
  const report = useRef(onError);
  useEffect(() => { report.current = onError; }, [onError]);
  const release = keys => setHidden(current => { const next = new Set(current); keys.forEach(key => next.delete(key)); return next; });
  const take = () => {
    const current = job.current;
    job.current = null;
    if (current) { clearTimeout(current.timer); setUndoText(''); }
    return current;
  };
  const commit = useCallback(async () => {
    const current = take();
    if (!current) return;
    // Another tab may have restored or finished a deletion that this page only continued.
    if (!current.resumed || readDeletion(current.owner)?.id === current.id) {
      for (const { id, indexes } of current.deletions) {
        try { await dllWorkspace.discard(current.owner, id, indexes); } catch (e) { report.current(e.message); }
      }
      clearDeletion(current);
    }
    release(current.keys);
  }, []);
  useEffect(() => {
    if (resumed) job.current = { ...resumed, resumed: true, timer: setTimeout(commit, UNDO_MS) };
    return () => { if (job.current?.resumed) clearTimeout(job.current.timer); else commit(); };
  }, [resumed, commit]);
  const remove = (keys, deletions, text) => {
    commit();
    const saved = { id: crypto.randomUUID(), owner, keys, deletions, text };
    writeDeletion(saved);
    job.current = { ...saved, timer: setTimeout(commit, UNDO_MS) };
    setHidden(current => new Set([...current, ...keys]));
    setUndoText(text);
  };
  const undo = () => {
    const current = take();
    if (!current) return;
    clearDeletion(current);
    release(current.keys);
  };
  return { hidden, undoText, remove, undo };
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
  const [shownKey, setShownKey] = useState(null);
  const [pickerPage, setPickerPage] = useState(0);
  const [tasksOpen, setTasksOpen] = useState(Boolean(incoming?.showTasks));
  const taskRegion = useRef(null);
  const [gallery, setGallery] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [lastKey, setLastKey] = useState(null);
  const apiKeysButton = useRef(null);
  const [picking, setPicking] = useState(false);
  const closePicker = useCallback(() => setPicking(false), []);
  const [mobile, setMobile] = useState('settings');
  const [generationRegion, setGenerationRegion] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [upscale, setUpscale] = useState(null);
  const [scale, setScale] = useState(2);
  const [uploading, setUploading] = useState(false);
  const [addingUpscale, setAddingUpscale] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const uploadSequence = useRef(0);
  const [error, setError] = useState('');
  const { hidden, undoText, remove, undo } = useUndoableDeletion(state.owner, setError);
  const closeUpscale = useCallback(() => { uploadSequence.current++; setUpscale(null); setUploading(false); setAddingUpscale(false); setUploadError(''); }, []);
  const closeViewer = useCallback(() => setViewer(null), []);
  const upscaleTooLarge = Boolean(upscale?.width && (upscale.width * scale > 8192 || upscale.height * scale > 8192 || upscale.width * upscale.height * scale * scale > 32 * 1024 * 1024));
  const pending = DLL_LOCAL_ACCEPTANCE ? null : readComfyPending();
  const access = useGenerationAccess({ owner: state.owner, usesServerProxy: Boolean(upscale || tasksOpen), localAcceptance: DLL_LOCAL_ACCEPTANCE });
  const images = useMemo(() => galleryImages([...state.tasks].reverse(), hidden), [state.tasks, hidden]);
  const withImages = new Set(images.map(image => image.task.id));
  const tasks = [...state.tasks].reverse().filter(task => !hidden.has(task.id) && (!task.images.length || withImages.has(task.id)));
  const activeTasks = tasks.filter(task => task.status === 'waiting' || taskNeedsAttention(task));
  const waiting = activeTasks.filter(task => task.status === 'waiting');
  const blocked = tasksOpen && waiting.map(task => queueAccess(access, state.owner, task)).find(item => !item.allowed);
  const openKeys = () => {
    setMobile('settings');
    requestAnimationFrame(() => apiKeysButton.current?.click());
  };
  const current = tasks.find(t => t.id === state.selected) || tasks[0];
  const unfinished = tasks.filter(task => !task.images.length && !activeTasks.includes(task));
  // A new generation always shows its own result, not the picture chosen before it.
  const [wasBusy, setWasBusy] = useState(state.busy);
  if (wasBusy !== state.busy) { setWasBusy(state.busy); if (state.busy) setShownKey(null); }
  const chosen = images.find(image => image.key === shownKey);
  const displayed = chosen?.task || tasks.find(task => task.id === shownKey)
    || (current && !current.images.length && activeTasks.includes(current) ? images[0]?.task || current : current);
  const selectedImage = chosen || images.find(image => image.task.id === displayed?.id);
  const displayedGroup = images.filter(image => image.task.id === displayed?.id);
  async function original(image) {
    if (image.src) return image;
    const task = await dllWorkspace.readTask(image.task);
    return { ...image, ...task.images[image.index] };
  }
  const view = images => run(async () => setViewer(await Promise.all(images.map(original))));
  const reuse = (task, seed) => run(async () => {
    const { snapshot } = await dllWorkspace.readTask(task);
    if (dllWorkspace.getSnapshot().owner !== state.owner) return;
    closeLayers();
    const source = { id: snapshot.sourceId, promptContext: snapshot.promptContext, label: snapshot.sourceLabel, value: snapshot.prompt, aspectRatio: snapshot.lockAspectRatio ? snapshot.aspectRatio : undefined, lockAspectRatio: snapshot.lockAspectRatio };
    applyDraft({ ...snapshot, sources: seed === undefined ? [source] : draft.sources, selectedSourceId: snapshot.sourceId, custom: true, customPrompt: snapshot.prompt, directInput: snapshot.workspace === '完整版' && snapshot.sourceId === 'custom' && !snapshot.lockAspectRatio, workspaceId: snapshot.workspace, ...(seed === undefined ? {} : { seed, count: 1 }) });
  });
  const draft = state.draft || { sources: workbenchSources, workspaceId: 'Prompt 工作台', custom: true, directInput: true };
  const closeLayers = () => { setGallery(false); setViewing(null); };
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
      const parent = images.find(item => item.key === image.task.snapshot.parentId);
      if (parent) source = await original(parent);
    }
    if (!source?.src) throw new Error('原圖已從此瀏覽器刪除');
    const result = await original(image);
    if (dllWorkspace.getSnapshot().owner === owner) setViewer([source, result]);
  });
  const faceChoices = images.filter(isStill);
  const applyFace = image => run(async () => {
    const owner = state.owner;
    const png = await prepareVideoPng((await original(image)).src);
    const latest = dllWorkspace.getSnapshot();
    if (latest.owner !== owner) return;
    applyDraft({ ...(latest.draft || draft), faceReference: png.src });
    closePicker();
    closeLayers();
  });
  const [preview, setPreview] = useState(null);
  const previewTask = selectedImage?.task;
  const previewIndex = selectedImage?.index;
  const previewKey = selectedImage?.key;
  useEffect(() => {
    let active = true;
    if (previewTask?.summaryOnly) dllWorkspace.readTask(previewTask).then(task => {
      if (active) setPreview({ key: previewKey, src: task.images[previewIndex]?.src });
    }).catch(() => {});

    return () => { active = false; };
  }, [previewTask, previewIndex, previewKey]);
  const showRecord = key => {
    closeLayers();
    setShownKey(key);
    setMobile('results');
    requestAnimationFrame(() => {
      results.current?.focus({ preventScroll: true });
      results.current?.scrollIntoView({ block: 'start' });
    });
  };
  const showTasks = () => {
    setTasksOpen(true);
    requestAnimationFrame(() => taskRegion.current?.scrollIntoView({ block: 'nearest' }));
  };
  const openGallery = () => { setLastKey(null); setError(''); setGallery(true); };
  const open = (image, list) => { setError(''); setViewing({ key: image.key, keys: list.map(item => item.key) }); };
  const viewed = viewing && images.find(image => image.key === viewing.key);
  const viewKeys = viewed ? viewing.keys.filter(key => images.some(image => image.key === key)) : [];
  const step = offset => {
    const key = viewKeys[viewKeys.indexOf(viewing.key) + offset];
    if (key) setViewing({ ...viewing, key });
  };
  const closeViewing = () => {
    if (gallery) setLastKey(viewing.key);
    else setShownKey(viewing.key);
    setViewing(null);
  };
  const star = image => run(() => dllWorkspace.star(image.task.owner, image.task.id, image.index, !image.starred));
  const removeImages = list => {
    setError('');
    remove(list.map(image => image.key), deletionsByTask(list), `已刪除 ${list.length} 張`);
  };
  const removeRecord = task => {
    setError('');
    remove([task.id], [{ id: task.id, indexes: [] }], '已刪除 1 筆紀錄');
  };
  const removeViewed = () => {
    const key = nextKeyAfter(viewKeys, viewing.key);
    removeImages([viewed]);
    setViewing(key && { ...viewing, key });
  };
  const downloadImages = list => run(async () => {
    for (const [position, image] of list.entries()) {
      await downloadImageFile({ src: (await original(image)).src, index: list.length > 1 ? position : image.index, remoteDownload: downloadMagnificImageViaFirebase });
    }
  });
  const sendToVideo = image => run(async () => {
    const source = await readVideoImage(image, dllWorkspace);
    openVideoWorkspace({ ...source, owner: state.owner }, image.index);
  });
  const galleryButton = <button type="button" className="secondary dll-gallery-open" aria-haspopup="dialog" onClick={openGallery}><LayoutGrid size={16} aria-hidden="true" />圖庫 {images.length}</button>;
  const notice = undoText && <div className="dll-undo" role="status"><span>{undoText}</span><button type="button" onClick={undo}>復原</button></div>;
  const imageActions = image => <>
    <button type="button" className="secondary" onClick={() => downloadImages([image])}><Download size={14} />下載</button>
    <button type="button" className="secondary" disabled={draft.modelKey !== 'comfySeedream5Pro' || !isStill(image)} title="適用於 Seedream 5.0 Pro" onClick={() => applyFace(image)}><UserRound size={14} />用作臉部參考</button>
    <button type="button" className="secondary" disabled={!isStill(image)} onClick={() => openImageUpscale(image)}><ArrowUpRight size={14} />提升解析度</button>
    <button type="button" className="secondary" disabled={DLL_LOCAL_ACCEPTANCE || !isStill(image)} title={DLL_LOCAL_ACCEPTANCE ? '影片入口請至一般模式驗收' : undefined} onClick={() => sendToVideo(image)}><Film size={14} />{fromVideo ? '帶入影片' : '製作影片'}</button>
  </>;
  const imageLinks = ({ task, ...image }) => <>
    {task.snapshot.modelKey !== 'comfyFlux31Image' && Number.isSafeInteger(image.meta?.seed) && task.snapshot.kind !== 'upscale' && <button type="button" className="dll-text-button" onClick={() => reuse(task, image.meta.seed)}>沿用此張 Seed</button>}
    {(task.snapshot.parentId || task.snapshot.sourceKind === 'upload') && <button type="button" className="dll-text-button" onClick={() => compareUpscale({ task, ...image })}>比較原圖與放大版本</button>}
  </>;
  const imageMeta = ({ task, ...image }) => <p className="dll-image-meta">{image.width && `${image.width} × ${image.height} · `}{task.snapshot.kind === 'upscale' ? 'SeedVR2' : getDllPicModelConfig(task.snapshot.modelKey).label} {task.snapshot.modelKey !== 'comfyFlux31Image' && image.meta?.seed != null && `· Seed ${image.meta.seed}`}</p>;
  const canDelete = task => task.status !== 'waiting' && !taskNeedsAttention(task);
  if (!state.ready) return <p role="status">{state.error || '正在載入此瀏覽器的圖片工作區…'}</p>;
  return <main className="dll-workspace">
    {fromVideo && <div className="dll-workspace-toolbar dll-video-return">
      <button ref={returnButton} type="button" className="secondary" onClick={onReturnVideo}><Film size={16} aria-hidden="true" />返回影片設定</button>
      <p>生成後在「成果」按「帶入影片」。返回 DLL_VIDEO Pro 會保留影片設定。</p>
    </div>}
    {DLL_LOCAL_ACCEPTANCE && <p className="dll-workspace-error" role="status">本機模擬驗收 · 不呼叫生成服務、不扣額；範例圖片與放大效果均為測試資料，使用獨立儲存空間。</p>}

    <div className="dll-mobile-tabs"><button aria-pressed={mobile === 'settings'} className={mobile === 'settings' ? 'tab-primary-active' : 'secondary'} onClick={() => setMobile('settings')}>設定</button><button aria-pressed={mobile === 'results'} className={mobile === 'results' ? 'tab-primary-active' : 'secondary'} onClick={() => setMobile('results')}>成果</button>{galleryButton}</div>
    {(error || state.error) && <p role="alert" className="dll-workspace-error">{error || state.error}</p>}
    <div className={`dll-workspace-grid mobile-${mobile}`}>
      <aside className="dll-workspace-form">
        <DllPicProPanel key={`${state.owner}:${revision}`} full generationRegion={generationRegion}
          onShowTasks={showTasks}
          taskList={<DllTaskList state={state} tasks={activeTasks} pending={pending} blocked={blocked} open={tasksOpen} onOpen={setTasksOpen} onKeys={openKeys} onShow={task => showRecord(task.id)} run={run} regionRef={taskRegion} />} apiKeysButtonRef={apiKeysButton}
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
          <div className="dll-results-toolbar"><strong>成果</strong>
            <div className="dll-row"><button type="button" className="secondary" onClick={openUploadUpscale}><Upload size={14} />上傳圖片放大</button>{galleryButton}</div></div>
          {images.length > 0 && <div className="dll-recent" role="group" aria-label="最近成果">{images.slice(0, RECENT).map(image =>
            <button type="button" key={image.key} aria-pressed={image.key === selectedImage?.key} aria-label={`${image.label} · ${new Date(image.task.createdAt).toLocaleString('zh-TW')}`} onClick={() => setShownKey(image.key)}><DllHistoryPreview image={image} /></button>)}</div>}
          {!selectedImage && <div className="dll-empty"><Images size={40} /><h2>{displayed ? DLL_TASK_LABELS[displayed.status] || '等待結果' : '從一張圖片開始'}</h2><p>{displayed && activeTasks.includes(displayed) ? '進度與操作在生成按鈕下方。' : displayed?.message || '生成後可在這裡查看圖片。'}</p></div>}
          {displayed && <section key={displayed.id} className="dll-result-group">
            <div className="dll-result-heading"><div><strong>{displayed.snapshot.kind === 'upscale' ? '提升解析度' : displayed.snapshot.sourceLabel || '生成圖片'}</strong><small>{new Date(displayed.createdAt).toLocaleString('zh-TW')} · {DLL_TASK_LABELS[displayed.status]}{displayedGroup.length > 1 && ` · 第 ${displayedGroup.indexOf(selectedImage) + 1} 張，共 ${displayedGroup.length} 張`}</small></div>
              <div className="dll-row">{selectedImage && <StarButton image={selectedImage} onStar={star} />}<button type="button" className="dll-text-button" disabled={!displayed.snapshot.prompt} onClick={() => reuse(displayed)}><RotateCcw size={14} />沿用設定</button>
              <button type="button" className="dll-text-button" disabled={!canDelete(displayed)} onClick={() => selectedImage ? removeImages([selectedImage]) : removeRecord(displayed)}><Trash2 size={14} />刪除</button></div></div>
            {selectedImage && <div className="dll-image-grid"><article className="dll-result-card" key={selectedImage.key}>
              <button type="button" className="dll-image-open" aria-label="檢視大圖" onClick={() => open(selectedImage, images)}>{preview?.key === selectedImage.key && preview.src ? <img src={preview.src} alt={selectedImage.label} /> : <DllHistoryPreview image={selectedImage} />}</button>
              {imageMeta(selectedImage)}
              <div className="dll-card-actions">{imageActions(selectedImage)}</div>
              {imageLinks(selectedImage)}
            </article></div>}
            <DllTaskDetails task={displayed} />
          </section>}
        </section>
      </div>
    </div>
    {gallery && <DllGallery images={images} unfinished={unfinished} lastKey={lastKey} notice={!viewed && notice} error={!viewed && error}
      onClose={() => setGallery(false)} onOpen={open} onStar={star} onDelete={removeImages} onDownload={downloadImages} onCompare={view}
      onReuse={task => reuse(task)} onShow={task => showRecord(task.id)} onDeleteRecord={removeRecord} />}
    {viewed && <DllPictureViewer image={viewed} position={viewKeys.indexOf(viewed.key)} total={viewKeys.length} group={images.filter(image => image.task.id === viewed.task.id)}
      load={original} notice={notice} error={error} canDelete={canDelete(viewed.task)}
      onStep={step} onSelect={image => setViewing({ key: image.key, keys: viewKeys.includes(image.key) ? viewing.keys : images.map(item => item.key) })}
      onStar={star} onDelete={removeViewed} onClose={closeViewing}
      actions={<><button type="button" className="primary-copy-btn" disabled={!viewed.task.snapshot.prompt} onClick={() => reuse(viewed.task)}><RotateCcw size={14} />沿用設定</button>{imageActions(viewed)}</>}
      details={<>{viewed.task.snapshot.prompt && <p className="dll-picture-prompt">{viewed.task.snapshot.prompt}</p>}
        <p className="dll-image-meta">{new Date(viewed.task.createdAt).toLocaleString('zh-TW')}</p>{imageMeta(viewed)}{imageLinks(viewed)}<DllTaskDetails task={viewed.task} /></>} />}
    {!gallery && !viewed && notice}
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
