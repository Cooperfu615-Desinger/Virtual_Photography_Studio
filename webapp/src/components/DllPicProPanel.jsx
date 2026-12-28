import { quickSourceId } from '../features/page1/page1OutputPresentation.js';
import DllDraftNotes from './DllDraftNotes.jsx';
import { composeDraftAppendix } from '../lib/dllDraftAppendix.js';
import DllGenerationReview from './DllGenerationReview.jsx';
import { reviewGeneration } from '../lib/dllGenerationReview.js';
import { editedContext, projectDllPrompt } from '../lib/dllPromptReview.js';
import h3Sizes from '../../../functions/shared/minimaxH3ImageSizes.json';
import Seedream55Controls from './Seedream55Controls.jsx';
import { seedream55Settings } from '../lib/seedream55.js';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronRight, ImagePlus, ListPlus } from 'lucide-react';
import { dllWorkspace, openDllWorkspace, DLL_LOCAL_ACCEPTANCE } from '../lib/dllWorkspaceRuntime.js';
import { WRITING_VERSIONS } from '../lib/promptWritingVersions.js';
import '../styles/generation.css';
import OpenAI26Controls from './OpenAI26Controls.jsx';
import { gifSizeLabel, imageCountOptions, isOpenAI26, openAI26Settings, OPENAI_26_DEFAULTS } from '../lib/openaiImage26.js';
import ComfyQuotaPanel from './ComfyQuotaPanel.jsx';
import GenerationAccessNotice from './GenerationAccessNotice.jsx';
import { draftSourceLabel } from './generationUi.js';
import { useGenerationAccess } from '../lib/useGenerationAccess.js';
import { taskNeedsAttention, DLL_TASK_LABELS } from '../lib/dllWorkspaceController.js';
import { openVideoWorkspace, prepareVideoPng } from '../lib/comfyVideoClient.js';
import {
  DLL_PIC_ASPECT_RATIOS,
  XAI_QUALITY_REQUEST,
  KREA3_EXTRA_ASPECT_RATIOS,
  DLL_MOSS_MODEL_KEYS,
  DLL_ASIAN_MIX_MODEL_KEYS,
  DLL_QWEN_MODEL_KEYS,
  DLL_PIC_STORAGE_KEYS,
  getDllPicApiKeyForModel,
  getDllPicApiKeyStorageKeys,
  getDllPicModelConfig,
  getDllPicLoraSelection,
  getDllPicLoraModelKey,
  getDllPicLoraSettings,
  readDllPicLoraStrength,
  getDllPicResolutionOption,
  getDllPicResolutionOptions,
  getDllPicSelectableModelEntries,
  isDllPicAspectRatioSupported,
  normalizeDllPicModelKey,
} from '../lib/dllPicProClient.js';
import { readComfyPending, clearComfyPending } from '../lib/comfyCloudProxyClient.js';
import { getComfyGenerationNote } from '../lib/dllPicGenerationPresentation.js';
import { downloadImageFile } from '../lib/imageDownload.js';
import { downloadMagnificImageViaFirebase } from '../lib/magnificProxyClient.js';

