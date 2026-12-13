import { cardRecord, captureSource, inspectSource, readSource, SOURCE_KEYS, PERSISTENCE_MARKER } from './durableRecords.js';
import { DATABASE, freezeSource, initialize, openDatabase, readLibrary, sourceMatches, withLease } from './durableStore.js';
import { addRecords, beginSend, canRemove, finishSend, mergeServer, prepareCards, releaseCandidate, removeRecords, resolveRecord } from './durableMutations.js';
import { recoveryBlob } from './durableRecovery.js';

export { compareRemote } from './durableRecords.js';
export { verifyRecovery, restoreIsolatedRecovery } from './durableRecovery.js';

const initial = {
  status: 'loading', generation: null, revision: 0, payloads: [], issues: [], pending: 0,
  unbound: 0, otherPending: 0, conflicts: [], removableIds: [], cloudStatus: 'local-only', uid: null,
};

function account(uid, signedOut = false) {
  return { uid, signedOut, loaded: false, denied: false, error: false, busy: false, attempts: 0, timer: null };
}

// There is one shared local library and one independent, short-lived auth
// session per tab. No database is opened until the host explicitly starts it.
export function createDurableLibrary({ onChange, loadRemote, sendRemote, storage: providedStorage } = {}) {
  let state = { ...initial };
  let session = account(null);
  let closed = false;
  let opening, storage, db, raw, channel, resumeTimer;
  let ops = [];
  let savedRows = [];

  function publish(update = {}) {
    if (closed) return state;
    const { uid: candidateUid, loaded, error, busy } = session;
    const uid = loaded ? candidateUid : null;
    const own = uid ? ops.filter(op => op.targetUid === uid) : [];
    const unbound = ops.filter(op => !op.targetUid && (!op.pendingUid || op.pendingUid === candidateUid)).length;
    const conflicts = own.filter(op => op.state === 'conflict').map(op => op.conflict);
    const status = update.status ?? state.status;
    let cloudStatus = 'local-only';
    if (candidateUid) {
      if (status === 'loading') cloudStatus = 'loading';
      else if (status !== 'ready' || error) cloudStatus = 'error';
      else if (!loaded) cloudStatus = 'loading';
      else if (busy) cloudStatus = 'saving';
      else if (conflicts.length) cloudStatus = 'conflict';
      else if (own.some(op => op.state === 'error')) cloudStatus = 'error';
      else cloudStatus = own.length || unbound ? 'pending' : 'synced';
    }
    const removableIds = savedRows.filter(row => canRemove(row, uid, !loaded && !session.signedOut)).map(row => row.cardId);
    state = { ...state, ...update, uid, candidateUid, cloudDenied: session.denied, cloudStatus,
      cloudLoaded: loaded, conflicts, removableIds, pending: own.length, unbound,
      otherPending: ops.length - own.length - unbound };
    onChange?.(state);
    return state;
  }

  function unavailable(error) {
    if (closed) return state;
    clearTimeout(session.timer);
    return publish({ status: 'unavailable', issues: [{ reason: error.message || error.name }] });
  }

  function display({ library, rows, ops: next }) {
    if (closed || (state.generation === library.generation && state.revision > library.revision)) return state;
    const changed = state.generation !== library.generation || state.revision !== library.revision;
    savedRows = rows;
    ops = next;
    return publish({
      generation: library.generation, status: library.status, revision: library.revision, issues: library.issues,
      payloads: changed ? rows.map(row => row.payload) : state.payloads,
    });
  }

  function matchesSource() {
    try { return sourceMatches(storage, raw); }
    catch { return false; }
  }

  function context(auth, lease) {
    return {
      db, generation: state.generation, uid: auth.uid, lease,
      guard() {
        if (closed || auth !== session || state.status !== 'ready') throw new Error('stale-session');
        if (!matchesSource()) throw new Error('legacy-diverged');
      },
    };
  }

  async function refresh(notify = false, delta) {
    if (closed || !db || !raw || state.status === 'unavailable') return state;
    try {
      if (!matchesSource()) await freezeSource(db, storage);
      const previous = { generation: state.generation, revision: state.revision, rows: savedRows };
      const next = await readLibrary(db, true, previous, delta);
      if (closed) return state;
      if (notify) channel?.postMessage({ generation: next.library.generation, revision: next.library.revision });
      return display(next);
    } catch (error) {
      return unavailable(error);
    }
  }

  function schedule(auth, delay) {
    if (closed || auth !== session || !auth.uid || state.status !== 'ready') return;
    clearTimeout(auth.timer);
    auth.timer = setTimeout(() => wake(auth), delay);
  }

  function schedulePending(auth) {
    if (closed || auth !== session || !auth.uid || auth.error) return;
    const times = ops.filter(op => op.targetUid === auth.uid && !op.after && op.state === 'pending')
      .map(op => op.retryAt);
    if (state.unbound) schedule(auth, 0);
    else if (times.length) schedule(auth, Math.max(0, Math.min(...times) - Date.now()));
  }

  async function send(ctx, auth, op) {
    const isCurrent = () => !closed && auth === session && state.status === 'ready' && matchesSource();
    let outcome;
    try {
      ctx.guard();
      const response = await sendRemote(auth.uid, op, isCurrent);
      if (response?.status === 'ack') outcome = { status: 'ack' };
      else if (response?.status === 'conflict') {
        const record = response.remote === null ? null : await cardRecord(response.remote);
        if (record && record.cardId !== op.cardId) throw new Error('Cloud card ID mismatch');
        outcome = { status: 'conflict', record };
      } else throw new Error('Missing server confirmation');
    } catch (error) {
      outcome = { status: 'error', code: error?.code || 'unavailable' };
    }
    ctx.guard();
    await finishSend(ctx, op, outcome);
  }

  async function syncOnce(auth, reload, retry) {
    await withLease(db, 'sync:' + auth.uid, async lease => {
      const ctx = context(auth, lease);
      ctx.guard();
      if (globalThis.navigator?.onLine === false) throw new Error('offline');
      if (!auth.loaded || reload || state.unbound) {
        let incoming;
        try {
          incoming = await prepareCards(await loadRemote(auth.uid));
        } catch (error) {
          ctx.guard();
          if (['permission-denied', 'unauthenticated'].includes(error?.code)) {
            auth.loaded = false;
            auth.denied = true;
            await releaseCandidate(ctx);
          }
          throw error;
        }
        ctx.guard();
        await mergeServer(ctx, incoming);
        auth.loaded = true;
        auth.denied = false;
        await refresh(true);
      }
      const latest = await readLibrary(db, false);
      for (const item of latest.ops.sort((a, b) => a.revision - b.revision)) {
        if (item.targetUid !== auth.uid || item.state === 'conflict') continue;
        ctx.guard();
        const op = await beginSend(ctx, item.opId, retry);
        if (op) await send(ctx, auth, op);
      }
    });
  }

  function wake(auth, { reload = false, retry = false } = {}) {
    if (closed || !auth.uid || auth !== session || state.status !== 'ready') return Promise.resolve(state);
    if (auth.denied && !retry) return Promise.resolve(state);
    clearTimeout(auth.timer);
    auth.reload ||= reload;
    auth.retry ||= retry;
    auth.requested = true;
    if (auth.running) return auth.running;
    const run = async () => {
      while (auth.requested && !closed && session === auth && state.status === 'ready') {
        const refreshServer = auth.reload, retryErrors = auth.retry;
        auth.reload = auth.retry = auth.requested = false;
        auth.busy = true;
        auth.error = false;
        publish();
        try {
          await syncOnce(auth, refreshServer, retryErrors);
          auth.attempts = 0;
        } catch (error) {
          if (closed || session !== auth) return state;
          auth.error = true;
          if (auth.denied) auth.requested = false;
          // A failed server refresh cannot be turned into "synced" by an
          // empty local queue on the next connectivity/backoff wake-up.
          auth.reload = true;
          if (!['permission-denied', 'unauthenticated', 'invalid-argument'].includes(error?.code) && auth.attempts < 6) {
            schedule(auth, Math.min(30_000, 1000 * (2 ** auth.attempts++)));
          }
        } finally {
          auth.busy = false;
          if (!closed && auth === session) await refresh(true);
        }
      }
      schedulePending(auth);
      return state;
    };
    auth.running = run().finally(() => { auth.running = null; });
    return auth.running;
  }

  async function reloadTab() {
    if (state.status !== 'ready') return;
    await refresh();
    schedulePending(session);
  }
  function resume() {
    // Focus and visibility often arrive together. Recheck the server once
    // per burst, without coalescing manual retries or changing accounts.
    clearTimeout(resumeTimer);
    if (globalThis.document?.hidden) return;
    const auth = session;
    resumeTimer = setTimeout(async () => {
      if (closed || auth !== session || state.status !== 'ready') return;
      await refresh();
      await wake(auth, { reload: true });
    }, 100);
  }
  function storageChanged(event) {
    if (state.status !== 'ready') return;
    if (event.key === null) void reloadTab();
    else if (SOURCE_KEYS.includes(event.key) && event.newValue !== raw[event.key]) {
      // Capture even a transient write followed by a restoration in the old
      // tab. The event can arrive after localStorage already changed again.
      publish({ status: 'legacy-diverged' });
      freezeSource(db, storage, { [event.key]: event.newValue })
        .then(() => refresh(true)).catch(unavailable);
    }
  }

  async function open() {
    try {
      storage = providedStorage ?? globalThis.localStorage;
      db = await openDatabase(DATABASE, () => unavailable(new Error('version-change')));
      if (closed) { db.close(); return state; }
      const initialized = await initialize(db, storage);
      if (closed) return state;
      raw = initialized.raw;
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(DATABASE);
        channel.onmessage = reloadTab;
      }
      globalThis.addEventListener?.('storage', storageChanged);
      globalThis.addEventListener?.('focus', resume);
      globalThis.addEventListener?.('online', resume);
      globalThis.document?.addEventListener('visibilitychange', resume);
      display(initialized.state);
      return await refresh();
    } catch (error) {
      if (!closed && storage) {
        try {
          // A stale legacy copy must never stand in for a missing active DB.
          if (storage.getItem(PERSISTENCE_MARKER) === null) {
            const preview = await inspectSource(await captureSource(readSource(storage)));
            state = { ...state, payloads: preview.records.map(row => row.payload) };
          }
        } catch { /* Neither source is readable. Preserve the storage failure. */ }
      }
      return unavailable(error);
    }
  }
  function start() {
    opening ||= open();
    return opening;
  }

  async function setAccount(uid, { signedOut = uid === null } = {}) {
    clearTimeout(session.timer);
    const auth = account(uid || null, !uid && signedOut);
    session = auth;
    publish();
    await start();
    return wake(auth, { reload: true });
  }

  async function mutate(work) {
    const auth = session;
    // Firebase sign-in alone does not confer collection access. Hold the
    // intended account only while awaiting server confirmation, not as an
    // outbox owner. A denied login must not claim new local cards.
    const ctx = {
      ...context(auth), uid: auth.loaded ? auth.uid : null,
      protectBound: !auth.loaded && !auth.signedOut,
      get pendingUid() { return !auth.loaded && !auth.denied ? auth.uid : null; },
    };
    let delta;
    try {
      ctx.guard();
      delta = await work(ctx);
    } catch (error) {
      await refresh();
      throw error;
    }
    await refresh(true, delta);
    if (auth === session && auth.uid) void wake(auth);
    return state;
  }

  async function add(payloads, expectedRevision = state.revision) {
    if (!Array.isArray(payloads) || !payloads.length) throw new Error('Missing cards');
    // The existing codec has optional undefined fields. Preserve the exact
    // JSON representation that the old storage and cloud wire format used.
    const batch = JSON.parse(JSON.stringify(payloads));
    return mutate(async ctx => addRecords(ctx, await prepareCards(batch), expectedRevision));
  }

  async function remove(ids, expectedRevision, expectedUid = state.uid) {
    if (!Array.isArray(ids) || !ids.length || !Number.isSafeInteger(expectedRevision)) throw new Error('Missing confirmation');
    if (state.uid !== expectedUid) throw new Error('stale-session');
    const targets = [...ids];
    return mutate(ctx => removeRecords(ctx, targets, expectedRevision));
  }

  async function resolve(conflict, choice) {
    const auth = session;
    if (!auth.uid || auth.uid !== conflict?.targetUid || !auth.loaded || conflict.reason === 'owner-mismatch') {
      throw new Error('stale-conflict');
    }
    const review = structuredClone(conflict);
    const applied = await withLease(db, 'sync:' + auth.uid, async lease => {
      const ctx = context(auth, lease);
      ctx.guard();
      const remote = (await prepareCards(await loadRemote(auth.uid))).find(row => row.cardId === review.cardId);
      return resolveRecord(ctx, review, choice, remote);
    });
    await refresh(true);
    if (!applied) throw new Error('stale-conflict');
    return wake(auth);
  }

  function close() {
    closed = true;
    clearTimeout(resumeTimer);
    clearTimeout(session.timer);
    globalThis.removeEventListener?.('storage', storageChanged);
    globalThis.removeEventListener?.('focus', resume);
    globalThis.removeEventListener?.('online', resume);
    globalThis.document?.removeEventListener('visibilitychange', resume);
    channel?.close();
    db?.close();
  }

  return {
    start, close, add, remove, setAccount, resolve,
    sync: ({ retry = false } = {}) => wake(session, { reload: true, retry }),
    backup: (drafts = []) => recoveryBlob(db, storage, drafts, state.payloads),
  };
}
