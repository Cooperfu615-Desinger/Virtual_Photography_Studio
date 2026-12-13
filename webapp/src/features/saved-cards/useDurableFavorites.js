import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { withGrokImagineForSave } from '../../lib/grokImagineResult.js';
import { deserializeFavoritePrompt, mergeFavoritePrompts, serializeFavoritePrompt } from './cardCodec.js';
import { createDurableLibrary } from './durableLibrary.js';
import { confirmedTargets } from './confirmedClear.js';

const INITIAL_AUTH = { status: 'loading', user: null, error: null };
const INITIAL = {
  status: 'loading', uid: null, revision: 0, generation: null, payloads: [], removableIds: [],
  cloudStatus: 'local-only', pending: 0, unbound: 0, otherPending: 0, conflicts: [], issues: [],
};
const STORAGE_WARNINGS = {
  unavailable: '無法開啟收藏資料庫。請保留本頁、下載備份，關閉舊分頁後再重試。',
  unresolved: '部分舊收藏無法確認。已保留原始資料，請下載備份核對，暫停新增與同步。',
  'legacy-diverged': '其他分頁變更了舊版收藏。請先備份並核對兩份資料，暫停新增與同步。',
};

async function connectFirebase() {
  const [auth, { firebaseDb }, { createFavoriteGateway }] = await Promise.all([
    import('../../lib/favoritesRepository.js'), import('../../lib/firebase.js'), import('../../lib/favoriteTransactions.js'),
  ]);
  return { ...auth, ...createFavoriteGateway(firebaseDb) };
}

function describeCloud(auth, status) {
  if (auth.status === 'unauthorized') return auth.error || '此帳號未開放收藏同步';
  if (auth.status === 'disabled') return 'Firebase 尚未設定';
  if (auth.status === 'loading') return '正在確認收藏同步權限';
  if (auth.status !== 'signed-in') return 'Favorites 僅存本機';
  if (status === 'synced') return '收藏同步完成 · ' + auth.user.email;
  return ({
    pending: '本機收藏待同步', saving: '正在同步收藏', conflict: '收藏版本有差異，請核對',
    error: '收藏同步未完成，請重試',
  })[status] || '正在讀取雲端收藏';
}

function project(payloads) {
  const cards = [];
  for (const payload of payloads) {
    try {
      const card = deserializeFavoritePrompt(payload);
      if (card) cards.push(card);
    } catch { /* Keep the raw backup available even if the display codec cannot project a card. */ }
  }
  return { cards, incomplete: cards.length !== payloads.length };
}

