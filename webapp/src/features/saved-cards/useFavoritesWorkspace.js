import { withGrokImagineForSave } from '../../lib/grokImagineResult.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  deserializeFavoritePromptCollection,
  mergeFavoritePrompts,
  serializeFavoritePrompt,
} from './cardCodec.js';
import { openLocalLibrary, storageWarnings } from './safeLocalLibrary.js';
import { cloudTargets, confirmedTargets } from './confirmedClear.js';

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

export function useFavoritesWorkspace({ showToast, storageBlocked = false }) {
  const [library] = useState(() => storageBlocked
    ? { cards: [], error: 'moved', save: () => 'moved', isCurrent: () => false }
    : openLocalLibrary());
  const [localError, setLocalError] = useState(library.error);
  const [favoritePrompts, setFavoritePrompts] = useState(library.cards);
  const [review, setReview] = useState([]);
  const [reviewBusy, setReviewBusy] = useState(false);
  const reviewing = useRef(false);
  const [clearNotice, setClearNotice] = useState('');
  const [clearing, setClearing] = useState(false);
  const activeClear = useRef(false);
  const versions = useRef(null);
  const [serverReady, setServerReady] = useState(false);
  const uploading = useRef(0);
  const accountEpoch = useRef(0);
  const [cloudAuth, setCloudAuth] = useState({ status: 'loading', user: null, error: null });
  const [cloudSyncStatus, setCloudSyncStatus] = useState('local-only');
  const favoritePromptsRef = useRef(favoritePrompts);
  const cloudAuthRef = useRef(cloudAuth);
  const cloudSyncReadyRef = useRef(false);
  const cloudMutationTimerRef = useRef(null);
  const pendingMutationsRef = useRef(createPendingMutations());

  const saveLocal = useCallback((next, destructive = false, incoming) => {
    const failure = library.save(next, incoming);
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
    if (!pendingMutationsRef.current.upserts.size && !pendingMutationsRef.current.deletes.size) return;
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
      if (upserts.length === 0 && deletes.length === 0) {
        setCloudSyncStatus('synced');
        return;
      }

      setCloudSyncStatus('saving');
      uploading.current++;
      try {
        const repository = await loadCloudRepository();
        if (epoch !== accountEpoch.current) return;
        if (!library.isCurrent()) throw new Error('Storage changed');
        if (deletes.length > 0) {
          await Promise.all(deletes.map((id) => repository.deleteCloudFavorite(currentAuth.user.uid, id)));
        }
        if (epoch !== accountEpoch.current) return;
        if (!library.isCurrent()) throw new Error('Storage changed during upload');
        const written = upserts.length >= CLOUD_BATCH_SYNC_THRESHOLD
          ? await repository.saveCloudFavorites(currentAuth.user.uid, upserts)
          : await Promise.all(upserts.map(favorite => repository.saveCloudFavorite(currentAuth.user.uid, favorite)));
        if (epoch !== accountEpoch.current) return;
        for (const id of deletes) versions.current?.delete(id);
        for (const row of written) versions.current?.set(row.i, row);
        if (uploading.current === 1 && !cloudMutationTimerRef.current && !pendingMutationsRef.current.upserts.size
            && !pendingMutationsRef.current.deletes.size) setCloudSyncStatus('synced');
      } catch (error) {
        if (epoch !== accountEpoch.current) return;
        console.error('Failed to sync cloud favorite mutations:', error);
        setCloudSyncStatus('error');
        pendingMutationsRef.current = {
          upserts: new Map([...pending.upserts, ...pendingMutationsRef.current.upserts]),
          deletes: new Set([...pending.deletes, ...pendingMutationsRef.current.deletes]),
        };
        showToast('Firebase Favorites 同步失敗，已保留本機資料');
      } finally {
        if (epoch === accountEpoch.current) uploading.current--;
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
    if (activeClear.current) {
      showToast('收藏清除中，請稍後再加入。');
      return false;
    }
    const next = mergeFavoritePrompts(favoritePromptsRef.current, prompts);
    const saved = saveLocal(next);
    if (saved) {
      // Re-importing a previously missing ID does not grant silent cloud recreation.
      const unseen = new Set(review.map(item => item.id));
      setReview(list => list.map(item => prompts.find(card => card.id === item.id) || item));
      queueUpserts(prompts.filter(card => !unseen.has(card.id)));
    }
    return saved;
  }, [saveLocal, queueUpserts, review, showToast]);

  const addFavoritePrompt = useCallback(prompt =>
    addFavoritePrompts([withGrokImagineForSave(prompt)]), [addFavoritePrompts]);

  const deleteFavoritePrompt = useCallback((favoriteId) => {
    if (cloudAuthRef.current !== cloudAuth || reviewing.current || activeClear.current || !favoriteId || localError || cloudSyncStatus === 'loading') return false;
    const next = favoritePromptsRef.current.filter(item => item.id !== favoriteId);
    if (!saveLocal(next, true)) return false;
    const pending = pendingMutationsRef.current;
    pending.upserts.delete(favoriteId);
    // A card absent at initial load never authorizes a later cloud deletion.
    if (!review.some(item => item.id === favoriteId)) pending.deletes.add(favoriteId);
    setReview(list => list.filter(item => item.id !== favoriteId));
    scheduleCloudMutationFlush();
    return true;
  }, [scheduleCloudMutationFlush, saveLocal, localError, cloudSyncStatus, cloudAuth, review]);

  const signedIn = cloudAuth.status === 'signed-in';
  const canClear = !localError && !clearing && !reviewBusy && (signedIn
    ? serverReady && cloudSyncStatus === 'synced'
    : ['signed-out', 'disabled', 'unauthorized'].includes(cloudAuth.status));

  // Never put a whole-library delete in the legacy retry queue. On failure
  // retain local copies unless we have a receipt for those exact IDs.
  async function clearFavoritePrompts(snapshot, ids) {
    const epoch = accountEpoch.current;
    const sameSession = () => epoch === accountEpoch.current && cloudAuthRef.current === cloudAuth;
    const current = () => sameSession() && snapshot === favoritePromptsRef.current && library.isCurrent();
    if (!canClear || !sameSession() || activeClear.current || reviewing.current || snapshot !== favoritePromptsRef.current) return false;
    const targets = confirmedTargets(snapshot, ids);
    if (!targets) return false;
    if (!library.isCurrent()) {
      setLocalError('changed');
      return false;
    }
    const remove = completed => {
      const done = new Set(completed);
      if (!saveLocal(snapshot.filter(card => !done.has(card.id)), true)) return false;
      setReview(list => list.filter(card => !done.has(card.id)));
      for (const id of done) versions.current?.delete(id);
      return true;
    };
    if (!signedIn) return remove(ids);
    const pending = pendingMutationsRef.current;
    if (!cloudSyncReadyRef.current || uploading.current || pending.upserts.size || pending.deletes.size) return false;
    activeClear.current = true;
    setClearing(true);
    setClearNotice('');
    try {
      const plan = cloudTargets(targets, versions.current, review, library.payloadFor);
      if (!plan) {
        setClearNotice('本機與雲端收藏版本不一致，未清除。請先下載備份並核對差異。');
        return false;
      }
      const [{ firebaseDb }, { createFavoriteGateway }] = await Promise.all([
        import('../../lib/firebase.js'), import('../../lib/favoriteTransactions.js'),
      ]);
      const { removedIds, reason } = await createFavoriteGateway(firebaseDb)
        .clearConfirmed(cloudAuth.user.uid, plan, current);
      if (!sameSession()) return false;
      if (!current() || (removedIds.length && !remove(removedIds))) {
        if (!library.isCurrent()) setLocalError('changed');
        setClearNotice('雲端可能已移除部分收藏，本機未完成清除。請先下載備份，再重新開啟核對。');
        return false;
      }
      if (reason || removedIds.length !== targets.length) {
        const why = reason === 'conflict' ? '雲端版本已變更' : '無法確認雲端結果';
        setClearNotice(why + '。已核對並清除 ' + removedIds.length + ' 張，其餘本機收藏保留。請先備份，再重新開啟核對。');
        return false;
      }
      return true;
    } catch {
      if (sameSession()) setClearNotice('無法確認雲端結果，本機收藏保留。請先備份，再重新開啟核對。');
      return false;
    } finally {
      activeClear.current = false;
      setClearing(false);
    }
  }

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
          versions.current = null;
          uploading.current = 0;
          setServerReady(false);
          setClearNotice('');
          pendingMutationsRef.current = createPendingMutations();
          setReview([]);
          setCloudAuth(nextAuthState);
          if (nextAuthState.status !== 'signed-in' || !nextAuthState.user) {
            setCloudSyncStatus(nextAuthState.status === 'disabled' ? 'disabled' : 'local-only');
            return;
          }

          setCloudSyncStatus('loading');
          let loadedVersions = null;
          loadCloudFavorites(nextAuthState.user.uid, records => { loadedVersions = records; })
            .then((cloudFavorites) => {
              if (isCancelled || epoch !== accountEpoch.current) return;
              const hydrated = deserializeFavoritePromptCollection(cloudFavorites);
              const merged = mergeFavoritePrompts(hydrated, favoritePromptsRef.current);
              const incoming = new Map();
              for (const card of hydrated) {
                const raw = loadedVersions?.get(card.id);
                if (raw) {
                  const local = { ...raw };
                  delete local.cloudUpdatedAt;
                  incoming.set(card, local);
                }
              }
              if (library.error || !saveLocal(merged, false, incoming)) {
                setCloudSyncStatus('error');
                return;
              }
              cloudSyncReadyRef.current = true;
              versions.current = loadedVersions;
              setServerReady(Boolean(loadedVersions));
              setCloudSyncStatus('synced');

              const existing = new Set(hydrated.map(card => card.id));
              // A legacy snapshot cannot distinguish a guest card from one
              // deleted by another device. Require review before recreation.
              const pending = pendingMutationsRef.current;
              setReview(merged.filter(card => !existing.has(card.id) && !pending.upserts.has(card.id)));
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
        const unavailable = { status: 'disabled', user: null, error: 'Firebase Favorites 無法初始化' };
        cloudAuthRef.current = unavailable;
        setCloudAuth(unavailable);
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

  async function restoreMissing(card, actor) {
    const uid = cloudAuth.user?.uid;
    const current = () => library.isCurrent?.() && cloudAuthRef.current === cloudAuth &&
      cloudSyncReadyRef.current && favoritePromptsRef.current.includes(card);
    if (!uid || actor !== cloudAuth || reviewing.current || activeClear.current || !review.includes(card) || !current()) return;
    reviewing.current = true;
    setReviewBusy(true);
    try {
      const [{ firebaseDb }, { createFavoriteGateway }] = await Promise.all([
        import('../../lib/firebase.js'), import('../../lib/favoriteTransactions.js'),
      ]);
      const response = await createFavoriteGateway(firebaseDb).sendRemote(uid, {
        cardId: card.id, type: 'upsert', targetUid: uid, expectedRemoteHash: null,
        payload: library.payloadFor(card), cloudUpdatedAt: new Date().toISOString(),
      }, current);
      if (!current()) return;
      if (response.status === 'ack') {
        if (response.remote) versions.current?.set(card.id, response.remote);
        setReview(list => list.filter(item => item !== card));
        showToast('雲端已確認這張收藏');
      } else {
        showToast('雲端已有不同版本，未覆寫。請先備份並重新核對。');
      }
    } catch {
      showToast('無法確認雲端版本，請先核對再重試。');
    } finally {
      reviewing.current = false;
      setReviewBusy(false);
    }
  }

  const cloudLabel = useMemo(() => {
    if (cloudAuth?.status === 'signed-in') {
      if (cloudSyncStatus === 'loading') return 'Firebase 載入中';
      if (cloudSyncStatus === 'saving') return 'Firebase 同步中';
      if (cloudSyncStatus === 'error') return 'Firebase 同步失敗';
      return `收藏雲端已連線 · ${cloudAuth.user.email}`;
    }
    if (cloudAuth?.status === 'unauthorized') return cloudAuth.error || 'Firebase 權限不足';
    if (cloudAuth?.status === 'disabled') return 'Firebase 尚未設定';
    return 'Favorites 僅存本機';
  }, [cloudAuth, cloudSyncStatus]);

  return {
    favoritePrompts,
    libraryState: {
      warning: storageBlocked ? '無法確認收藏儲存位置，已停止寫入。請先下載本頁變更，再重新開啟。' : storageWarnings[localError],
      actor: cloudAuth, canClear, review: review.filter(card => favoritePrompts.includes(card)), reviewBusy: reviewBusy || clearing, restoreMissing,
      canDelete: !clearing && !localError && !reviewBusy && cloudAuth.status !== 'loading' && cloudSyncStatus !== 'loading',
      scope: signedIn ? `將從此瀏覽器與 ${cloudAuth.user?.email || '目前帳號'} 的雲端收藏移除。` : '僅移除此瀏覽器的收藏。',
      clearNotice, clearing,
      message: signedIn && !canClear && !clearing && !localError
        ? (cloudSyncStatus === 'error' || (cloudSyncStatus === 'synced' && !serverReady))
          ? '尚未確認雲端版本，已暫停批次清除。請連線後重新開啟。' : '請等待收藏同步或核對完成後再清除。'
        : '',
      retry: () => {
        if (!saveLocal(favoritePromptsRef.current)) return false;
        if (cloudSyncReadyRef.current) scheduleCloudMutationFlush();
        showToast('已在本機保存收藏，請另核對雲端狀態。');
        return true;
      },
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
