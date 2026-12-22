import { onAuthStateChanged } from 'firebase/auth';
import './styles/studioNavigation.css';
import { firebaseAuth } from './lib/firebase.js';
import { dllWorkspace } from './lib/dllWorkspaceRuntime.js';
import { applyWritingVersions, buildDllWritingSources, normalizeWritingVersions } from './lib/promptWritingVersions.js';
import { getReferencePersonPreview, hasReferencePersonPreview } from './lib/referencePersonPreview.js';
import { accessoryRestoreNotices } from './lib/engine/accessoryPolicy.js';
import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { normalizeLocks } from './lib/engine';
import {
  MIDJOURNEY_PARAMETER_SELECTION_KEYS,
  normalizeMidjourneyParameterSettings,
} from './lib/engine/midjourneyParameterContract.js';
import {
  PAGE3_WORLD_SCENE_FIELD_CONFIG,
  PAGE3_WORLD_SCENE_FIELD_OPTIONS,
  buildPage3WorldSceneAnchor,
  buildPage3WorldSceneCinematicPrompt,
  buildPage1WorldSceneArchitecture,
  buildPage3WorldScenePrompt,
  buildPage3WorldSceneSummary,
  buildPage3WorldSceneWorldPrompt,
  createEmptyPage3WorldSceneProfile,
} from './lib/page3WorldScene';
import {
  buildCharacterCardPromptBundle,
  buildCharacterCardSavedCard,
  buildCharacterCardScenePerson,
  buildPage1LocksFromCharacterCardVariant,
  createEmptyCharacterCardVariant,
  getCharacterCardOptions,
  getCharacterCardSceneExpressions,
  normalizeCharacterCardVariant,
} from './lib/characterCardLab';
import {
  buildPage1LocksFromActionPoseCard,
  getActionPoseCardById,
} from './lib/actionPoseLab';
import { copyTextToClipboard } from './lib/clipboard';
import {
  buildRestoreLocks,
  createLineage,
  parseLocksFromStandardPrompt,
} from './features/saved-cards/cardCodec.js';
import { chooseLibraryMode } from './features/saved-cards/storageMode.js';
import { useFavoritesWorkspace } from './features/saved-cards/useFavoritesWorkspace.js';
import { usePromptWorkspace } from './features/page1/usePromptWorkspace.js';
import {
  readPromptAppendixPreferences, subscribePromptAppendixPreferences, writePromptAppendixPreferences,
} from './features/page1/promptAppendixPreferences.js';
import { readScenePersonSnapshot } from './lib/page3Person.js';
import { buildPage3SavedCard } from './features/page3/page3SavedCard.js';
import { loadJsonStorage, loadStringStorage, saveJsonStorage } from './features/storage/browserStorage.js';
import './index.css';
import VideoWorkspace from './components/VideoWorkspace.jsx';

const DllPicWorkspace = lazy(() => import('./components/DllPicWorkspace.jsx'));
const Page1Workspace = lazy(() => import('./components/Page1Workspace.jsx'));
const Page2Workspace = lazy(() => import('./components/Page2Workspace.jsx'));
const Page3Workspace = lazy(() => import('./components/Page3Workspace.jsx'));
const SavedCardsWorkspace = lazy(() => import('./components/SavedCardsWorkspace.jsx'));

const WRITING_VERSIONS_KEY = 'vps.page1.writingVersions';
const PAGE_MODE_KEY = 'vps.pageMode';
const PAGE2_PROFILE_KEY = 'vps.page2Profile';
const PAGE3_PROFILE_KEY = 'vps.page3Profile';
const APPEARANCE_STORAGE_KEY = 'vps.appearance';
function createEmptyPage3Profile() {
  return createEmptyPage3WorldSceneProfile();
}

function WorkspaceFallback() {
  return <div className="workspace-loading" role="status">載入工作區…</div>;
}

function readAppearancePreference() {
  try {
    const value = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    return ['dark', 'system'].includes(value) ? value : 'light';
  } catch {
    return 'light';
  }
}