// Mounted only by the opted-in host. Firebase auth is shared with the DLL
// workspaces; only the favorites authorization result may bind an outbox.
export function useDurableFavorites({ showToast, connectCloud = connectFirebase }) {
  const runtime = useRef(null);
  const drafts = useRef([]);
  const [failed, setFailed] = useState([]);
  const [saving, setSaving] = useState(0);
  const [restart, setRestart] = useState(0);
  const [snapshot, setSnapshot] = useState(INITIAL);
  const [cloudAuth, setCloudAuth] = useState(INITIAL_AUTH);

  useEffect(() => {
    let unsubscribe;
    const active = { auth: INITIAL_AUTH, snapshot: INITIAL, writes: 0 };
    const current = () => runtime.current === active;
    const library = createDurableLibrary({
      onChange(next) {
        if (!current()) return;
        active.snapshot = next;
        setSnapshot(next);
      },
      loadRemote: uid => active.cloud.loadRemote(uid),
      sendRemote: (...args) => active.cloud.sendRemote(...args),
    });
    active.library = library;
    runtime.current = active;
    void library.start();
    const changed = auth => {
      if (!current()) return;
      active.auth = auth;
      setCloudAuth(auth);
      void library.setAccount(auth.status === 'signed-in' ? auth.user.uid : null, { signedOut: auth.status === 'signed-out' });
    };
    connectCloud().then(cloud => {
      if (!current()) return;
      active.cloud = cloud;
      unsubscribe = cloud.subscribeToFavoriteAuth(changed);
    }).catch(() => changed({ status: 'disabled', user: null, error: '無法連線至 Firebase' }));
    return () => {
      runtime.current = null;
      unsubscribe?.();
      library.close();
    };
  }, [connectCloud, restart]);

  useEffect(() => {
    if (!failed.length && !saving) return;
    function protect(event) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, [failed, saving]);

  const projection = useMemo(() => project(snapshot.payloads), [snapshot.payloads]);
  // Array identity doubles as the confirmation token the existing dialog
  // captures. An account change invalidates it even at the same card count.
  const view = useMemo(() => {
    const cards = failed.reduce((list, batch) => mergeFavoritePrompts(list, batch.prompts), projection.cards);
    return { cards: [...cards], auth: cloudAuth, generation: snapshot.generation, revision: snapshot.revision, uid: snapshot.uid };
  }, [projection, failed, cloudAuth, snapshot.generation, snapshot.revision, snapshot.uid]);

  const persist = useCallback(async batch => {
    const active = runtime.current;
    if (!active || batch.busy) return false;
    batch.busy = true;
    setSaving(++active.writes);
    try {
      if (active.snapshot.status === 'loading') await active.library.start();
      if (runtime.current !== active || active.snapshot.status !== 'ready' || projection.incomplete) throw new Error('read-only');
      if (batch.uid !== active.snapshot.uid || (batch.generation && active.snapshot.generation !== batch.generation)) {
        throw new Error('stale-session');
      }
      const serialized = batch.prompts.map(serializeFavoritePrompt);
      if (serialized.some(row => !row?.i)) throw new Error('invalid-card');
      await active.library.add(serialized, batch.revision);
      drafts.current = drafts.current.filter(item => item !== batch);
      setFailed(list => list.filter(item => item !== batch));
      return true;
    } catch (error) {
      if (runtime.current === active) {
        setFailed(list => list.includes(batch) ? list : [...list, batch]);
        showToast(error.message === 'stale-session'
          ? '帳號已切換，請切回原帳號重試或下載備份。'
          : '尚未保存，已保留本頁草稿。離開前請先下載備份。');
      }
      return false;
    } finally {
      batch.busy = false;
      if (runtime.current === active) setSaving(--active.writes);
    }
  }, [projection.incomplete, showToast]);

  const addFavoritePrompts = useCallback(prompts => {
    if (!Array.isArray(prompts) || !prompts.length) return Promise.resolve(false);
    const { uid, generation, revision } = view;
    const batch = { uid, generation, revision, prompts: [...prompts] };
    drafts.current = [...drafts.current, batch];
    return persist(batch);
  }, [persist, view]);

  const addFavoritePrompt = useCallback(prompt =>
    addFavoritePrompts([withGrokImagineForSave(prompt)]), [addFavoritePrompts]);

  const cloudSyncStatus = snapshot.cloudStatus;
  const blocked = snapshot.status !== 'ready' || projection.incomplete || Boolean(saving || failed.length)
    || cloudAuth.status === 'loading' || (cloudAuth.status === 'signed-in' && !snapshot.cloudLoaded);
  const removableIds = snapshot.removableIds.filter(id => !snapshot.conflicts.some(item => item.cardId === id));
  const canDelete = !blocked && removableIds.length > 0;
  const canClear = canDelete && !snapshot.conflicts.length;

  async function remove(ids, confirmation) {
    const active = runtime.current;
    if (!active || !canDelete || active.writes || drafts.current.length || confirmation !== view.cards
        || active.auth !== view.auth || active.snapshot.uid !== view.uid
        || active.snapshot.revision !== view.revision || active.snapshot.generation !== view.generation
        || !Array.isArray(ids) || !ids.length) return false;
    // Reject the whole request on duplicate, unknown or other-owner targets.
    const allowed = new Set(removableIds);
    for (const id of ids) if (!allowed.delete(id)) return false;
    setSaving(++active.writes);
    try {
      await active.library.remove(ids, view.revision, view.uid);
      return true;
    } catch {
      showToast('收藏未刪除。請重新核對目前帳號與卡片後再試。');
      return false;
    } finally {
      if (runtime.current === active) setSaving(--active.writes);
    }
  }

  async function clearFavoritePrompts(confirmation, ...scope) {
    // Only the original one-argument call means all manageable cards. An
    // explicit empty or invalid filter must never widen to the full library.
    if (!canClear || scope.length > 1) return false;
    const ids = scope.length ? scope[0] : removableIds;
    if (confirmation !== view.cards || !confirmedTargets(confirmation, ids)) return false;
    return remove(ids, confirmation);
  }

  async function retry() {
    const active = runtime.current;
    if (!active || active.writes) return false;
    if (active.snapshot.status === 'unavailable') {
      setSnapshot(INITIAL);
      setCloudAuth(INITIAL_AUTH);
      setRestart(n => n + 1);
      return false;
    }
    if (active.snapshot.status !== 'ready') {
      showToast('舊版資料需要先核對，請保留原始備份。');
      return false;
    }
    for (const batch of [...drafts.current]) if (!await persist(batch)) return false;
    const next = await active.library.sync({ retry: true });
    return next.cloudStatus === 'synced' || next.cloudStatus === 'local-only';
  }

  async function backup() {
    try {
      const active = runtime.current;
      const blob = await active.library.backup(drafts.current.map(({ uid, prompts, generation, revision }) =>
        ({ uid, generation, revision, prompts })));
      const { default: fileSaver } = await import('file-saver');
      fileSaver.saveAs(blob, 'VPS-Saved-Cards-backup-only-' + Date.now() + '.json');
      return true;
    } catch {
      showToast('備份未完成，請保留本頁再重試。');
      return false;
    }
  }

  async function resolve(conflict, choice) {
    try {
      await runtime.current.library.resolve(conflict, choice);
      return true;
    } catch {
      showToast('收藏版本或帳號已變更，請重新核對差異。');
      return false;
    }
  }

  async function authenticate(signIn) {
    try {
      const { cloud } = runtime.current;
      if (signIn) await cloud.signInToFavorites();
      else await cloud.signOutFromFavorites();
      return true;
    } catch {
      showToast(signIn ? 'Firebase 登入失敗，請稍後再試。' : 'Firebase 登出失敗，請稍後再試。');
      return false;
    }
  }

  const warning = STORAGE_WARNINGS[snapshot.status] ||
    (projection.incomplete ? '部分卡片無法顯示。請先下載完整原始備份。' : '') ||
    (failed.length ? '有未保存草稿。請保留本頁並下載備份，或重試保存。' : '');
  const savedCount = snapshot.payloads.length;
  const draftCount = failed.reduce((sum, batch) => sum + batch.prompts.length, 0);
  const message = snapshot.status === 'loading' ? '正在讀取收藏，請稍候。'
    : snapshot.status !== 'ready' ? '暫停保存與同步。'
    : saving ? '正在保存收藏…' : '本機已保存 ' + savedCount + ' 張' +
      (snapshot.pending ? '，待同步 ' + snapshot.pending + ' 項' : '') +
      (draftCount ? '，另有 ' + draftCount + ' 張草稿尚未保存' : '');

  return {
    favoritePrompts: view.cards, cloudAuth, cloudSyncStatus,
    cloudLabel: snapshot.cloudDenied ? '此帳號無收藏同步權限，新卡僅存本機。' : describeCloud(cloudAuth, cloudSyncStatus),
    addFavoritePrompts, addFavoritePrompt, signInFavorites: () => authenticate(true), signOutFavorites: () => authenticate(false),
    deleteFavoritePrompt: id => remove([id], view.cards),
    clearFavoritePrompts,
    libraryState: {
      durable: true, warning, message, canClear, canDelete, removableIds, savedCount, draftCount, saving: Boolean(saving),
      status: snapshot.status, uid: snapshot.uid, revision: snapshot.revision, issues: snapshot.issues,
      pending: snapshot.pending, unbound: snapshot.unbound, otherPending: snapshot.otherPending, conflicts: snapshot.conflicts,
      scope: snapshot.uid ? '僅移除本機與目前帳號可管理的收藏，其他帳號的副本會保留。'
        : '移除本機收藏。已綁定的項目會在原帳號登入後同步刪除。',
      retry, backup, resolve,
    },
  };
}