function loadStoredValue(key, fallback = '') {
  if (typeof window === 'undefined') return fallback;
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function loadStoredModelKey(fallback = 'google31FlashLiteImage') {
  return normalizeDllPicModelKey(loadStoredValue(DLL_PIC_STORAGE_KEYS.model, fallback), fallback);
}

function loadStoredLoraStrength(modelKey) {
  return readDllPicLoraStrength(modelKey, key => loadStoredValue(key));
}

function loadStoredApiKey(modelKey) {
  if (typeof window === 'undefined') return '';
  for (const key of getDllPicApiKeyStorageKeys(modelKey)) {
    const value = loadStoredValue(key);
    if (value) return value;
  }
  return '';
}

function saveStoredApiKey(modelKey, apiKey) {
  if (typeof window === 'undefined') return false;
  const normalizedApiKey = apiKey.trim();
  return getDllPicApiKeyStorageKeys(modelKey).every((key) => {
    try {
      if (normalizedApiKey) {
        window.localStorage.setItem(key, normalizedApiKey);
      } else {
        window.localStorage.removeItem(key);
      }
      return (window.localStorage.getItem(key) || '') === normalizedApiKey;
    } catch { return false; }
  });
}

const DLL_PIC_API_KEY_FIELDS = [
  {
    provider: 'google',
    modelKey: 'google31FlashLiteImage',
    label: 'Gemini API Key',
    placeholder: '貼上 Google Gemini API Key',
  },
  {
    provider: 'xai',
    modelKey: 'xaiGrokImagineQuality',
    label: 'xAI API Key',
    placeholder: '貼上 xAI API Key',
  },
];

const DLL_PIC_PROXY_FIELDS = [
  {
    provider: 'comfyCloud', label: 'Comfy Cloud API Key', status: 'Firebase Secret',
    description: '由伺服端 COMFY_CLOUD_API_KEY 提供；請先登入 Firebase。',
  },
];

function loadStoredProviderApiKeys() {
  return DLL_PIC_API_KEY_FIELDS.reduce((keys, field) => ({
    ...keys,
    [field.provider]: loadStoredApiKey(field.modelKey),
  }), {});
}

function saveStoredGenerationSettings(modelKey, resolution) {
  if (typeof window === 'undefined') return;
  const modelConfig = getDllPicModelConfig(modelKey);

  try {
    window.localStorage.setItem(DLL_PIC_STORAGE_KEYS.model, modelKey);
    if (modelConfig.supportsResolution) {
      window.localStorage.setItem(DLL_PIC_STORAGE_KEYS.resolution, resolution);
    }
  } catch {
    // Ignore unavailable storage; current session state remains usable.
  }
}

function getGenerationErrorMessage(error) {
  if (typeof error === 'string') return error;
  return error?.message || error?.details || error?.code || '生成失敗';
}

function loadDevPreviewImages() {
  if (typeof window === 'undefined' || !import.meta.env.DEV) return [];
  const demoImageUrl = new URLSearchParams(window.location.search).get('dllPicDemoImage');
  return demoImageUrl ? [{ src: demoImageUrl, mimeType: 'image/jpeg' }] : [];
}

export default function DllPicProPanel({
  handoff, reading,
  title = 'DLL_PIC Pro',
  description = '用目前 prompt 直接生成圖像並預覽結果。',
  promptSources = [],
  fullWorkspacePromptSources,
  rawWorkbenchSources,
  writingVersions,
  onWritingChange,
  defaultSourceId = '',
  compact = false,
  workspaceId = 'Prompt 工作台',
  full = false,
  generationRegion,
  onPickFace,
  initialSettings = {},
  onBringSources,
  onUseOriginal,
  sourceWorkspace,
  onShowTasks,
  taskList,
  apiKeysButtonRef,
  brief = false,
  foldable = false,
  resultRegion,
  onGenerate,
  onResultCount,
  batch,
}) {
  const availableSources = promptSources.filter((source) => source?.value?.trim());
  const initialSourceId = defaultSourceId || availableSources[0]?.id || promptSources[0]?.id || '';
  const shared = useSyncExternalStore(dllWorkspace.subscribe, dllWorkspace.getSnapshot);
  const sharedTask = [...shared.tasks].reverse().find(task => full ? task.id === shared.selected : task.snapshot.workspace === workspaceId);
  const [modelKey, setModelKey] = useState(() => normalizeDllPicModelKey(initialSettings.modelKey || loadStoredModelKey()));
  const [faceReference, setFaceReference] = useState(initialSettings.faceReference || '');
  const [faceError, setFaceError] = useState('');
  const hasFaceSupport = full && modelKey === 'comfySeedream5Pro';
  const [promptMode, setPromptMode] = useState(() => {
    if (initialSettings.directInput) return 'direct';
    return initialSettings.custom ? 'edited' : 'source';
  });
  const custom = promptMode !== 'source';
  const directInput = promptMode === 'direct';
  const [customPrompt, setCustomPrompt] = useState(initialSettings.customPrompt || '');
  const [draftAppendix, setDraftAppendix] = useState(initialSettings.draftAppendix);
  const [projection, setProjection] = useState(initialSettings.projection || {});
  const promptInput = useRef(null);
  const [seed, setSeed] = useState(initialSettings.seed ?? '');
  const [promptExpanded, setPromptExpanded] = useState(false);
  const [unfolded, setUnfolded] = useState(false);
  const [loraStrength, setLoraStrength] = useState(() => initialSettings.loraStrength ?? loadStoredLoraStrength(modelKey));
  const [apiKeys, setApiKeys] = useState(loadStoredProviderApiKeys);
  const [apiKeyDrafts, setApiKeyDrafts] = useState(loadStoredProviderApiKeys);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [keyError, setKeyError] = useState('');
  const [selectedSourceId, setSelectedSourceId] = useState(handoff ? 'follow' : initialSettings.selectedSourceId || initialSourceId);
  const [requestedAspectRatio, setAspectRatio] = useState(initialSettings.aspectRatio || (modelKey === 'comfyMinimaxH3Image' ? '1:1' : '9:16'));
  const activeId = handoff ? quickSourceId(selectedSourceId, reading, availableSources) : selectedSourceId;
  const following = handoff && selectedSourceId === 'follow';
  const fixedRatio=handoff&&promptSources.find(x=>x.id===activeId&&x.lockAspectRatio)?.aspectRatio;
  const aspectRatio = fixedRatio || requestedAspectRatio;
  const [resolution, setResolution] = useState(() => (
    getDllPicResolutionOption(modelKey, initialSettings.resolution || loadStoredValue(DLL_PIC_STORAGE_KEYS.resolution, '1k')).value
  ));
  const [requestedCount, setCount] = useState(initialSettings.count || 1);
  const [quality, setQuality] = useState(initialSettings.quality || 'medium');
  const [openaiSettings, setOpenaiSettings] = useState(() => ({ ...OPENAI_26_DEFAULTS, ...Object.fromEntries(Object.keys(OPENAI_26_DEFAULTS).filter(key => initialSettings[key] !== undefined).map(key => [key, initialSettings[key]])) }));
  const [seedreamSettings, setSeedreamSettings] = useState(() => ({ background: initialSettings.background || 'auto', watermark: initialSettings.watermark ?? false, customWidth: initialSettings.customWidth ?? 2048, customHeight: initialSettings.customHeight ?? 2048, referenceImages: initialSettings.modelKey === 'comfyFlux31Image' ? [] : initialSettings.referenceImages || [], referenceRoles: initialSettings.referenceRoles }));
  const [referenceBusy, setReferenceBusy] = useState(false);
  const [fluxRefs, setFluxRefs] = useState(() => initialSettings.modelKey === 'comfyFlux31Image'
    ? { referenceImages: initialSettings.referenceImages || [], referenceRoles: initialSettings.referenceRoles }
    : { referenceImages: [] });
  const is55 = modelKey === 'comfySeedream55';
  const [thinkingMode, setThinkingMode] = useState(initialSettings.thinkingMode || 'fast');
  const isFlux31 = modelKey === 'comfyFlux31Image';
  const [flux31Mode, setFlux31Mode] = useState(initialSettings.flux31Mode || 'quality');
  const comfyPending = DLL_LOCAL_ACCEPTANCE ? null : readComfyPending();
  const [quickResult, setQuickResult] = useState(null);
  // One task per picture when several prompts are generated together; otherwise just the latest task.
  const [batchIds, setBatchIds] = useState([]);
  const shownTasks = useMemo(() => {
    const together = batchIds.includes(sharedTask?.id) ? shared.tasks.filter(task => batchIds.includes(task.id)) : [];
    return together.length ? together : sharedTask ? [sharedTask] : [];
  }, [batchIds, shared.tasks, sharedTask]);
  useEffect(() => {
    if (full || !shownTasks.some(task => task.summaryOnly && task.images.length)) return;
    let active = true;
    Promise.all(shownTasks.map(task => dllWorkspace.readTask(task))).then(tasks => {
      if (active) setQuickResult({ summary: shownTasks, images: tasks.flatMap(task => (task.images || []).filter(image => !image.deleted)) });
    }).catch(() => {});
    return () => { active = false; };
  }, [full, shownTasks]);
  const images = !full && shownTasks.some(task => task.summaryOnly)
    ? (quickResult?.summary === shownTasks ? quickResult.images : [])
    : sharedTask ? shownTasks.flatMap(task => task.images || []) : loadDevPreviewImages();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [previewImageIndex, setPreviewImageIndex] = useState(null);
  const [previewImageSize, setPreviewImageSize] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const isGenerating = shared.busy || submitting;
  const [downloadingImageIndex, setDownloadingImageIndex] = useState(null);
  const [message, setMessage] = useState(() => (loadDevPreviewImages().length ? '已套用本地預覽圖' : ''));

  const activeModel = getDllPicModelConfig(modelKey);
  const countOptions = imageCountOptions(modelKey, openaiSettings.outputFormat);
  const count = countOptions.includes(requestedCount) ? requestedCount : 1;
  const is26 = isOpenAI26(modelKey);
  let openaiError = '';
  try { if (is26) openAI26Settings({ ...openaiSettings, quality, resolution }); } catch (error) { openaiError = error.message; }
  const loraSelection = getDllPicLoraSelection(modelKey);
  const retiredOmni = modelKey === DLL_QWEN_MODEL_KEYS.omni;
  const loraLabel = loraSelection.label || 'MOSS LoRA';
  let loraSettings = {};
  let loraError = '';
  try { loraSettings = getDllPicLoraSettings(modelKey, loraStrength); }
  catch (error) { loraError = error.message; }
  const changeLoraStrength = value => {
    setLoraStrength(value);
    try {
      const valid = getDllPicLoraSettings(loraSelection.loraModelKey, value);
      window.localStorage.setItem(loraSelection.storageKey, String(valid.loraStrength));
    } catch { /* Keep incomplete input editable without persisting it. */ }
  };
  const activeResolution = getDllPicResolutionOption(modelKey, resolution).value;
  const activeResolutionOptions = getDllPicResolutionOptions(modelKey);
  const activeModelNote = modelKey === 'xaiGrokImagineQuality'
    ? `${XAI_QUALITY_REQUEST.model} / ${XAI_QUALITY_REQUEST.quality} / ${activeResolution.toUpperCase()}`
    : activeModel.supportsResolution
    ? `${activeModel.generationModel} / ${activeModel.resolutionLabels?.[activeResolution] || activeResolution.toUpperCase()}`
    : activeModel.imageSize
      ? `${activeModel.generationModel} / ${activeModel.imageSize}`
      : activeModel.generationModel;
  const previewImage = previewImageIndex === null ? null : images[previewImageIndex] || null;
  const previewDisplaySize = previewImageSize ? {
    width: previewImageSize.width / 2,
    height: previewImageSize.height / 2,
  } : null;
  const selectedSource = useMemo(() => (
    promptSources.find((source) => source.id === activeId) || availableSources[0] || promptSources[0] || null
  ), [availableSources, promptSources, activeId]);
  const writingOptions = !custom && writingVersions && workspaceId === 'Prompt 工作台' && WRITING_VERSIONS[selectedSource?.id];
  const preferredVersion = writingOptions && writingVersions[selectedSource.id];
  const writingTexts = selectedSource?.writingTexts;
  const storedVersion = writingTexts && writingOptions
    ? writingOptions.find(([id]) => writingTexts[id] === selectedSource.value)?.[0] : '';
  const writingVersion = writingTexts?.[preferredVersion] ? preferredVersion : storedVersion || '';
  const chosenProjection = projection.id === selectedSource?.id ? projection : {};
  const source = projectDllPrompt(selectedSource, writingVersion, chosenProjection);
  const original = full && custom ? customPrompt : source.text;
  const appendix = full && composeDraftAppendix(original, custom ? null : selectedSource?.origin, draftAppendix);
  const selectedPrompt = full ? appendix.text : original;
  const context = custom ? editedContext(original, directInput ? null
    : selectedSource?.origin || selectedSource?.promptContext) : source.context;
  const promptContext = full ? { ...context, customAppendix: appendix.active } : context;
  const draftLabel = full && draftSourceLabel({ mode: promptMode, workspace: workspaceId, sourceId: selectedSource?.id,
    text: selectedPrompt, version: writingVersion, rawSources: rawWorkbenchSources, previewSources: fullWorkspacePromptSources });
  const sourceAspectRatio = directInput ? undefined : selectedSource?.aspectRatio;
  const isAspectRatioLocked = Boolean(sourceAspectRatio && selectedSource?.lockAspectRatio);
  const editPrompt = value => {
    // Preserve a known note only while its exact trailing block survives editing.
    const block = '\n\n' + appendix.note + appendix.suffix;
    const keep = appendix.active && value.endsWith(block) && value.slice(0, -block.length).trim();
    setDraftAppendix(keep ? appendix.note : undefined);
    setCustomPrompt(keep ? value.slice(0, -block.length) + appendix.suffix : value);
    setPromptMode(mode => value && mode !== 'direct' ? 'edited' : 'direct');
  };
  const clearPrompt = () => {
    editPrompt('');
    promptInput.current?.focus({ preventScroll: true });
  };
  const chooseWorkspaceSource = id => {
    if (custom && customPrompt.trim() && !window.confirm('帶入新來源將取代目前自訂 Prompt，確定帶入？')) return;
    if (!custom && draftAppendix?.trim() && !window.confirm('切換來源將取代本次自訂附加，確定切換？')) return;
    setDraftAppendix(undefined);
    setSelectedSourceId(id);
    setProjection({});
    setPromptMode('source');
  };
  let seedreamError = '';
  try { if (is55) seedream55Settings({ ...seedreamSettings, resolution: activeResolution, aspectRatio }); } catch (error) { seedreamError = error.message; }
  const snapshot = () => ({
    ...(is55 ? seedreamSettings : isFlux31 ? fluxRefs : {}), ...(is26 ? openaiSettings : {}),
    modelKey, ...(hasFaceSupport && faceReference ? { faceReference } : {}),
    loraStrength, prompt: selectedPrompt, promptContext, aspectRatio, resolution: activeResolution, count, quality,
    thinkingMode, ...(isFlux31 ? { flux31Mode } : {}),
    seed: !isFlux31 && (full || is55) && activeModel.provider === 'comfyCloud' ? seed : '', sourceId: custom ? 'custom' : selectedSource?.id,
    sourceLabel: custom ? '自訂' : selectedSource?.label, workspace: directInput ? '完整版' : workspaceId,
    lockAspectRatio: !directInput && Boolean(selectedSource?.lockAspectRatio),
  });
  // The same settings for every prompt of a batch, one picture each.
  const batchSnapshots = () => (batch || []).map(sources => {
    const entry = sources.find(source => source.id === activeId), projected = projectDllPrompt(entry, writingVersion, chosenProjection);
    return { ...snapshot(), prompt: projected.text, promptContext: projected.context, count: 1 };
  });
  const shownReview = reviewGeneration(snapshot());
  const review = batchSnapshots().map(reviewGeneration).find(entry => entry.error) || shownReview;
  const draftSignature = JSON.stringify({ sources: promptSources, draftAppendix, projection, modelKey, loraStrength, selectedSourceId:activeId, aspectRatio, resolution: activeResolution, count, thinkingMode, ...(isFlux31 ? { flux31Mode } : {}), ...(is55 ? { ...seedreamSettings, referenceImages: undefined } : isFlux31 ? { referenceRoles: fluxRefs.referenceRoles } : {}), ...(is26 ? openaiSettings : {}), quality, custom, customPrompt, directInput, seed: isFlux31 ? '' : seed, workspaceId });
  useEffect(() => { if (full && shared.ready) dllWorkspace.draft({ ...JSON.parse(draftSignature), faceReference, ...(is55 || isFlux31 ? { referenceImages: is55 ? seedreamSettings.referenceImages : fluxRefs.referenceImages } : {}) }); }, [full, shared.ready, draftSignature, faceReference, is55, seedreamSettings.referenceImages, isFlux31, fluxRefs.referenceImages]);
  const isAspectRatioSupported = isDllPicAspectRatioSupported(modelKey, aspectRatio);
  const invalidLockedSize = (is55 && isAspectRatioLocked && activeResolution === 'custom') || is26 && isAspectRatioLocked && (['auto', 'custom'].includes(activeResolution) || openaiSettings.outputFormat === 'gif');
  const activeApiKey = getDllPicApiKeyForModel(modelKey, apiKeys);
  const access = useGenerationAccess({ owner: shared.owner, usesServerProxy: Boolean(activeModel.usesServerProxy),
    hasApiKey: Boolean(activeApiKey), localAcceptance: DLL_LOCAL_ACCEPTANCE });
  const needsReview = Boolean(comfyPending || shared.tasks.some(taskNeedsAttention));
  const otherOwner = Boolean(comfyPending?.uid && comfyPending.uid !== shared.owner);
  const activeTask = shared.tasks.find(task => taskNeedsAttention(task) && task.status !== 'uncertain');
  const generateLabel = isGenerating ? DLL_TASK_LABELS[activeTask?.status] || '正在處理' : '生成圖像';
  const canQueue = Boolean(
    selectedPrompt.trim()
    && activeModel.generationModel
    && isAspectRatioSupported
    && !loraError
    && !retiredOmni
    && !openaiError && !seedreamError && !referenceBusy
    && !invalidLockedSize && !review.error
    && shared.ready
  );
  const canGenerate = canQueue && access.allowed && !isGenerating && !needsReview;
  const baseRatioOptions = ['minimaxH3Image', 'noctQV4'].includes(activeModel.comfyModel) || isFlux31
    ? [...new Set([...activeModel.aspectRatios, aspectRatio])].map(value => ({ value, label: value === 'auto' ? '自動' : value }))
    : [...DLL_PIC_ASPECT_RATIOS, ...(is55 || activeModel.comfyModel === 'krea3' || KREA3_EXTRA_ASPECT_RATIOS.some(option => option.value === aspectRatio) ? KREA3_EXTRA_ASPECT_RATIOS : [])];
  const ratioOptions = baseRatioOptions.some(option => option.value === aspectRatio)
    ? baseRatioOptions : [...baseRatioOptions, { value: aspectRatio, label: aspectRatio }];
  const modelCompatibilityNote = isAspectRatioSupported ? ''
    : `目前模型不支援${isAspectRatioLocked ? '固定' : ''} ${aspectRatio} 比例。請核對模型或比例設定。`;

  useEffect(() => {
    if (!handoff && sourceAspectRatio) setAspectRatio(sourceAspectRatio);
  }, [handoff, sourceAspectRatio, selectedSource?.id]);

  const openApiKeyModal = () => {
    setKeyError('');
    setApiKeyDrafts(apiKeys);
    setIsApiKeyModalOpen(true);
  };

  const closeApiKeyModal = () => {
    setIsApiKeyModalOpen(false);
    setApiKeyDrafts(apiKeys);
  };

  const saveApiKeys = () => {
    const saved = DLL_PIC_API_KEY_FIELDS.every(field => saveStoredApiKey(field.modelKey, apiKeyDrafts[field.provider] || ''));
    const nextApiKeys = loadStoredProviderApiKeys();
    setApiKeys(nextApiKeys);
    if (!saved) {
      setKeyError('部分金鑰未能保存。請檢查瀏覽器儲存權限後重試。');
      return;
    }
    setApiKeyDrafts(nextApiKeys);
    setIsApiKeyModalOpen(false);
    setMessage('DLL_PIC Pro API Keys 已保存');
  };

  const openImagePreview = (index) => {
    setSelectedImageIndex(index);
    setPreviewImageSize(null);
    setPreviewImageIndex(index);
  };

  const closeImagePreview = () => {
    setPreviewImageIndex(null);
    setPreviewImageSize(null);
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setSubmitting(true);
    setMessage('');
    onGenerate?.();
    try {
      saveStoredGenerationSettings(modelKey, activeResolution);
      const jobs = batch ? batchSnapshots() : [snapshot()], ids = [];
      for (const [index, job] of jobs.entries()) {
        if (batch) setMessage(`正在生成第 ${index + 1} 張，共 ${jobs.length} 張`);
        ids.push(await dllWorkspace.enqueue(job, true));
        setBatchIds(batch ? [...ids] : []);
        // A picture that did not finish may still be charged. Never send the next one before it is checked.
        const status = dllWorkspace.getSnapshot().tasks.find(task => task.id === ids[index])?.status;
        if (batch && status !== 'succeeded') { setMessage(`第 ${index + 1} 張沒有完成，後面的先不送出`); return; }
      }
      if (batch) setMessage(`${jobs.length} 張都完成了`);
    } catch (error) { setMessage(getGenerationErrorMessage(error)); }
    finally { setSubmitting(false); }
  };
  const resultCount = images.length;
  useEffect(() => { onResultCount?.(resultCount); }, [onResultCount, resultCount]);
  const handleResumeComfy = async () => {
    try { await dllWorkspace.recoverLegacy(comfyPending); }
    catch (error) { setMessage(getGenerationErrorMessage(error)); }
  };

  const handleDownloadImage = async (src, index) => {
    setDownloadingImageIndex(index);
    try {
      await downloadImageFile({
        src,
        index,
        remoteDownload: downloadMagnificImageViaFirebase,
      });
    } catch (error) {
      setMessage(getGenerationErrorMessage(error));
    } finally {
      setDownloadingImageIndex(null);
    }
  };

  useEffect(() => {
    if (!previewImage) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setPreviewImageIndex(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewImage]);

  useEffect(() => {
    if (!isApiKeyModalOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsApiKeyModalOpen(false);
        setApiKeyDrafts(apiKeys);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [apiKeys, isApiKeyModalOpen]);

  const loraVariants = Object.values(DLL_MOSS_MODEL_KEYS).includes(modelKey)
    ? [[DLL_MOSS_MODEL_KEYS.lora, 'MOSS LoRA', '2000 steps · 強度 0.7'], [DLL_MOSS_MODEL_KEYS.focused, 'MOSS LoRA 新版（1750）', '1750 steps · 強度 0.8']]
    : Object.values(DLL_QWEN_MODEL_KEYS).includes(modelKey)
      ? [[DLL_QWEN_MODEL_KEYS.lora, 'v1.3b LoRA']]
      : Object.values(DLL_ASIAN_MIX_MODEL_KEYS).includes(modelKey)
        ? [[DLL_ASIAN_MIX_MODEL_KEYS.lora, 'Asian Mix LoKr'], [DLL_ASIAN_MIX_MODEL_KEYS.radiance, 'Radiance LoRA']]
        : null;
  const loraControls = <>
        {retiredOmni && <div role="status">Omni LoRA 已移除；請切換為原生 Qwen 或選擇 v1.3b LoRA。
          <button type="button" className="secondary" onClick={() => { setModelKey(DLL_QWEN_MODEL_KEYS.base); setLoraStrength(loadStoredLoraStrength(DLL_QWEN_MODEL_KEYS.base)); saveStoredGenerationSettings(DLL_QWEN_MODEL_KEYS.base, activeResolution); }}>切換為原生 Qwen</button>
        </div>}
        {loraVariants ?
          loraVariants.map(([variant, label, detail]) =>
            <label className="dll-pic-lora-control" key={variant}>
              <input type="checkbox" aria-label={`套用 ${label}`} checked={modelKey === variant} disabled={!full && isGenerating}
                onChange={event => {
                  const nextModelKey = event.target.checked ? variant : loraSelection.modelKey;
                  setModelKey(nextModelKey);
              if (nextModelKey === 'comfyMinimaxH3Image' && !isAspectRatioLocked) setAspectRatio('1:1');
                  setLoraStrength(loadStoredLoraStrength(nextModelKey));
                  saveStoredGenerationSettings(nextModelKey, activeResolution);
                }} />
              <span>套用 {label}{detail && <small>{detail}</small>}</span>
            </label>) : loraSelection.supported && <label className="dll-pic-lora-control">
          <input type="checkbox" aria-label={`套用 ${loraLabel}`} checked={loraSelection.enabled} disabled={!full && isGenerating}
            onChange={event => {
              const nextModelKey = getDllPicLoraModelKey(modelKey, event.target.checked);
              setModelKey(nextModelKey);
              if (nextModelKey === 'comfyMinimaxH3Image' && !isAspectRatioLocked) setAspectRatio('1:1');
              saveStoredGenerationSettings(nextModelKey, activeResolution);
            }} />
          <span>套用 {loraLabel}{!loraSelection.adjustable && <small>強度 {loraSelection.strength}</small>}</span>
        </label>}
        {loraSelection.adjustable && loraSelection.enabled && !retiredOmni && <div className="dll-pic-lora-strength">
          <span>{loraSelection.strengthLabel}</span>
          <div className="dll-pic-lora-strength-inputs">
            <input type="range" aria-label={`${loraSelection.strengthLabel}滑桿`} min="0" max="1" step="0.05" value={typeof loraStrength === 'number' ? loraStrength : loraSelection.strength}
              disabled={!full && isGenerating} onChange={event => changeLoraStrength(Number(event.target.value))} />
            <input type="number" aria-label={`${loraSelection.strengthLabel}數值`} min="0" max="1" step="0.05" value={loraStrength}
              disabled={!full && isGenerating} onChange={event => changeLoraStrength(event.target.value === '' ? '' : Number(event.target.value))} />
          </div>
          <small>0–1，每次調整 0.05。{loraSelection.hint}</small>
          {loraError && <small className="dll-pic-quota-error" role="alert">{loraError}</small>}
        </div>}
  </>;

  const feedback = <>
    {(shared.error || sharedTask?.message) && <p role="status" className="dll-pic-message">{shared.error || sharedTask.message}</p>}
    {message && <div className="dll-pic-message" role="status">{message}</div>}
  </>;
  const generationNotice = (!shared.ready && !shared.error && '正在載入圖片工作區…')
    || (retiredOmni && 'Omni LoRA 已移除，請在進階設定切換模型。')
    || modelCompatibilityNote || loraError || openaiError || seedreamError
    || (invalidLockedSize && '來源已固定比例，請選擇 1K 或 2K 靜態圖片。')
    || (!selectedPrompt.trim() && (full ? '請先輸入 Prompt 或帶入工作區來源。' : '請先選擇有文字的 Prompt 來源。'))
    || (referenceBusy && '正在處理參考圖片…')
    || review.error;
  const readiness = <>
    {generationNotice && <p className="dll-generation-notice" role="status">{generationNotice}</p>}
    <DllGenerationReview review={review} draft={snapshot()} incompatibleRatio={!isAspectRatioSupported}
      source={custom ? null : source} projection={chosenProjection}
      toggle={(key, value) => setProjection({ ...chosenProjection, id: selectedSource?.id, [key]: value })}
      onUseOriginal={!custom && workspaceId === 'Prompt 工作台' ? onUseOriginal : undefined}
      disabled={!full && isGenerating} />
    <GenerationAccessNotice access={access} onKeys={openApiKeyModal} />
    {!isGenerating && needsReview && <p className="dll-generation-notice" role="status">
      {otherOwner ? '請切回原帳號核對上次任務。' : '有任務尚待核對，請先查詢結果。'}
      <button type="button" className="secondary" onClick={otherOwner
        ? () => window.dispatchEvent(new Event('dll-account-open'))
        : onShowTasks || (() => openDllWorkspace({ taskId: sharedTask?.id, showTasks: true }))}>{otherOwner ? '帳號設定' : '查看任務'}</button>
    </p>}
  </>;
  const quota = activeModel.provider === 'comfyCloud' && !DLL_LOCAL_ACCEPTANCE && !loraError && !seedreamError
    && (access.allowed || access.action === 'login') && <ComfyQuotaPanel compact={full} modelKey={activeModel.comfyModel} {...loraSettings}
      {...(is55 ? { customWidth: seedreamSettings.customWidth, customHeight: seedreamSettings.customHeight, referenceCount: seedreamSettings.referenceImages.length } : {})}
      resolution={activeResolution} aspectRatio={aspectRatio} refreshToken={`${sharedTask?.id}:${sharedTask?.images.length || 0}`} />;
  const generationBar = generationRegion && createPortal(
    <>
      <div className="dll-generation-buttons">
        <button className="primary-copy-btn dll-pic-generate-btn" type="button" onClick={handleGenerate} disabled={!canGenerate}><ImagePlus size={18} />{generateLabel}</button>
        <button type="button" className="secondary" disabled={!canQueue} onClick={async () => { try { await dllWorkspace.enqueue(snapshot()); setMessage('已加入待生成清單，保留排入時的文字與設定。'); } catch (error) { setMessage(error.message); } }}><ListPlus size={18} />加入待生成</button>
      </div>
      {taskList}
      <p className="dll-generation-summary"><strong>所選資訊</strong> {activeModel.label} · {is55 && activeResolution === 'custom' ? `${seedreamSettings.customWidth} × ${seedreamSettings.customHeight}` : is26 && openaiSettings.outputFormat === 'gif' ? `${gifSizeLabel(openaiSettings.gifSize)}（GIF）` : is26 && activeResolution === 'auto' ? '自動尺寸' : is26 && activeResolution === 'custom' ? `${openaiSettings.customWidth} × ${openaiSettings.customHeight}` : `${aspectRatio} · ${activeModel.resolutionLabels?.[activeResolution] || activeResolution.toUpperCase()}`} · {count} 張{activeModel.provider === 'openai' && ` · 畫質：${{ auto: '自動', low: '低', medium: '中', high: '高', xhigh: '超高', max: '最高' }[quality]}`}</p>
      {faceReference && <p className="dll-face-summary"><img src={faceReference} alt="" />{hasFaceSupport ? '已套用臉部參考' : '此模型不會使用臉部參考'}</p>}
      <p className="dll-generation-context">{custom ? '自訂 Prompt' : selectedSource?.label || '尚未帶入來源'}{activeModel.provider === 'comfyCloud' && !isFlux31 && ` · Seed：${seed === '' ? '隨機' : seed}`}{loraSelection.enabled && ` · ${loraLabel} ${loraSelection.adjustable ? loraStrength : loraSelection.strength}`}</p>
      <p className="dll-generation-context">生成與排入清單使用本次草稿（{draftLabel}）。{access.action === 'login' && '訪客清單不會轉入登入帳號。'}</p>
      {readiness}
      {quota}
      {feedback}
    </>,
    generationRegion,
  );
  const writingField = writingOptions && (
    <label className="field dll-pic-field dll-writing-field">
      <span>寫法</span>
      <select value={writingVersion} disabled={!selectedSource.writingTexts || (!full && isGenerating)}
        onChange={event => onWritingChange(selectedSource.id, event.target.value)}>
        {!writingVersion && <option value="">{writingTexts ? '已儲存的來源文字' : '請帶入工作台來源'}</option>}
        {writingOptions.map(([id, name]) => (
          <option key={id} value={id} disabled={!writingTexts?.[id]}>
            V{id} · {name}{writingTexts && !writingTexts[id] ? '（請重新帶入來源）' : ''}
          </option>
        ))}
      </select>
    </label>
  );
  const promptPanel = full && (
    <section className="dll-prompt-panel" aria-labelledby="dll-full-prompt-label">
      <div className="dll-pic-header">
        <label id="dll-full-prompt-label" className="control-section-title" htmlFor="dll-full-prompt">自訂本次 Prompt</label>
        {onBringSources && <button type="button" className="secondary dll-bring-button" onClick={onBringSources}>帶入{sourceWorkspace || 'Prompt 工作台'}來源</button>}
      </div>

      <div className={`dll-prompt-editor ${promptExpanded ? 'expanded' : ''}`}>
        <textarea id="dll-full-prompt" ref={promptInput} rows={promptExpanded ? 10 : 3}
          value={selectedPrompt} placeholder="在此貼上或輸入要生成的 Prompt"
          onChange={event => editPrompt(event.target.value)}
          onPaste={event => {
            const { value, selectionStart, selectionEnd } = event.currentTarget;
            if (!directInput && selectionStart === 0 && selectionEnd === value.length && event.clipboardData.getData('text/plain')) {
              // Keep the current value in place for the browser's native paste and undo.
              setDraftAppendix(undefined);
              setCustomPrompt(value);
              setPromptMode('direct');
            }
          }} />
        <div className="dll-prompt-tools">
          <details className="dll-workspace-sources">
            <summary>工作區來源{!directInput && selectedSource?.label ? ` · ${selectedSource.label}` : ''}</summary>
            <div className="dll-source-controls">
              <div className="dll-prompt-source-fields">
                <label className="field dll-pic-field"><span>Prompt 來源</span>
                  <select aria-label="Prompt 來源" value={custom ? '' : selectedSource?.id || ''}
                    onChange={event => chooseWorkspaceSource(event.target.value)}>
                    <option value="" disabled>選擇工作區來源</option>
                    {promptSources.map(source => <option key={source.id} value={source.id} disabled={!source.value?.trim()}>{source.label}</option>)}
                  </select>
                </label>
                {writingField}
              </div>
              {onBringSources && (!sourceWorkspace || sourceWorkspace === 'Prompt 工作台') && <p className="dll-pic-model-note">重新帶入會使用工作台當前預覽，包含生效中的附加。</p>}
              {promptMode === 'edited' && selectedSource?.value && <button type="button" className="dll-text-button" onClick={() => { setDraftAppendix(undefined); setPromptMode('source'); }}>還原來源文字</button>}
            </div>
          </details>
          <button type="button" className="dll-text-button" disabled={!selectedPrompt} onClick={clearPrompt}>清除</button>
          <button type="button" className="dll-text-button" aria-expanded={promptExpanded} aria-controls="dll-full-prompt" onClick={() => setPromptExpanded(value => !value)}>
            {promptExpanded ? '收合全文' : '展開全文'}
          </button>
        </div>
      </div>
      <DllDraftNotes appendix={appendix} onChange={setDraftAppendix} />
    </section>
  );

  const modelField = (
    <label className="field dll-pic-field">
      {full && <span>模型</span>}
      <select
        aria-label="模型"
        value={loraSelection.modelKey}
        disabled={!full && isGenerating}
        onChange={(event) => {
          const nextModelKey = event.target.value;
          if (!isOpenAI26(nextModelKey) && !['low', 'medium', 'high'].includes(quality)) setQuality('medium');
          const nextResolution = ['comfySeedream55', 'comfyMinimaxH3Image'].includes(nextModelKey) ? '2k' : getDllPicResolutionOption(nextModelKey, resolution).value;
          setModelKey(nextModelKey);
          if (nextModelKey === 'comfyMinimaxH3Image' && !isAspectRatioLocked) setAspectRatio('1:1');
          setLoraStrength(loadStoredLoraStrength(nextModelKey));
          setCount(1);
          setSeed('');
          setResolution(nextResolution);
          saveStoredGenerationSettings(nextModelKey, nextResolution);
        }}
      >
        {getDllPicSelectableModelEntries().map(([key, model]) => (
          <option key={key} value={key}>
            {model.label}
          </option>
        ))}
      </select>
    </label>
  );
  const ratioField = (
    <label className="field dll-pic-field">
      {full && <span>比例</span>}
      <select
        aria-label="比例"
        value={aspectRatio}
        onChange={(event) => setAspectRatio(event.target.value)}
        disabled={isAspectRatioLocked || (is55 && activeResolution === 'custom') || (is26 && (openaiSettings.outputFormat === 'gif' || ['auto', 'custom'].includes(activeResolution))) || (!full && isGenerating)}
      >
        {ratioOptions.map((option) => (
          <option key={option.value} value={option.value} disabled={!isDllPicAspectRatioSupported(modelKey, option.value)}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
  const countField = (
    <label className="field dll-pic-field">
      {full && <span>張數</span>}
      <select aria-label="張數" value={batch ? batch.length : count} disabled={Boolean(batch) || !full && isGenerating} onChange={(event) => setCount(Number(event.target.value))}>
        {(batch ? [batch.length] : countOptions).map((amount) => (
          <option key={amount} value={amount}>
            {amount} 張
          </option>
        ))}
      </select>
    </label>
  );
  const detailFields = <>
    {activeModel.supportsResolution ? (
      <label className="field dll-pic-field">
        <span>解析度</span>
        <select
          value={activeResolution}
          disabled={(!full && isGenerating) || (is26 && openaiSettings.outputFormat === 'gif')}
          onChange={(event) => {
            const nextResolution = event.target.value;
            setResolution(nextResolution);
            saveStoredGenerationSettings(modelKey, nextResolution);
          }}
        >
          {activeResolutionOptions.map((option) => (
            <option key={option.value} value={option.value} disabled={(is26 || is55) && isAspectRatioLocked && ['auto', 'custom'].includes(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    ) : null}

    {activeModel.comfyModel === 'krea3' && <label className="field dll-pic-field">
      <span>思考模式</span><select aria-label="思考模式" value={thinkingMode} disabled={!full && isGenerating} onChange={event => setThinkingMode(event.target.value)}>
        <option value="fast">Fast</option><option value="high">High</option>
      </select>
    </label>}

    {isFlux31 && <label className="field dll-pic-field">
      <span>生成模式</span><select aria-label="生成模式" value={flux31Mode} disabled={!full && isGenerating} onChange={event => setFlux31Mode(event.target.value)}>
        <option value="quality">Quality</option><option value="fast">Fast</option>
      </select>
    </label>}

    {activeModel.provider === 'openai' && <label className="field dll-pic-field">
      <span>畫質</span><select aria-label="畫質" value={quality} disabled={!full && isGenerating} onChange={event => setQuality(event.target.value)}>
        {is26 && <option value="auto">自動</option>}<option value="low">低</option><option value="medium">中</option><option value="high">高</option>{is26 && <><option value="xhigh">超高</option><option value="max">最高</option></>}
      </select>
    </label>}
  </>;
  const headerActions = <>
      {!full && <button type="button" className="secondary" onClick={() => openDllWorkspace({ sources: fullWorkspacePromptSources ?? promptSources, settings: { modelKey, loraStrength, selectedSourceId:activeId, aspectRatio, resolution: activeResolution, count, thinkingMode, ...(isFlux31 ? { flux31Mode } : {}), ...openaiSettings, ...(is55 ? seedreamSettings : isFlux31 ? fluxRefs : {}), seed: isFlux31 ? '' : seed, quality }, workspaceId, taskId: sharedTask?.id })}>開啟完整版</button>}
      <button ref={apiKeysButtonRef} className="secondary dll-pic-api-settings-btn" type="button" onClick={openApiKeyModal}>API Keys</button>
  </>;
  const modelControls = <>
    {isFlux31 && <Seedream55Controls fluxMode={flux31Mode} collapsible={full} settings={fluxRefs} onChange={setFluxRefs}
      resolution={activeResolution} count={count} disabled={referenceBusy || (!full && isGenerating)} onBusy={setReferenceBusy} />}
    {is55 && <Seedream55Controls collapsible={full} settings={seedreamSettings} onChange={setSeedreamSettings} resolution={activeResolution} aspectRatio={aspectRatio} count={count} disabled={referenceBusy || (!full && isGenerating)} onBusy={setReferenceBusy} />}
    {is55 && seedreamError && <p role="status" className="dll-pic-message">{seedreamError}</p>}
    {is26 && <OpenAI26Controls resolution={activeResolution} settings={{ ...openaiSettings, quality }} setSettings={setOpenaiSettings} disabled={!full && isGenerating} />}
    {is26 && (openaiError || invalidLockedSize) && <p role="status" className="dll-pic-message">{openaiError || '來源已固定比例，請選擇 1K 或 2K 靜態圖片。'}</p>}
  </>;
  const providerNotes = <>
    {(full || is55) && activeModel.provider === 'comfyCloud' && !isFlux31 && <div className="dll-seed-settings">
      <label className="field"><span>Seed</span><input aria-label="Seed" type="number" min="0" step="1" value={seed} onChange={event => setSeed(event.target.value)} placeholder="隨機（留空）" /></label>
      <button type="button" className="secondary" disabled={seed === ''} onClick={() => setSeed('')}>改用隨機</button>
      <small>留空為隨機；2 張時第二張使用 Seed + 1。</small>
    </div>}

    {activeModel.provider === 'openai' && <div className="dll-pic-model-note">使用 OpenAI API 額度。<a href="https://platform.openai.com/settings/organization/billing/credit-grants" target="_blank" rel="noreferrer">查看額度</a></div>}
    {activeModel.provider === 'comfyCloud' ? <div className="dll-pic-model-note">{full ? `依序取得每張圖片後才送下一張。成果保存於此瀏覽器，請下載重要圖片。${activeModel.comfyModel === 'krea3' ? ' Krea 3 可能改寫 Prompt，同一 Seed 不保證重現相同圖像。' : ''}${isFlux31 ? ' FLUX 3.1 無法使用 Seed 重現圖片，聯網參考為自動；合作夥伴節點另計耗額。' : ''}` : getComfyGenerationNote(activeModel, loraStrength)}</div> : null}
    {comfyPending ? <div className="dll-pic-actions">
      <button type="button" className="secondary" disabled={isGenerating || otherOwner} onClick={handleResumeComfy}>查詢上次任務</button>
      <button type="button" className="secondary" disabled={isGenerating || otherOwner} onClick={async () => {
        if (!window.confirm('結束追蹤不會取消雲端任務，也不會退還額度。請先確認 Comfy Cloud 作業佇列，避免重複生成。確定結束追蹤？')) return;
        try {
          await clearComfyPending(undefined, { expectedRequestId: comfyPending?.requestId || null });
          setMessage('已結束追蹤；雲端任務可能仍在執行');
        } catch (error) {
          setMessage(getGenerationErrorMessage(error));
        }
      }}>結束追蹤</button>
    </div> : null}
  </>;
  const apiKeyDialog = <>
    {isApiKeyModalOpen ? (
      <div className="modal-backdrop dll-pic-api-modal-backdrop" onClick={closeApiKeyModal}>
        <div
          className="modal-panel dll-pic-api-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dll-pic-api-modal-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-header dll-pic-api-modal-header">
            <div>
              <div className="control-section-title" id="dll-pic-api-modal-title">DLL_PIC Pro API Keys</div>
            </div>
            <button type="button" className="secondary dll-pic-lightbox-close" onClick={closeApiKeyModal}>
              關閉
            </button>
          </div>

          {keyError && <p role="alert">{keyError}</p>}
          <div className="dll-pic-api-key-list">
            {DLL_PIC_API_KEY_FIELDS.map((field) => (
              <label className="field dll-pic-api-key-field" key={field.provider}>
                <span className="dll-pic-api-key-label">
                  <span>{field.label}</span>
                  <span className="dll-pic-provider-pill">
                    {apiKeys[field.provider] ? '已設定' : '未設定'}
                  </span>
                </span>
                <input
                  className="text-input dll-pic-key-input"
                  type="password"
                  value={apiKeyDrafts[field.provider] || ''}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setApiKeyDrafts((currentDrafts) => ({
                      ...currentDrafts,
                      [field.provider]: nextValue,
                    }));
                  }}
                  placeholder={field.placeholder}
                />
              </label>
            ))}
            {DLL_PIC_PROXY_FIELDS.map((field) => (
              <div className="field dll-pic-api-key-field" key={field.provider}>
                <span className="dll-pic-api-key-label">
                  <span>{field.label}</span>
                  <span className="dll-pic-provider-pill">{field.status}</span>
                </span>
                <p className="dll-pic-proxy-note">{field.description}</p>
              </div>
            ))}
          </div>

          <div className="modal-actions dll-pic-api-modal-actions">
            <button type="button" className="secondary dll-pic-lightbox-close" onClick={closeApiKeyModal}>
              取消
            </button>
            <button type="button" className="primary-copy-btn dll-pic-save-key-btn" onClick={saveApiKeys}>
              更新並儲存
            </button>
          </div>
        </div>
      </div>
    ) : null}
  </>;
  // 完整版自己畫成果區。這裡的任務只有摘要（沒有圖片網址），照畫會讓整頁出錯。
  const resultZone = (!full || resultRegion) && (
    <div className="dll-pic-preview-zone" style={{ '--dll-pic-preview-ratio': aspectRatio === 'auto' ? '1 / 1' : aspectRatio.replace(':', ' / ') }}>
      {images.length === 0 ? (
        <div className="dll-pic-empty-preview">
          <span>{isGenerating ? '正在等待模型回圖' : '尚未生成預覽圖'}</span>
        </div>
      ) : (
        <div className="dll-pic-image-grid">
          {images.map((image, index) => (
            <figure
              key={`${image.src.slice(0, 48)}-${index}`}
              className={`dll-pic-image-card ${selectedImageIndex === index ? 'dll-pic-image-card-active' : ''}`}
            >
              <button
                type="button"
                className="dll-pic-image-select"
                onClick={() => openImagePreview(index)}
                aria-label={`開啟 DLL_PIC Pro 圖像 ${index + 1} 原尺寸預覽`}
              >
                <img src={image.src} alt={`DLL_PIC Pro generated ${index + 1}`} />
              </button>
              <figcaption>
                <span>#{index + 1}</span>
                <button type="button" className="secondary dll-pic-download-btn" disabled={DLL_LOCAL_ACCEPTANCE || ['image/gif', 'image/svg+xml'].includes(image.mimeType)} onClick={() => openVideoWorkspace({ ...image, owner: shared.owner }, index)}>製作影片</button>
                <button
                  type="button"
                  className="secondary dll-pic-download-btn"
                  onClick={() => handleDownloadImage(image.src, index)}
                  disabled={downloadingImageIndex === index}
                >
                  {downloadingImageIndex === index ? '下載中...' : '下載'}
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
  const resultDialog = <>
    {previewImage ? (
      <div className="modal-backdrop dll-pic-lightbox-backdrop" onClick={closeImagePreview}>
        <div
          className="modal-panel dll-pic-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`DLL_PIC Pro 圖像 ${previewImageIndex + 1} 原尺寸預覽`}
          style={previewDisplaySize ? {
            '--dll-pic-lightbox-width': `${previewDisplaySize.width}px`,
            '--dll-pic-lightbox-height': `${previewDisplaySize.height}px`,
          } : undefined}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-header dll-pic-lightbox-header">
            <div>
              <div className="control-section-title">DLL_PIC Pro 預覽圖 #{previewImageIndex + 1}</div>
            </div>
            <div className="dll-pic-lightbox-actions">
              <button type="button" className="secondary dll-pic-download-btn" onClick={() => {
                const image = previewImage; const index = previewImageIndex;
                closeImagePreview();
                openVideoWorkspace(image, index);
              }}>製作影片</button>
              <button
                type="button"
                className="secondary dll-pic-download-btn"
                onClick={() => handleDownloadImage(previewImage.src, previewImageIndex)}
                disabled={downloadingImageIndex === previewImageIndex}
              >
                {downloadingImageIndex === previewImageIndex ? '下載中...' : '下載'}
              </button>
              <button type="button" className="secondary dll-pic-lightbox-close" onClick={closeImagePreview}>
                關閉
              </button>
            </div>
          </div>
          <div className="dll-pic-lightbox-image-frame">
            <img
              src={previewImage.src}
              alt={`DLL_PIC Pro generated half size ${previewImageIndex + 1}`}
              onLoad={(event) => {
                setPreviewImageSize({
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                });
              }}
            />
          </div>
        </div>
      </div>
    ) : null}
  </>;

  // Compact row for a workspace that shows the picture itself; the same controls and checks, arranged differently.
  if (brief) return (
    <section className="dll-pic-panel dll-pic-brief" aria-label={title} aria-description={description}
      data-fold={foldable ? (unfolded ? 'open' : 'closed') : undefined}>
      {foldable && <button type="button" className="dll-brief-toggle" aria-expanded={unfolded} onClick={() => setUnfolded(open => !open)}>
        {unfolded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        <strong>生成圖像</strong>
        <span>{isGenerating ? generateLabel : `${activeModel.label} · ${aspectRatio} · ${count} 張`}</span>
      </button>}
      <p className="dll-pic-model-note">用 {selectedSource?.label} 生成{batch && `，${batch.length} 個瞬間各一張，依序送出`}{foldable && '，按下就送出'}</p>
      <div className="dll-brief-row">
        {modelField}
        {ratioField}
        {countField}
        <button className="primary-copy-btn dll-pic-generate-btn" type="button" onClick={handleGenerate} disabled={!canGenerate}>{generateLabel}</button>
      </div>
      {readiness}
      {feedback}
      <details className="dll-brief-more">
        <summary>更多設定 · {activeModelNote}</summary>
        <div className="dll-pic-settings-grid">{detailFields}{loraControls}</div>
        {modelControls}
        {providerNotes}
        {quota}
        <div className="dll-pic-header-actions">{headerActions}</div>
      </details>
      {apiKeyDialog}
      {resultRegion && createPortal(resultZone, resultRegion)}
      {resultDialog}
    </section>
  );

  const settingsPanel = (
    <section className={`dll-pic-panel ${full ? 'dll-full-settings' : ''} ${compact ? 'dll-pic-panel-compact' : ''}`} aria-label={title} aria-description={description}>
      <div className="dll-pic-header">
        <div className="control-section-title">{title}</div>
        <div className="dll-pic-header-actions">
          {headerActions}
        </div>
      </div>
      <div className="dll-pic-settings-grid">
        {!full && <div className="dll-prompt-source-fields"><label className="field dll-pic-field">
          {writingVersions && <span>Prompt 來源</span>}
          <select
            aria-label="Prompt 來源"
            className={!selectedPrompt ? 'select-muted' : ''}
            value={following ? 'follow' : selectedSource?.id || ''}
            disabled={!full && isGenerating}
            onChange={(event) => { setSelectedSourceId(event.target.value); setProjection({}); }}
          >
            {handoff && <option value="follow">跟隨目前閱讀版本</option>}
            {promptSources.map((source) => (
              <option key={source.id} value={source.id} disabled={!source.value?.trim()}>
                {source.label}
              </option>
            ))}
          </select>
        </label>{writingField}
          {handoff&&<small className="v5-source" role="status" data-different={reading!==activeId}>
            {!selectedPrompt?'尚無原稿':(following?'跟隨閱讀':selectedSourceId!==activeId?'指定來源不可用，暫用':reading!==activeId?'手動指定，與閱讀版本不同':'手動指定')+' · '+selectedSource.label+' 原稿（不含附加）'+(fixedRatio?' · 固定 '+fixedRatio:'')}
          </small>}
        </div>}

        {modelField}

        {!full && loraControls}
        {activeModel.comfyModel === 'minimaxH3Image' && h3Sizes[activeResolution]?.[aspectRatio] && <p className="dll-pic-model-note">輸出尺寸：{h3Sizes[activeResolution][aspectRatio].join(' × ')} px</p>}

        {ratioField}

        {detailFields}

        {countField}
      </div>

      {hasFaceSupport && <div className="dll-face-field">
        <strong>臉部參考圖（選用）</strong>
        <div className="dll-row">
          {faceReference && <img src={faceReference} alt="已選臉部參考圖" />}
          <label className="secondary dll-file-button">{faceReference ? '更換' : '上傳圖片'}
            <input type="file" aria-label="上傳臉部參考圖" accept="image/jpeg,image/png,image/webp" onChange={async event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              setFaceError('');
              if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                setFaceError('請選擇 JPEG、PNG 或 WebP 圖片');
                return;
              }
              const url = URL.createObjectURL(file);
              try { setFaceReference((await prepareVideoPng(url)).src); }
              catch (error) { setFaceError(error.message); }
              finally { URL.revokeObjectURL(url); }
            }} />
          </label>
          <button type="button" className="secondary" onClick={onPickFace}>從成果選取</button>
          {faceReference && <button className="dll-text-button" type="button" onClick={() => setFaceReference('')}>移除</button>}
        </div>
        {faceError && <p role="alert">{faceError}</p>}
      </div>}
      {modelControls}

      {full && loraSelection.supported && <details className="dll-advanced-settings">
        <summary>進階設定 · {loraVariants && !loraSelection.enabled ? 'LoRA' : loraLabel}{loraSelection.enabled ? ` 已套用（${loraSelection.adjustable ? loraStrength : loraSelection.strength}）` : ' 未套用'}</summary>
        <div>{loraControls}</div>
      </details>}

      {providerNotes}

      {!full && <div className="dll-pic-actions dll-pic-generate-actions">
        <span className="dll-pic-model-note">
          {activeModelNote}
        </span>
        {fullWorkspacePromptSources && <span className="dll-pic-model-note">快速生成使用工作台原文，不含自訂附加。完整版可帶入含附加的預覽，已有草稿時請按「帶入Prompt 工作台來源」。</span>}
        {readiness}
        {quota}
        <button className="primary-copy-btn dll-pic-generate-btn" type="button" onClick={handleGenerate} disabled={!canGenerate}>
          {generateLabel}
        </button>
      </div>}
      {!full && feedback}

      {apiKeyDialog}

      {!full && resultZone}

      {resultDialog}
    </section>
  );
  return <>{settingsPanel}{promptPanel}{generationBar}</>;
}
