import { withGrokImagineForSave } from '../../lib/grokImagineResult.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { deserializeFavoritePromptCollection, mergeFavoritePrompts } from './cardCodec.js';
import { localWarning, openLocalLibrary } from './safeLocalLibrary.js';
import { cloudTargets, confirmedTargets } from './confirmedClear.js';
import { drainChanges, planHydration } from './legacySync.js';

const CLOUD_SYNC_DELAY_MS = 900;

async function gateway() {
  const [{ firebaseDb }, { createFavoriteGateway }] = await Promise.all([
    import('../../lib/firebase.js'), import('../../lib/favoriteTransactions.js'),
  ]);
  return createFavoriteGateway(firebaseDb);
}

const loadCloudRepository = () => import('../../lib/favoritesRepository.js');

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
  const pendingMutationsRef = useRef(new Map());
  const [storageInfo, setStorageInfo] = useState(library.diagnostics);
  const [serverInfo, setServerInfo] = useState(null);
  const [cached, setCached] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const loading = useRef(false);
  const unsaved = useRef(library.error);
  const needsReview = useRef(false);

  const saveLocal = useCallback((next, destructive = false, incoming) => {
    const failure = library.save(next, incoming);
    unsaved.current = failure;
    setLocalError(failure);
    setStorageInfo(library.diagnostics && { ...library.diagnostics });
    if (!failure || !destructive) {
      favoritePromptsRef.current = next;
      setFavoritePrompts(next);
    }
    if (failure) showToast(localWarning(failure, library.diagnostics));
    return !failure;
  }, [library, showToast]);

  const flush = useCallback(async epoch => {
    const pending = pendingMutationsRef.current;
    const actor = cloudAuthRef.current;
    const current = () => epoch === accountEpoch.current && cloudSyncReadyRef.current &&
      !unsaved.current && library.isCurrent();
    if (epoch !== accountEpoch.current || uploading.current || !pending.size || !cloudSyncReadyRef.current) return;
    uploading.current = 1;
    setCloudSyncStatus('saving');
    try {
      const { sendRemote } = await gateway();
      const onConflict = () => { needsReview.current = true; };
      while (pending.size) {
        await drainChanges({ uid: actor.user.uid, versions: versions.current, pending, sendRemote, current, onConflict });
      }
      if (!current()) throw new Error('Stale pending changes');
      if (needsReview.current) {
        cloudSyncReadyRef.current = false;
        setServerReady(false);
        setCloudSyncStatus('conflict');
      } else setCloudSyncStatus('synced');
    } catch {
      if (epoch !== accountEpoch.current) return;
      if (!library.isCurrent()) setLocalError('changed');
      setCloudSyncStatus('error');
      showToast('雲端未確認全部變更，請保留本頁並核對後重試。');
    } finally {
      if (epoch === accountEpoch.current) {
        uploading.current = 0;
        setPendingCount(pending.size);
      }
    }
  }, [library, showToast]);

  const enqueue = useCallback((id, payload) => {
    if (!cloudSyncReadyRef.current || !versions.current) return;
    const pending = pendingMutationsRef.current;
    // Replacing an in-flight create must not forget its uncertain delivery.
    pending.set(id, { payload, dispatched: pending.get(id)?.dispatched });
    setPendingCount(pending.size);
    const epoch = accountEpoch.current;
    clearTimeout(cloudMutationTimerRef.current);
    setCloudSyncStatus('saving');
    cloudMutationTimerRef.current = window.setTimeout(() => void flush(epoch), CLOUD_SYNC_DELAY_MS);
  }, [flush]);

  const addFavoritePrompts = useCallback((prompts) => {
    if (cloudAuthRef.current !== cloudAuth) {
      showToast('收藏帳號已變更，請核對後重新加入。');
      return false;
    }
    if (activeClear.current || reviewing.current) {
      showToast('收藏處理中，請稍後再加入。');
      return false;
    }
    const existing = new Set(favoritePromptsRef.current.map(card => card.id));
    const next = mergeFavoritePrompts(favoritePromptsRef.current, prompts);
    const recovering = Boolean(unsaved.current);
    const saved = saveLocal(next);
    if (saved && versions.current) {
      // A long-running import can finish across the initial server read.
      // A previously missing local ID always needs explicit confirmation.
      const pending = pendingMutationsRef.current;
      const known = versions.current;
      if (serverReady && !recovering && !needsReview.current) {
        for (const card of prompts) {
          if (!existing.has(card.id) || known.has(card.id) || pending.has(card.id)) {
            enqueue(card.id, library.payloadFor(card));
          }
        }
      }
      setReview(next.filter(card => !known.has(card.id) && !pending.has(card.id)));
      if (recovering && !pending.size) {
        cloudSyncReadyRef.current = false;
        setServerReady(false);
        setCloudSyncStatus('recheck');
      }
    }
    return saved;
  }, [cloudAuth, saveLocal, enqueue, serverReady, showToast, library]);

  const addFavoritePrompt = useCallback(prompt =>
    addFavoritePrompts([withGrokImagineForSave(prompt)]), [addFavoritePrompts]);

  const signedIn = cloudAuth.status === 'signed-in';
  const ready = !clearing && !localError && !reviewBusy && cloudAuth.status !== 'loading' &&
    (!signedIn || (serverReady && cloudSyncStatus === 'synced' && !pendingCount));

  const deleteFavoritePrompt = useCallback((favoriteId) => {
    if (!ready || cloudAuthRef.current !== cloudAuth || reviewing.current || activeClear.current || loading.current ||
        (signedIn && !cloudSyncReadyRef.current) ||
        !favoriteId || pendingMutationsRef.current.size || uploading.current) return false;
    const next = favoritePromptsRef.current.filter(item => item.id !== favoriteId);
    if (next.length === favoritePromptsRef.current.length || !saveLocal(next, true)) return false;
    if (versions.current?.has(favoriteId)) enqueue(favoriteId, null);
    setReview(list => list.filter(item => item.id !== favoriteId));
    return true;
  }, [ready, enqueue, saveLocal, cloudAuth, signedIn]);

  const canClear = ready && (signedIn || ['signed-out', 'disabled', 'unauthorized'].includes(cloudAuth.status));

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
    if (!cloudSyncReadyRef.current || uploading.current || pending.size) return false;
    activeClear.current = true;
    setClearing(true);
    setClearNotice('');
    try {
      const plan = cloudTargets(targets, versions.current, review, library.payloadFor);
      if (!plan) {
        setClearNotice('本機與雲端收藏版本不一致，未清除。請先下載備份並核對差異。');
        return false;
      }
      const { removedIds, reason } = await (await gateway())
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

  const readCloud = useCallback(async (actor, epoch) => {
    if (loading.current || epoch !== accountEpoch.current || !actor.user) return false;
    loading.current = true;
    setCloudSyncStatus('loading');
    setServerReady(false);
    cloudSyncReadyRef.current = false;
    try {
      const { loadCloudFavorites } = await loadCloudRepository();
      if (epoch !== accountEpoch.current) return false;
      let confirmed;
      const rows = await loadCloudFavorites(actor.user.uid, records => { confirmed = records; });
      if (epoch !== accountEpoch.current) return false;
      // An offline cache is display-only. It must not become a local source
      // on the next edit or authorize a missing-card restore or deletion.
      if (!confirmed || confirmed.size !== rows.length) {
        setCached(deserializeFavoritePromptCollection(rows));
        setCloudSyncStatus('unverified');
        return false;
      }
      setCached([]);
      if (library.error) {
        setCloudSyncStatus('blocked');
        return false;
      }
      const plan = planHydration(favoritePromptsRef.current, confirmed, library.payloadFor);
      versions.current = confirmed;
      setReview(plan.missing);
      setServerInfo({ count: confirmed.size, conflicts: plan.conflicts, fromCloud: plan.incoming.size });
      needsReview.current = Boolean(plan.conflicts);
      const saved = saveLocal(plan.cards, false, plan.incoming);
      const allowed = saved && !plan.conflicts;
      cloudSyncReadyRef.current = allowed;
      setServerReady(allowed);
      setCloudSyncStatus(!saved ? 'blocked' : plan.conflicts ? 'conflict' : 'synced');
      return allowed;
    } catch {
      if (epoch !== accountEpoch.current) return false;
      setCloudSyncStatus('error');
      showToast('無法確認 Firebase 收藏，已保留本機資料。');
      return false;
    } finally {
      if (epoch === accountEpoch.current) loading.current = false;
    }
  }, [library, saveLocal, showToast]);

  useEffect(() => {
    let isCancelled = false;
    let unsubscribe;
    loadCloudRepository()
      .then(({ subscribeToFavoriteAuth }) => {
        if (isCancelled) return;
        unsubscribe = subscribeToFavoriteAuth(actor => {
          if (isCancelled) return;
          const epoch = ++accountEpoch.current;
          clearTimeout(cloudMutationTimerRef.current);
          cloudAuthRef.current = actor;
          cloudSyncReadyRef.current = false;
          needsReview.current = false;
          loading.current = false;
          versions.current = null;
          uploading.current = 0;
          setServerReady(false);
          setServerInfo(null);
          setCached([]);
          setClearNotice('');
          if (pendingMutationsRef.current.size) showToast('帳號已變更，前次未確認的同步已停止。請切回原帳號核對。');
          pendingMutationsRef.current = new Map();
          setPendingCount(0);
          setReview([]);
          setCloudAuth(actor);
          if (actor.status === 'signed-in' && actor.user) void readCloud(actor, epoch);
          else setCloudSyncStatus(actor.status === 'disabled' ? 'disabled' : 'local-only');
        });
      })
      .catch(() => {
        if (isCancelled) return;
        cloudSyncReadyRef.current = false;
        const unavailable = { status: 'disabled', user: null, error: 'Firebase Favorites 無法初始化' };
        cloudAuthRef.current = unavailable;
        setCloudAuth(unavailable);
        setCloudSyncStatus('disabled');
      });
    return () => {
      isCancelled = true;
      accountEpoch.current += 1;
      clearTimeout(cloudMutationTimerRef.current);
      unsubscribe?.();
    };
  }, [readCloud, showToast]);

  useEffect(() => {
    if (!localError && !pendingCount) return;
    function protect(event) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, [localError, pendingCount]);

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
      const response = await (await gateway()).sendRemote(uid, {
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

  async function retry() {
    if (cloudAuthRef.current !== cloudAuth || activeClear.current || reviewing.current || loading.current || uploading.current) return false;
    if (localError && !saveLocal(favoritePromptsRef.current)) return false;
    if (!signedIn) {
      showToast('已在本機保存收藏。');
      return true;
    }
    if (pendingMutationsRef.current.size) {
      clearTimeout(cloudMutationTimerRef.current);
      await flush(accountEpoch.current);
      return !needsReview.current && !pendingMutationsRef.current.size && cloudAuthRef.current === cloudAuth;
    }
    return readCloud(cloudAuth, accountEpoch.current);
  }

  const cloudLabel = useMemo(() => {
    if (cloudAuth.status === 'signed-in') {
      if (cloudSyncStatus === 'loading') return 'Firebase 載入中';
      if (cloudSyncStatus === 'saving') return 'Firebase 同步中';
      if (cloudSyncStatus === 'error') return pendingCount
        ? 'Firebase 尚未確認 ' + pendingCount + ' 項變更' : 'Firebase 讀取失敗';
      if (cloudSyncStatus === 'unverified') return 'Firebase 尚未確認伺服器版本，快取僅供檢視';
      if (cloudSyncStatus === 'recheck') return '本機已恢復保存，請重試同步以核對變更';
      if (serverInfo?.conflicts) return '本機與雲端有 ' + serverInfo.conflicts + ' 張版本不同，已暫停同步';
      if (cloudSyncStatus === 'conflict') return '雲端版本已變更，請重試同步以核對差異';
      if (localError || cloudSyncStatus === 'blocked') return serverInfo
        ? 'Firebase 上次已讀取 ' + serverInfo.count + ' 張，暫停同步' : '本機收藏無法核對，暫停同步';
      return `收藏雲端已連線 · ${cloudAuth.user.email}`;
    }
    if (cloudAuth.status === 'unauthorized') return cloudAuth.error || 'Firebase 權限不足';
    if (cloudAuth.status === 'disabled') return 'Firebase 尚未設定';
    return 'Favorites 僅存本機';
  }, [cloudAuth, cloudSyncStatus, pendingCount, localError, serverInfo]);

  const visibleCards = useMemo(() => cached.length ? mergeFavoritePrompts(cached, favoritePrompts)
    : favoritePrompts, [cached, favoritePrompts]);

  return {
    favoritePrompts: visibleCards,
    libraryState: {
      warning: storageBlocked ? '無法確認收藏儲存位置，已停止寫入。請先下載本頁變更，再重新開啟。'
        : localWarning(localError, storageInfo),
      storageInfo, pending: pendingCount, retry,
      cloudOnly: localError && cloudSyncStatus === 'blocked' ? serverInfo?.fromCloud : 0,
      canRetryCloud: signedIn && !localError && ['error', 'unverified', 'conflict', 'recheck'].includes(cloudSyncStatus),
      actor: cloudAuth, canClear, review: review.filter(card => favoritePrompts.includes(card)),
      reviewBusy: reviewBusy || clearing || !serverReady, restoreMissing,
      canDelete: ready,
      scope: signedIn ? `將從此瀏覽器與 ${cloudAuth.user?.email || '目前帳號'} 的雲端收藏移除。` : '僅移除此瀏覽器的收藏。',
      clearNotice, clearing,
      message: signedIn && !canClear && !clearing && !localError
        ? (!serverReady || cloudSyncStatus === 'error')
          ? '尚未確認雲端版本，已暫停批次清除。請先核對並重試。' : '請等待收藏同步或核對完成後再清除。'
        : '',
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
