import { withGrokImagineForSave } from '../../lib/grokImagineResult.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  deserializeFavoritePromptCollection,
  mergeFavoritePrompts,
  serializeFavoritePrompt,
} from './cardCodec.js';
import { openLocalLibrary, storageWarnings } from './safeLocalLibrary.js';

const CLOUD_SYNC_DELAY_MS = 900;
const CLOUD_BATCH_SYNC_THRESHOLD = 25;
let cloudRepositoryPromise = null;

function loadCloudRepository() {
  cloudRepositoryPromise ||= import('../../lib/favoritesRepository.js');
  return cloudRepositoryPromise;
}

function createPendingMutations() {
  return { upserts: new Map(), deletes: new Set() };
}

export function useFavoritesWorkspace({ showToast }) {
  const [library] = useState(() => openLocalLibrary());
  const [localError, setLocalError] = useState(library.error);
  const [favoritePrompts, setFavoritePrompts] = useState(library.cards);
  const accountEpoch = useRef(0);
  const [cloudAuth, setCloudAuth] = useState({ status: 'loading', user: null, error: null });
  const [cloudSyncStatus, setCloudSyncStatus] = useState('local-only');
  const favoritePromptsRef = useRef(favoritePrompts);
  const cloudAuthRef = useRef(cloudAuth);
  const cloudSyncReadyRef = useRef(false);
  const cloudMutationTimerRef = useRef(null);
  const pendingMutationsRef = useRef(createPendingMutations());

  const saveLocal = useCallback((next, destructive = false) => {
    const failure = library.save(next);
    setLocalError(failure);
    if (!failure || !destructive) {
      favoritePromptsRef.current = next;
      setFavoritePrompts(next);
    }
    if (failure) showToast(storageWarnings[failure]);
    return !failure;
  }, [library, showToast]);

  useEffect(() => () => {
    if (cloudMutationTimerRef.current) window.clearTimeout(cloudMutationTimerRef.current);
  }, []);

  const scheduleCloudMutationFlush = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (cloudMutationTimerRef.current) window.clearTimeout(cloudMutationTimerRef.current);
    const epoch = accountEpoch.current;
    if (cloudSyncReadyRef.current) setCloudSyncStatus('saving');
    cloudMutationTimerRef.current = window.setTimeout(async () => {
      cloudMutationTimerRef.current = null;
      if (epoch !== accountEpoch.current) return;
      const currentAuth = cloudAuthRef.current;
      if (currentAuth.status !== 'signed-in' || !currentAuth.user) {
        pendingMutationsRef.current = createPendingMutations();
        return;
      }
      if (!cloudSyncReadyRef.current) return;

      if (!library.isCurrent?.()) {
        setLocalError('changed');
        setCloudSyncStatus('error');
        return;
      }
      const pending = pendingMutationsRef.current;
      pendingMutationsRef.current = createPendingMutations();
      const upserts = [...pending.upserts.values()];
      const deletes = [...pending.deletes].filter((id) => !pending.upserts.has(id));
      if (upserts.length === 0 && deletes.length === 0) return;

      setCloudSyncStatus('saving');
      try {
        const repository = await loadCloudRepository();
        if (epoch !== accountEpoch.current) return;
        if (!library.isCurrent()) throw new Error('Storage changed');
        if (deletes.length > 0) {
          await Promise.all(deletes.map((id) => repository.deleteCloudFavorite(currentAuth.user.uid, id)));
        }
        if (upserts.length >= CLOUD_BATCH_SYNC_THRESHOLD) {
          await repository.saveCloudFavorites(currentAuth.user.uid, upserts);
        } else {
          await Promise.all(upserts.map((favorite) => repository.saveCloudFavorite(currentAuth.user.uid, favorite)));
        }
        if (epoch === accountEpoch.current && !cloudMutationTimerRef.current) setCloudSyncStatus('synced');
      } catch (error) {
        if (epoch !== accountEpoch.current) return;
        console.error('Failed to sync cloud favorite mutations:', error);
        setCloudSyncStatus('error');
        pendingMutationsRef.current = {
          upserts: new Map([...pending.upserts, ...pendingMutationsRef.current.upserts]),
          deletes: new Set([...pending.deletes, ...pendingMutationsRef.current.deletes]),
        };
        showToast('Firebase Favorites 同步失敗，已保留本機資料');
      }
    }, CLOUD_SYNC_DELAY_MS);
  }, [library, showToast]);

  const queueUpserts = useCallback((prompts) => {
    const pending = pendingMutationsRef.current;
    prompts.forEach((prompt) => {
      const favorite = serializeFavoritePrompt(prompt);
      if (!favorite?.i) return;
      pending.deletes.delete(favorite.i);
      pending.upserts.set(favorite.i, favorite);
    });
    scheduleCloudMutationFlush();
  }, [scheduleCloudMutationFlush]);

  const addFavoritePrompts = useCallback((prompts) => {
    const next = mergeFavoritePrompts(favoritePromptsRef.current, prompts);
    const saved = saveLocal(next);
    if (saved) queueUpserts(prompts);
    return saved;
  }, [saveLocal, queueUpserts]);

  const addFavoritePrompt = useCallback(prompt =>
    addFavoritePrompts([withGrokImagineForSave(prompt)]), [addFavoritePrompts]);

  const deleteFavoritePrompt = useCallback((favoriteId) => {
    if (!favoriteId || localError || cloudSyncStatus === 'loading') return false;
    const next = favoritePromptsRef.current.filter(item => item.id !== favoriteId);
    if (!saveLocal(next, true)) return false;
    const pending = pendingMutationsRef.current;
    pending.upserts.delete(favoriteId);
    pending.deletes.add(favoriteId);
    scheduleCloudMutationFlush();
    return true;
  }, [scheduleCloudMutationFlush, saveLocal, localError, cloudSyncStatus]);

  // No deferred whole-collection delete. Only the versioned backend can bind a
  // remote clear to the confirmed IDs and revisions.
  const canClear = !localError && ['signed-out', 'disabled', 'unauthorized'].includes(cloudAuth.status);
  const clearFavoritePrompts = useCallback(snapshot => {
    if (!canClear || snapshot !== favoritePromptsRef.current
        || cloudAuthRef.current.status !== cloudAuth.status) return false;
    return saveLocal([], true);
  }, [canClear, cloudAuth.status, saveLocal]);

  useEffect(() => {
    let isCancelled = false;
    let unsubscribe = () => {};

    loadCloudRepository()
      .then(({ loadCloudFavorites, subscribeToFavoriteAuth }) => {
        if (isCancelled) return;
        unsubscribe = subscribeToFavoriteAuth((nextAuthState) => {
          const epoch = ++accountEpoch.current;
          cloudAuthRef.current = nextAuthState;
          cloudSyncReadyRef.current = false;
          pendingMutationsRef.current = createPendingMutations();
          setCloudAuth(nextAuthState);
          if (nextAuthState.status !== 'signed-in' || !nextAuthState.user) {
            setCloudSyncStatus(nextAuthState.status === 'disabled' ? 'disabled' : 'local-only');
            return;
          }

          setCloudSyncStatus('loading');
          loadCloudFavorites(nextAuthState.user.uid)
            .then((cloudFavorites) => {
              if (isCancelled || epoch !== accountEpoch.current) return;
              const hydrated = deserializeFavoritePromptCollection(cloudFavorites);
              const merged = mergeFavoritePrompts(hydrated, favoritePromptsRef.current);
              if (library.error || !saveLocal(merged)) {
                setCloudSyncStatus('error');
                return;
              }
              cloudSyncReadyRef.current = true;
              setCloudSyncStatus('synced');

              const existing = new Set(hydrated.map(card => card.id));
              const additions = merged.filter(card => !existing.has(card.id));
              if (additions.length) {
                pendingMutationsRef.current = {
                  upserts: new Map(
                    additions.map(serializeFavoritePrompt).filter(Boolean).map((favorite) => [favorite.i, favorite]),
                  ),
                  deletes: new Set(),
                };
                scheduleCloudMutationFlush();
              }
              const pending = pendingMutationsRef.current;
              if ((pending.upserts.size > 0 || pending.deletes.size > 0)) {
                scheduleCloudMutationFlush();
              }
            })
            .catch((error) => {
              if (isCancelled || epoch !== accountEpoch.current) return;
              cloudSyncReadyRef.current = false;
              console.error('Failed to load cloud favorites:', error);
              setCloudSyncStatus('error');
              showToast('Firebase Favorites 載入失敗，暫時使用本機資料');
            });
        });
      })
      .catch((error) => {
        if (isCancelled) return;
        cloudSyncReadyRef.current = false;
        console.error('Failed to initialize Firebase Favorites:', error);
        setCloudAuth({ status: 'disabled', user: null, error: 'Firebase Favorites 無法初始化' });
        setCloudSyncStatus('disabled');
      });

    return () => {
      isCancelled = true;
      accountEpoch.current += 1;
      unsubscribe();
    };
  }, [scheduleCloudMutationFlush, showToast, library, saveLocal]);

  useEffect(() => {
    if (!localError) return;
    function protect(event) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, [localError]);

  const signInFavorites = useCallback(async () => {
    try {
      const { signInToFavorites } = await loadCloudRepository();
      await signInToFavorites();
      return true;
    } catch (error) {
      console.error('Firebase sign-in failed:', error);
      showToast('Firebase 登入失敗，請稍後再試');
      return false;
    }
  }, [showToast]);

  const signOutFavorites = useCallback(async () => {
    try {
      const { signOutFromFavorites } = await loadCloudRepository();
      await signOutFromFavorites();
      showToast('Firebase 已登出，Favorites 改用本機保存');
      return true;
    } catch (error) {
      console.error('Firebase sign-out failed:', error);
      showToast('Firebase 登出失敗，請稍後再試');
      return false;
    }
  }, [showToast]);

  const cloudLabel = useMemo(() => {
    if (cloudAuth?.status === 'signed-in') {
      if (cloudSyncStatus === 'loading') return 'Firebase 載入中';
      if (cloudSyncStatus === 'saving') return 'Firebase 同步中';
      if (cloudSyncStatus === 'error') return 'Firebase 同步失敗';
      return `Firebase 已同步：${cloudAuth.user.email}`;
    }
    if (cloudAuth?.status === 'unauthorized') return cloudAuth.error || 'Firebase 權限不足';
    if (cloudAuth?.status === 'disabled') return 'Firebase 尚未設定';
    return 'Favorites 僅存本機';
  }, [cloudAuth, cloudSyncStatus]);

  return {
    favoritePrompts,
    libraryState: {
      warning: storageWarnings[localError], canClear,
      canDelete: !localError && cloudAuth.status !== 'loading' && cloudSyncStatus !== 'loading',
      scope: cloudAuth.status === 'signed-in' ? '這張卡將從本機與目前帳號的雲端收藏移除。' : '僅移除此瀏覽器的收藏。',
      message: cloudAuth.status === 'signed-in' ? '同步模式暫停整庫清空，請逐張管理。' : '',
      retry: () => saveLocal(favoritePromptsRef.current),
    },
    cloudAuth,
    cloudSyncStatus,
    cloudLabel,
    addFavoritePrompt,
    addFavoritePrompts,
    deleteFavoritePrompt,
    clearFavoritePrompts,
    signInFavorites,
    signOutFavorites,
  };
}