async function loadLibrary() {
  const mode = await chooseLibraryMode({ enrolled: import.meta.env.VITE_SAVED_CARDS_V1 === 'true' });
  if (mode === 'durable') {
    try {
      const { useDurableFavorites } = await import('./features/saved-cards/useDurableFavorites.js');
      return { useLibrary: useDurableFavorites, storageBlocked: false };
    } catch {
      // Keep the workspaces available without starting a stale writer.
    }
  }
  return { useLibrary: useFavoritesWorkspace, storageBlocked: mode !== 'legacy' };
}

export default function App() {
  const [library, setLibrary] = useState(null);
  useEffect(() => {
    let active = true;
    void loadLibrary().then(value => { if (active) setLibrary(value); });
    return () => { active = false; };
  }, []);
  return library ? <Studio {...library} /> : <WorkspaceFallback />;
}

function Studio({ useLibrary, storageBlocked }) {
  const downloadInProgressRef = useRef(false);
  const [isDownloadingCards, setIsDownloadingCards] = useState(false);
  const importSavedCardsInputRef = useRef(null);
  const [copiedLabel, setCopiedLabel] = useState('');
  const [isImportPromptOpen, setIsImportPromptOpen] = useState(false);
  const [importPromptText, setImportPromptText] = useState('');
  const settingsRef = useRef(null);
  const [accountRequested, setAccountRequested] = useState(false);
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);
  const [appearance, setAppearance] = useState(readAppearancePreference);

  useLayoutEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      document.documentElement.dataset.theme = appearance === 'system'
        ? (query.matches ? 'dark' : 'light') : appearance;
    };
    sync();
    if (appearance === 'system') query.addEventListener('change', sync);
    try {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, appearance);
    } catch {
      // Keep the in-memory theme usable when browser storage is unavailable.
    }
    return () => query.removeEventListener('change', sync);
  }, [appearance]);

  const showToast = useCallback((label) => {
    setCopiedLabel(label);
    window.setTimeout(() => setCopiedLabel(''), 1800);
  }, []);

  const {
    locks,
    lockControls,
    coreLockControls,
    characterLockControls,
    wardrobeLockControls,
    wardrobeLocks,
    isOutfitPresetActive,
    isCloseupMode,
    isWormEyeAngle,
    closeupAllowedKeys,
    previewPrompt,
    updateLocks,
    rerollPreview,
  } = usePromptWorkspace();
  const [appendixPreferences, setAppendixPreferences] = useState(readPromptAppendixPreferences);
  useEffect(() => subscribePromptAppendixPreferences(setAppendixPreferences), []);
  function changeAppendixPreferences(patch) {
    const next = { ...appendixPreferences, ...patch };
    setAppendixPreferences(next);
    writePromptAppendixPreferences(next);
  }
  const [writingVersions, setWritingVersions] = useState(() =>
    normalizeWritingVersions(loadJsonStorage(WRITING_VERSIONS_KEY, {})));
  useEffect(() => {
    saveJsonStorage(WRITING_VERSIONS_KEY, { ...writingVersions, schemaVersion: 2 });
  }, [writingVersions]);
  const versionedPreview = useMemo(() => applyWritingVersions(previewPrompt, writingVersions), [previewPrompt, writingVersions]);
  const dllPromptSources = useMemo(() => buildDllWritingSources(previewPrompt, writingVersions), [previewPrompt, writingVersions]);
  const { templateId, customEnabled, customText, referenceRequested } = appendixPreferences;
  const referenceAvailable = hasReferencePersonPreview(previewPrompt);
  const referenceEnabled = referenceAvailable && referenceRequested;
  const referencePrompt = useMemo(() => referenceEnabled ? getReferencePersonPreview(previewPrompt) : null,
    [previewPrompt, referenceEnabled]);
  const fullWorkspacePromptSources = useMemo(() => {
    if (!referenceEnabled && !templateId && !customEnabled) return dllPromptSources;
    return buildDllWritingSources(referencePrompt || previewPrompt, writingVersions, templateId, {
      referencePerson: referenceEnabled, customEnabled, customText,
    });
  }, [referencePrompt, previewPrompt, writingVersions, templateId, referenceEnabled, customEnabled, customText, dllPromptSources]);
  const changeWritingVersion = (sourceId, version) => setWritingVersions(current => ({ ...current, [sourceId]: version }));
  const {
    favoritePrompts, libraryState,
    cloudAuth: favoriteCloudAuth,
    cloudSyncStatus: favoriteCloudSyncStatus,
    cloudLabel: favoriteCloudLabel,
    addFavoritePrompt,
    addFavoritePrompts,
    deleteFavoritePrompt,
    clearFavoritePrompts,
    signInFavorites,
    signOutFavorites,
  } = useLibrary({ showToast, storageBlocked });
  const [openScene, setOpenScene] = useState(false);
  const [pageMode, changePage] = useState(() => {
    const stored = loadStringStorage(PAGE_MODE_KEY, 'page1');
    return ['page5', 'actionPose', 'observationCapture'].includes(stored) ? 'page1' : stored;
  });
  function setPageMode(destination) {
    setOpenScene(false);
    changePage(destination);
  }
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pageMode]);
  const characterCards = useMemo(() => getCharacterCardOptions(lockControls), [lockControls]);
  const characterSceneExpressions = useMemo(() => getCharacterCardSceneExpressions(lockControls), [lockControls]);
  const [page2Profile, setPage2Profile] = useState(() => (
    normalizeCharacterCardVariant(loadJsonStorage(PAGE2_PROFILE_KEY, createEmptyCharacterCardVariant(characterCards)), characterCards)
  ));
  const normalizedPage2Profile = useMemo(() => normalizeCharacterCardVariant(page2Profile, characterCards), [page2Profile, characterCards]);
  const page2PromptBundle = useMemo(() => buildCharacterCardPromptBundle(characterCards, normalizedPage2Profile), [characterCards, normalizedPage2Profile]);
  const [page3Profile, setPage3Profile] = useState(() => loadJsonStorage(PAGE3_PROFILE_KEY, createEmptyPage3Profile()));

  useEffect(() => {
    try { window.localStorage.setItem(PAGE_MODE_KEY, pageMode); }
    catch { /* Navigation remains available when storage is full or disabled. */ }
  }, [pageMode]);

  useEffect(() => {
    saveJsonStorage(PAGE2_PROFILE_KEY, page2Profile);
  }, [page2Profile]);

  useEffect(() => {
    saveJsonStorage(PAGE3_PROFILE_KEY, page3Profile);
  }, [page3Profile]);


  const displayPrompts = favoritePrompts;
  const page3FieldOptions = PAGE3_WORLD_SCENE_FIELD_OPTIONS;
  const page3Summary = useMemo(() => buildPage3WorldSceneSummary(page3Profile), [page3Profile]);
  const page3Anchor = useMemo(() => buildPage3WorldSceneAnchor(page3Profile), [page3Profile]);
  const page3Prompt = useMemo(() => buildPage3WorldScenePrompt(page3Profile), [page3Profile]);
  const page3CinematicPrompt = useMemo(() => buildPage3WorldSceneCinematicPrompt(page3Profile), [page3Profile]);
  const page3WorldPrompt = useMemo(() => buildPage3WorldSceneWorldPrompt(page3Profile), [page3Profile]);

  const handleGenerate = useCallback(async () => {
    if (!versionedPreview) return;
    const nextPrompt = {
      ...versionedPreview,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString(),
    };
    nextPrompt.lineage = createLineage(nextPrompt);
    if (!await addFavoritePrompt(nextPrompt)) return;
    showToast(templateId || referenceEnabled || (customEnabled && customText.trim())
      ? '原始版本已存到 Saved Cards，未含附加' : '目前 Prompt 已存到 Saved Cards');
  }, [addFavoritePrompt, versionedPreview, showToast, templateId, referenceEnabled, customEnabled, customText]);

  const handleRerollPreview = useCallback(() => {
    rerollPreview();
    showToast('已依目前設定重新隨機生成');
  }, [rerollPreview, showToast]);

  const handleApplyPage3WorldSceneArchitecture = useCallback(() => {
    const architecture = buildPage1WorldSceneArchitecture(page3Profile);
    if (!architecture.text) {
      showToast('PAGE3 目前沒有可匯入的世界場景');
      return;
    }

    updateLocks((prev) => ({
      ...prev,
      locationId: '',
      fixedCompositionSetId: 'none',
      fixedSetPositionId: 'none',
      fixedSetCaptureModeId: 'photographer-shot',
      fixedSetPerformanceStateId: 'model-natural',
      importedWorldSceneMode: 'architecture',
      importedWorldSceneLabel: architecture.label,
      importedWorldSceneArchitectureText: architecture.text,
    }));
    showToast(`已套用 PAGE3 空景架構：${architecture.label}`);
  }, [page3Profile, showToast, updateLocks]);

  const handleApplyPreviewSelection = useCallback(() => {
    if (!previewPrompt?.selection) {
      showToast('目前沒有可回填的預覽選項');
      return;
    }
    const restoredLocks = buildRestoreLocks(previewPrompt.selection, lockControls);
    updateLocks(() => normalizeLocks(restoredLocks), { restoringSelection: true });
    showToast('已將目前預覽回填到所有選項');
  }, [lockControls, previewPrompt, showToast, updateLocks]);

  const handleApplyActionPoseCardToPage1 = useCallback((cardId, successLabel = '') => {
    const card = getActionPoseCardById(cardId);
    if (!card || card.mode !== 'single') {
      showToast('目前沒有可套用的單人動作卡');
      return false;
    }
    if (locks.subjectCount === '2') {
      showToast('單人動作卡暫不支援 PAGE1 雙人模式');
      return false;
    }
    const selectedSpecialSubject = lockControls
      .find((control) => control.key === 'specialSubjectId')
      ?.options?.find((option) => option.id === locks.specialSubjectId);
    if (selectedSpecialSubject?.specialSubject) {
      showToast('專用特殊角色暫不套用動作姿勢卡');
      return false;
    }

    updateLocks((prevLocks) => normalizeLocks(buildPage1LocksFromActionPoseCard(prevLocks, card.id)));
    setPageMode('page1');
    showToast(successLabel || `動作姿勢已套用到 PAGE1：${card.title}`);
    return true;
  }, [lockControls, locks.specialSubjectId, locks.subjectCount, showToast, updateLocks]);

  const handleApplySavedCardSelection = useCallback((prompt) => {
    if (!prompt?.selection) {
      showToast('這張卡片沒有可回填的選項設定');
      return;
    }

    if (prompt.source === 'actionPose') {
      handleApplyActionPoseCardToPage1(prompt.selection.actionPoseCardId, '已套用收藏動作卡到 PAGE1');
      return;
    }

    const restoredLocks = buildRestoreLocks(prompt.selection, lockControls);
    updateLocks(() => normalizeLocks(restoredLocks), { restoringSelection: true });
    setPageMode('page1');
    showToast(['已套用收藏卡片的預覽選項', ...(prompt.accessoryRestoreNotices || []), ...accessoryRestoreNotices(prompt.selection)].join(' '));
  }, [handleApplyActionPoseCardToPage1, lockControls, showToast, updateLocks]);

  const handleDeletePrompt = useCallback((prompt) => {
    deleteFavoritePrompt(prompt.id);
  }, [deleteFavoritePrompt]);

  const handleDownloadAll = async (items = displayPrompts) => {
    if (items.length === 0 || downloadInProgressRef.current) return false;
    downloadInProgressRef.current = true;
    setIsDownloadingCards(true);
    try {
      const { downloadSavedCardsArchive } = await import('./features/saved-cards/savedCardArchive.js');
      if (!await downloadSavedCardsArchive(items)) throw new Error('Empty collection archive');
      if (items.some(item => !String(item?.id || '').trim())) {
        showToast('部分收藏缺少識別碼，ZIP 只含可匯出的收藏。請保留原始資料。');
        return false;
      }
      showToast(`已送出 ${items.length} 筆收藏的下載，請查看瀏覽器下載紀錄。`);
      return true;
    } catch {
      showToast('下載失敗，收藏仍保留在本頁。請勿重新整理，請稍後重試。');
      return false;
    } finally {
      downloadInProgressRef.current = false;
      setIsDownloadingCards(false);
    }
  };

  const handleClearFavorites = async (snapshot, ids) => {
    if (await clearFavoritePrompts(snapshot, ids)) showToast(`已從本機清除 ${ids.length} 張收藏`);
    else showToast('未能完成清除，請核對收藏與同步狀態。');
  };

  const handleSignInFavorites = useCallback(async () => {
    if (await signInFavorites()) setIsSettingsMenuOpen(false);
  }, [signInFavorites]);

  const handleSignOutFavorites = useCallback(async () => {
    if (await signOutFavorites()) setIsSettingsMenuOpen(false);
  }, [signOutFavorites]);

  const handleOpenImportSavedCards = () => {
    importSavedCardsInputRef.current?.click();
  };

  const handleImportSavedCards = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const { parseSavedCardsArchive } = await import('./features/saved-cards/savedCardArchive.js');
      const importedPrompts = await parseSavedCardsArchive(file, lockControls);
      if (!await addFavoritePrompts(importedPrompts)) return;
      showToast(`已匯入 ${importedPrompts.length} 張最愛卡片`);
    } catch {
      showToast('ZIP 格式錯誤，無法匯入 Favorites');
    }
  };

  const handleCopyText = async (label, text) => {
    if (!text) return;
    try {
      await copyTextToClipboard(text);
      setCopiedLabel(label);
      window.setTimeout(() => setCopiedLabel(''), 1800);
    } catch {
      setCopiedLabel('Copy failed');
      window.setTimeout(() => setCopiedLabel(''), 1800);
    }
  };

  const applyLocksToConsole = useCallback((
    nextLocks,
    successLabel,
    { preserveMidjourneySettings = true } = {},
  ) => {
    const restoredLocks = buildRestoreLocks(nextLocks, lockControls);
    updateLocks((previousLocks) => normalizeLocks(
      preserveMidjourneySettings
        ? {
            ...restoredLocks,
            ...normalizeMidjourneyParameterSettings(previousLocks),
          }
        : restoredLocks
    ), { restoringSelection: true });
    setPageMode('page1');
    showToast(successLabel);
  }, [lockControls, showToast, updateLocks]);

  const handleApplyImportedPrompt = () => {
    const { locks: parsedLocks, matchedControls } = parseLocksFromStandardPrompt(importPromptText, lockControls);
    if (matchedControls.length === 0) {
      showToast('沒有解析到可回填的標準欄位');
      return;
    }
    const includesMidjourneyTail = matchedControls.some(
      ({ key }) => MIDJOURNEY_PARAMETER_SELECTION_KEYS.includes(key)
    );
    applyLocksToConsole(
      parsedLocks,
      [`已回填 ${matchedControls.length} 個欄位到主控台`, ...accessoryRestoreNotices(parsedLocks)].join(' '),
      { preserveMidjourneySettings: !includesMidjourneyTail },
    );
    setIsImportPromptOpen(false);
    setImportPromptText('');
  };

  const handleApplyPage2CharacterCard = useCallback(() => {
    updateLocks((prevLocks) => normalizeLocks(
      buildPage1LocksFromCharacterCardVariant(prevLocks, normalizedPage2Profile, characterCards)
    ));
    setPageMode('page1');
    showToast('角色卡設定已匯回 PAGE1');
  }, [characterCards, normalizedPage2Profile, showToast, updateLocks]);

  const handleSavePage2Card = useCallback(async () => {
    if (!page2PromptBundle.outputs.length) {
      showToast('請先選擇角色卡再加入 Saved Cards');
      return;
    }

    const nextCard = buildCharacterCardSavedCard(characterCards, normalizedPage2Profile, page2PromptBundle);
    if (!await addFavoritePrompt(nextCard)) return;
    setPageMode('page4');
    showToast('角色卡 Prompt 已加入 Saved Cards');
  }, [addFavoritePrompt, characterCards, normalizedPage2Profile, page2PromptBundle, showToast]);


  const handlePage3PersonChange = useCallback((source) => {
    let person;
    if (source === 'default') {
      person = { source };
    } else if (source === 'prompt-workbench') {
      person = readScenePersonSnapshot(previewPrompt);
      if (!person) {
        showToast('請先在 Prompt 工作台準備可匯入的單人預覽');
        return;
      }
    } else if (source === 'character-lab') {
      person = buildCharacterCardScenePerson(page2PromptBundle, characterSceneExpressions);
      if (!person) {
        showToast('請先在角色建模選擇角色');
        return;
      }
    }
    setPage3Profile((profile) => {
      const next = { ...profile };
      if (person) next.person = person;
      else delete next.person;
      return next;
    });
    if (person?.text) showToast(`已匯入人物：${person.label}`);
  }, [characterSceneExpressions, page2PromptBundle, previewPrompt, showToast]);

  const handleSavePage3Card = useCallback(async () => {
    if (!page3Prompt) {
      showToast('請先完成場景設定再加入 Saved Cards');
      return;
    }

    const nextCard = buildPage3SavedCard(
      page3Profile,
      page3Summary,
      page3Anchor,
      page3Prompt,
      page3CinematicPrompt,
      page3WorldPrompt
    );
    if (!await addFavoritePrompt(nextCard)) return;
    setPageMode('page4');
    showToast('場景建模 Prompt 已加入 Saved Cards');
  }, [addFavoritePrompt, page3Anchor, page3CinematicPrompt, page3Profile, page3Prompt, page3Summary, page3WorldPrompt, showToast]);

  const [dllIncoming, setDllIncoming] = useState(null);
  function openDllTab() {
    if (pageMode === 'dll') return;
    setDllIncoming(null);
    setPageMode('dll');
  }
  useEffect(() => {
    if (!firebaseAuth) { void dllWorkspace.setUser(null); return undefined; }
    return onAuthStateChanged(firebaseAuth, user => { void dllWorkspace.setUser(user?.uid); });
  }, []);
  useEffect(() => {
    const open = event => {
      setDllIncoming(event.detail);
      if (!dllWorkspace.getSnapshot().draft && event.detail.sources) dllWorkspace.draft({ ...event.detail.settings, sources: event.detail.sources, workspaceId: event.detail.workspaceId });
      if (event.detail.taskId) dllWorkspace.select(event.detail.taskId);
      setPageMode('dll');
    };
    window.addEventListener('dll-workspace-open', open);
    return () => window.removeEventListener('dll-workspace-open', open);
  }, []);

  useEffect(() => {
    const openAccount = () => {
      setAccountRequested(true);
      setIsSettingsMenuOpen(true);
    };
    window.addEventListener('dll-account-open', openAccount);
    return () => window.removeEventListener('dll-account-open', openAccount);
  }, []);
  useLayoutEffect(() => {
    if (!isSettingsMenuOpen || !accountRequested) return;
    const panel = settingsRef.current?.querySelector('.settings-menu');
    const target = panel?.querySelector('button.account-action:enabled') || panel;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [accountRequested, isSettingsMenuOpen]);
  useEffect(() => {
    if (!isSettingsMenuOpen) return;
    function close(event) {
      if (event.type === 'keydown') {
        if (event.key !== 'Escape') return;
        settingsRef.current?.querySelector('.settings-trigger')?.focus();
      } else if (settingsRef.current?.contains(event.target)) return;
      setAccountRequested(false);
      setIsSettingsMenuOpen(false);
    }
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
    };
  }, [isSettingsMenuOpen]);


  useEffect(() => {
    const open = () => setPageMode('video');
    window.addEventListener('dll-video-open', open);
    return () => window.removeEventListener('dll-video-open', open);
  }, []);

  return (
    <div className={`container ${pageMode === 'dll' ? 'dll-page' : pageMode === 'video' ? 'video-page' : ''}`}>
      <header className="page-header">
        <div className="page-header-content">
          <h1 className="eyebrow workbench-brand">Virtual Photography Studio</h1>
          <div className="page-header-toolbar">
            <div className="page-mode-switch" role="group" aria-label="切換工作區">
              <button
                type="button"
                aria-pressed={pageMode === 'page1'} className={pageMode === 'page1' ? 'tab-primary-active page-mode-button' : 'secondary page-mode-button'}
                onClick={() => setPageMode('page1')}
              >
                Prompt 工作台
              </button>
              <button
                type="button"
                aria-pressed={pageMode === 'page2'} className={pageMode === 'page2' ? 'tab-primary-active page-mode-button' : 'secondary page-mode-button'}
                onClick={() => setPageMode('page2')}
              >
                角色建模
              </button>
              <button
                type="button"
                aria-pressed={pageMode === 'page3'} className={pageMode === 'page3' ? 'tab-primary-active page-mode-button' : 'secondary page-mode-button'}
                onClick={() => setPageMode('page3')}
              >
                場景建模
              </button>
              <button type="button" aria-pressed={pageMode === 'dll'} className={pageMode === 'dll' ? 'tab-primary-active page-mode-button' : 'secondary page-mode-button'} onClick={openDllTab}>DLL_PIC Pro</button>
              <button type="button" aria-pressed={pageMode === 'video'} className={pageMode === 'video' ? 'tab-primary-active page-mode-button' : 'secondary page-mode-button'} onClick={() => setPageMode('video')}>DLL_VIDEO Pro</button>
              <button
                type="button"
                aria-pressed={pageMode === 'page4'} className={pageMode === 'page4' ? 'tab-primary-active page-mode-button' : 'secondary page-mode-button'}
                onClick={() => setPageMode('page4')}
              >
                Saved Cards
              </button>
            </div>

            <div ref={settingsRef} className="site-settings">
              <button
                type="button"
                className="settings-trigger"
                aria-label="設定"
                aria-expanded={isSettingsMenuOpen}
                onClick={() => { setAccountRequested(false); setIsSettingsMenuOpen(prev => !prev); }}
              >
                設定
              </button>
              {isSettingsMenuOpen ? (
                <div className="settings-menu" role="group" aria-label="帳號與外觀設定" tabIndex={-1}>
                  <div className="settings-menu-title">帳號與外觀</div>
                  <div className="settings-appearance" role="group" aria-label="外觀">
                    <span className="settings-appearance-label">外觀</span>
                    <div className="settings-appearance-options">
                      <button
                        type="button"
                        className={appearance === 'light' ? 'settings-appearance-option active' : 'settings-appearance-option'}
                        aria-pressed={appearance === 'light'}
                        onClick={() => setAppearance('light')}
                      >
                        淺色
                      </button>
                      <button
                        type="button"
                        className={appearance === 'dark' ? 'settings-appearance-option active' : 'settings-appearance-option'}
                        aria-pressed={appearance === 'dark'}
                        onClick={() => setAppearance('dark')}
                      >
                        深色
                      </button>
                      <button
                        type="button"
                        className={appearance === 'system' ? 'settings-appearance-option active' : 'settings-appearance-option'}
                        aria-pressed={appearance === 'system'}
                        onClick={() => setAppearance('system')}
                      >
                        跟隨系統
                      </button>
                    </div>
                  </div>
                  <div className={`settings-menu-status sync-status-${favoriteCloudSyncStatus}`}>
                    {favoriteCloudLabel}
                    <div>帳號登入後，收藏同步與代管生成會分別確認權限。自備金鑰請在生成面板設定。</div>
                  </div>
                  {favoriteCloudAuth?.user ? (
                    <button className="secondary account-action" onClick={handleSignOutFavorites}>
                      Sign Out Firebase
                    </button>
                  ) : (
                    <button className="secondary account-action" onClick={handleSignInFavorites} disabled={favoriteCloudAuth?.status === 'disabled'}>
                      Sign In Firebase
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <Suspense fallback={<WorkspaceFallback />}>
        {pageMode === 'video' ? null : pageMode === 'dll' ? <DllPicWorkspace onReturnVideo={() => setPageMode('video')} workbenchSources={fullWorkspacePromptSources} rawWorkbenchSources={dllPromptSources} incoming={dllIncoming}
          writingVersions={writingVersions} onWritingChange={changeWritingVersion} /> : pageMode === 'page1' ? (
          <Page1Workspace worldProfile={page3Profile} openScene={openScene} previewArchitecture={buildPage1WorldSceneArchitecture(page3Profile)}
            workspace={{
              coreLockControls,
              characterLockControls,
              wardrobeLockControls,
              wardrobeLocks,
              locks,
              isCloseupMode,
              isWormEyeAngle,
              closeupAllowedKeys,
              isOutfitPresetActive,
              lockControls,
              previewPrompt, versionedPreview, writingVersions, dllPromptSources, appendixPreferences,
              referenceAvailable, referencePrompt, fullWorkspacePromptSources,
            }}
            actions={{
              updateLocks,
              handleCopyText,
              handleGenerate,
              handleRerollPreview,
              changeWritingVersion,
              changeAppendixPreferences,
              handleApplyPreviewSelection,
              onApplyPage3WorldSceneArchitecture: handleApplyPage3WorldSceneArchitecture,
              showToast,
            }}
            importDialog={{
              isOpen: isImportPromptOpen,
              setIsOpen: setIsImportPromptOpen,
              text: importPromptText,
              setText: setImportPromptText,
              handleApply: handleApplyImportedPrompt,
            }}
          />
        ) : pageMode === 'page2' ? (
        <Page2Workspace workbenchLocks={locks} workbenchControls={lockControls}
          characterCards={characterCards}
          sceneExpressions={characterSceneExpressions}
          profile={normalizedPage2Profile}
          setProfile={setPage2Profile}
          promptBundle={page2PromptBundle}
          onCopyText={handleCopyText}
          onSaveCard={handleSavePage2Card}
          onApplyToPage1={handleApplyPage2CharacterCard}
        />
      ) : pageMode === 'page3' ? (
        <Page3Workspace workbenchLocks={locks} workbenchControls={lockControls}
          onPreviewInWorkbench={() => { setOpenScene(true); changePage('page1'); }}
          fieldConfig={PAGE3_WORLD_SCENE_FIELD_CONFIG}
          fieldOptions={page3FieldOptions}
          profile={page3Profile}
          setProfile={setPage3Profile}
          summary={page3Summary}
          anchor={page3Anchor}
          prompt={page3Prompt}
          cinematicPrompt={page3CinematicPrompt}
          worldPrompt={page3WorldPrompt}
          onCopyText={handleCopyText}
          onSaveCard={handleSavePage3Card}
          onPersonChange={handlePage3PersonChange}
          createEmptyProfile={createEmptyPage3Profile}
        />
      ) : (
        <SavedCardsWorkspace
          libraryState={libraryState}
          cloudLabel={favoriteCloudLabel}
          cloudStatus={favoriteCloudSyncStatus}
          favoritePrompts={favoritePrompts}
          displayPrompts={displayPrompts}
          handleDownloadAll={handleDownloadAll}
          isDownloadingCards={isDownloadingCards}
          handleClearFavorites={handleClearFavorites}
          importSavedCardsInputRef={importSavedCardsInputRef}
          handleOpenImportSavedCards={handleOpenImportSavedCards}
          handleImportSavedCards={handleImportSavedCards}
          handleDeletePrompt={handleDeletePrompt}
          handleApplySavedCardSelection={handleApplySavedCardSelection}
        />
        )}
      </Suspense>
      <VideoWorkspace active={pageMode === 'video'} onChooseImage={() => { setDllIncoming({ fromVideo: true }); setPageMode('dll'); }} onNavigate={() => setPageMode('video')} />

      {(libraryState.warning || libraryState.conflicts?.length > 0 || favoriteCloudSyncStatus === 'error') && pageMode !== 'page4' && (
        <button className="studio-storage-warning" onClick={() => setPageMode('page4')}>
          {libraryState.warning ? '收藏未完整保存，前往備份' : '收藏同步需要核對，前往查看'}
        </button>
      )}
      {copiedLabel ? (
        <div className="toast" role="status" aria-live="polite" aria-atomic="true">
          {copiedLabel}
        </div>
      ) : null}
    </div>
  );
}
