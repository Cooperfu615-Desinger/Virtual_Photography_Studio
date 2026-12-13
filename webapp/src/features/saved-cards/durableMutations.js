import { cardRecord } from './durableRecords.js';
import { checkLease, result, STORES, transact } from './durableStore.js';

function keyOf(library, id) {
  return [library.generation, id];
}

function baselineKey(library, uid, id) {
  return [library.generation, uid, id];
}

function byRevision(a, b) {
  return a.revision - b.revision;
}

// The shared library may contain cards from multiple accounts. Identical
// content can be displayed once, but each owner retains its own raw copy.
export function canRemove(row, uid, protectBound = false) {
  if (row.pendingUid && row.pendingUid !== uid) return false;
  if (!uid) return !row.copies?.length && (!protectBound || !row.targetUid);
  return !row.targetUid || row.targetUid === uid || row.copies?.some(copy => copy.targetUid === uid);
}

function splitOwner(row, uid) {
  const primary = { ...row };
  delete primary.copies;
  const owners = [primary, ...(row.copies || [])];
  const selected = owners.find(item => item.targetUid === uid) ?? primary;
  const [next, ...rest] = owners.filter(item => item !== selected);
  return { selected, remaining: next && { ...next, orderKey: row.orderKey, copies: rest } };
}

export async function prepareCards(payloads) {
  if (!Array.isArray(payloads)) throw new Error('Invalid card collection');
  const ids = new Set();
  const records = [];
  for (const payload of payloads) {
    const row = await cardRecord(payload);
    if (ids.has(row.cardId)) throw new Error('duplicate-id');
    ids.add(row.cardId);
    records.push(row);
  }
  return records;
}

function change(ctx, work) {
  return transact(ctx.db, STORES, 'readwrite', async stores => {
    const library = await result(stores.meta.get('library'));
    if (library.status !== 'ready' || library.generation !== ctx.generation ||
        await result(stores.meta.get('activeGeneration')) !== ctx.generation) throw new Error('read-only');
    if (ctx.lease) await checkLease(stores.meta, ctx.lease);
    ctx.guard();
    const before = library.revision;
    const value = await work(stores, library);
    ctx.guard();
    if (library.revision !== before) stores.meta.put(library, 'library');
    return value;
  });
}

function operation(row, type, revision, expectedRemoteHash) {
  const { cardId, generation, targetUid, payload, payloadHash, cloudHash } = row;
  return {
    cardId, generation, targetUid, payload, payloadHash, cloudHash, type, revision,
    expectedRemoteHash, pendingUid: row.pendingUid ?? null, opId: crypto.randomUUID(), state: 'pending',
    attempt: 0, retryAt: 0, hasPriorDispatch: false,
    cloudUpdatedAt: new Date().toISOString(),
  };
}

async function operationsFor(stores, library, cardId) {
  return (await result(stores.syncOutbox.index('card').getAll(keyOf(library, cardId)))).sort(byRevision);
}

function confirm(stores, row, targetUid, remoteHash, revision) {
  const { generation, cardId } = row;
  const value = { generation, cardId, targetUid, remoteHash, revision, exists: remoteHash !== null };
  stores.syncBaselines.put(value, baselineKey(row, targetUid, cardId));
}

// Collapse only work that provably never left the device. Once sending began,
// preserve the original opId and chain the next compare to that op's outcome.
async function enqueue(stores, row, type, revision) {
  const { cardId, targetUid } = row;
  const pending = (await operationsFor(stores, row, cardId)).filter(op => op.targetUid === targetUid);
  let predecessor;
  for (const op of pending) {
    if (op.state === 'conflict') throw new Error('unresolved-conflict');
    if (op.attempt || op.state === 'sending') predecessor = op;
    else stores.syncOutbox.delete(op.opId);
  }
  if (type === 'delete' && !targetUid) return;
  const baseline = targetUid && await result(stores.syncBaselines.get(baselineKey(row, targetUid, cardId)));
  const expected = predecessor ? (predecessor.type === 'delete' ? null : predecessor.cloudHash) :
    (baseline?.remoteHash ?? null);
  const op = operation(row, type, revision, expected);
  if (predecessor) op.after = predecessor.opId;
  stores.syncOutbox.add(op, op.opId);
}

export function addRecords(ctx, records, expectedRevision) {
  return change(ctx, async (stores, library) => {
    const revision = ++library.revision;
    library.firstOrder -= records.length;
    for (const [index, record] of records.entries()) {
      const key = keyOf(library, record.cardId);
      const old = await result(stores.cards.get(key));
      const prior = old || await result(stores.tombstones.get(key));
      if (prior?.localRevision > expectedRevision) throw new Error('stale-revision');
      if (prior?.copies?.length) throw new Error('shared-card');
      if (prior?.pendingUid && prior.pendingUid !== ctx.pendingUid) throw new Error('owner-mismatch');
      if (prior?.targetUid && (ctx.protectBound || (ctx.uid && prior.targetUid !== ctx.uid))) throw new Error('owner-mismatch');
      const row = {
        ...record, generation: library.generation, targetUid: prior?.targetUid || ctx.uid, pendingUid: ctx.pendingUid,
        legacy: Boolean(old?.legacy && !old.targetUid),
        localRevision: revision, orderKey: library.firstOrder + index,
      };
      if (!old) library.count++;
      if (prior && prior.payloadHash !== record.payloadHash) stores.snapshots.add(prior, 'replaced:' + crypto.randomUUID());
      stores.cards.put(row, key);
      stores.tombstones.delete(key);
      await enqueue(stores, row, 'upsert', revision);
    }
    return { revision, ids: records.map(row => row.cardId) };
  });
}

export function removeRecords(ctx, ids, expectedRevision) {
  return change(ctx, async (stores, library) => {
    if (library.revision !== expectedRevision) throw new Error('stale-revision');
    const revision = ++library.revision;
    for (const id of new Set(ids)) {
      const key = keyOf(library, id);
      const prior = await result(stores.cards.get(key));
      if (!prior) throw new Error('missing-card');
      if (!canRemove(prior, ctx.uid, ctx.protectBound)) throw new Error('owner-mismatch');
      const { selected, remaining } = splitOwner(prior, ctx.uid);
      const tombstone = { ...selected, localRevision: revision, deleteRevision: revision };
      if (remaining) stores.cards.put({ ...remaining, localRevision: revision }, key);
      else {
        stores.cards.delete(key);
        library.count--;
      }
      const old = await result(stores.tombstones.get(key));
      if (old) stores.snapshots.add(old, 'prior-delete:' + crypto.randomUUID());
      stores.tombstones.put(tombstone, key);
      await enqueue(stores, tombstone, 'delete', revision);
    }
    return { revision, ids };
  });
}

function conflictRecord(row, uid, remote, reason) {
  const op = operation({ ...row, targetUid: uid }, row.deleteRevision ? 'delete' : 'upsert', row.localRevision, null);
  const conflict = {
    opId: op.opId, cardId: row.cardId, revision: row.localRevision, targetUid: uid, generation: row.generation,
    local: row.deleteRevision ? null : row.payload, remote: remote?.payload ?? null, remoteHash: remote?.cloudHash ?? null, reason,
  };
  return { ...op, state: 'conflict', conflict };
}

async function saveConflict(stores, row, uid, remote, reason) {
  const op = conflictRecord(row, uid, remote, reason);
  for (const prior of await operationsFor(stores, row, row.cardId)) {
    if (prior.targetUid !== uid) continue;
    stores.snapshots.add(prior, 'prior-op:' + crypto.randomUUID());
    stores.syncOutbox.delete(prior.opId);
  }
  stores.snapshots.add(op.conflict, 'conflict:' + op.opId);
  stores.syncOutbox.add(op, op.opId);
}

// A candidate that failed server authorization has no ownership. Remove only
// its provisional hints, never any previously confirmed account binding.
export function releaseCandidate(ctx) {
  return change(ctx, async (stores, library) => {
    let released = false;
    for (const row of await result(stores.cards.getAll())) {
      if (row.generation !== ctx.generation || row.targetUid || row.pendingUid !== ctx.uid) continue;
      stores.cards.put({ ...row, pendingUid: null }, keyOf(library, row.cardId));
      released = true;
    }
    if (released) library.revision++;
    for (const op of await result(stores.syncOutbox.getAll())) {
      if (op.generation !== ctx.generation || op.targetUid || op.pendingUid !== ctx.uid) continue;
      stores.syncOutbox.put({ ...op, pendingUid: null }, op.opId);
    }
  });
}

// The server list was fetched before this transaction. Reconcile against the
// newest committed cards, tombstones and outbox, never a captured UI array.
export function mergeServer(ctx, records) {
  return change(ctx, async (stores, library) => {
    const { uid, generation } = ctx;
    const previousRevision = library.revision;
    let metadataChanged = false;
    const remote = new Map(records.map(record => [record.cardId, record]));
    const cards = await result(stores.cards.getAll());
    const removed = await result(stores.tombstones.getAll());
    const ops = await result(stores.syncOutbox.getAll());
    // Card IDs are strings. Limit this read to the active generation and
    // account, and don't rewrite unchanged receipts on every window focus.
    const range = IDBKeyRange.bound([generation, uid], [generation, uid, []]);
    const prior = new Map((await result(stores.syncBaselines.getAll(range))).map(row => [row.cardId, row]));
    function confirmExisting(row, hash) {
      const receipt = prior.get(row.cardId);
      if (receipt?.remoteHash === hash && receipt.revision === row.localRevision &&
          receipt.exists === (hash !== null)) return;
      confirm(stores, row, uid, hash, row.localRevision);
    }
    const pending = new Map();
    for (const op of ops.sort(byRevision)) {
      if (op.generation !== generation || (op.targetUid && op.targetUid !== uid)) continue;
      if (!op.targetUid) {
        if (op.pendingUid && op.pendingUid !== uid) continue;
        op.targetUid = uid;
        op.pendingUid = null;
        stores.syncOutbox.put(op, op.opId);
      }
      if (!pending.has(op.cardId)) pending.set(op.cardId, op);
    }
    // A local card can survive a different account's deletion. Select the
    // signed-in owner's tombstone before considering the remaining copy.
    const byId = new Map(cards.map(row => [row.cardId, row]));
    for (const row of removed) {
      if (!byId.has(row.cardId) || row.targetUid === uid) byId.set(row.cardId, row);
    }
    for (const row of byId.values()) {
      if (row.generation !== generation) continue;
      const { cardId } = row;
      const incoming = remote.get(cardId);
      remote.delete(cardId);
      if (row.pendingUid && row.pendingUid !== uid) continue;
      const hash = incoming?.cloudHash ?? null;
      const head = pending.get(cardId);
      if (row.copies?.length || (row.targetUid && row.targetUid !== uid && !row.deleteRevision && hash === row.cloudHash)) {
        if (head && head.conflict?.reason !== 'owner-mismatch') continue;
        if (hash === row.cloudHash) {
          if (!canRemove(row, uid)) {
            const copy = { ...incoming, targetUid: uid, generation, localRevision: ++library.revision, orderKey: row.orderKey };
            row.copies = [...(row.copies || []), copy];
            row.localRevision = library.revision;
            stores.cards.put(row, keyOf(row, cardId));
          }
          confirmExisting(row, hash);
          if (head) stores.syncOutbox.delete(head.opId);
        } else if (!head && (incoming || canRemove(row, uid))) {
          await saveConflict(stores, row, uid, incoming, 'owner-mismatch');
        }
        continue;
      }
      if (row.targetUid && row.targetUid !== uid) {
        if (incoming && !head) await saveConflict(stores, row, uid, incoming, 'owner-mismatch');
        if (!incoming && head?.conflict?.reason === 'owner-mismatch') stores.syncOutbox.delete(head.opId);
        continue;
      }
      if (!row.targetUid) {
        if (row.deleteRevision && !incoming) continue;
        row.targetUid = uid;
        row.pendingUid = null;
        const store = row.deleteRevision ? stores.tombstones : stores.cards;
        store.put(row, keyOf(library, cardId));
        metadataChanged = true;
      }
      if (head) {
        if (head.state === 'conflict') continue;
        if (row.legacy && !incoming && head.type === 'upsert' && !head.after) {
          await saveConflict(stores, row, uid, null, 'legacy-missing');
          continue;
        }
        // Pending work always gets an authoritative document comparison in
        // the sender. A list response alone must never clear an outbox item.
        continue;
      }
      if (hash === (row.deleteRevision ? null : row.cloudHash)) {
        if (row.legacy && !row.deleteRevision) {
          row.legacy = false;
          stores.cards.put(row, keyOf(library, cardId));
          metadataChanged = true;
        }
        confirmExisting(row, hash);
        continue;
      }
      // We cannot tell whether a legacy card absent on the server was
      // intentionally deleted by another device. Require a human choice.
      const reason = incoming ? 'remote-changed' : row.legacy ? 'legacy-missing' : 'remote-deleted';
      await saveConflict(stores, row, uid, incoming, reason);
    }
    if (remote.size) {
      const revision = ++library.revision;
      for (const record of remote.values()) {
        const row = { ...record, targetUid: uid, generation, localRevision: revision, orderKey: library.nextOrder++ };
        stores.cards.add(row, keyOf(library, row.cardId));
        library.count++;
        confirm(stores, row, uid, row.cloudHash, revision);
      }
    }
    // Ownership affects the allowed actions even if the card text did not
    // change. Invalidate other tabs' row caches and prior confirmations.
    if (metadataChanged && library.revision === previousRevision) library.revision++;
  });
}

export function beginSend(ctx, id, retry) {
  return change(ctx, async ({ syncOutbox }) => {
    const op = await result(syncOutbox.get(id));
    if (!op || op.generation !== ctx.generation || op.targetUid !== ctx.uid || op.after ||
        op.state === 'conflict' || (!retry && (op.state === 'error' || op.retryAt > Date.now()))) return null;
    // A crash can leave "sending" without a local receipt. Manual retry may
    // reset backoff, never the uncertainty of a previous dispatch. Definite
    // validation/permission rejections did not write the remote document.
    const rejected = ['permission-denied', 'invalid-argument'].includes(op.error);
    op.hasPriorDispatch = Boolean(op.hasPriorDispatch || op.state === 'sending' || (op.attempt > 0 && !rejected));
    op.state = 'sending';
    op.attempt = retry ? 1 : op.attempt + 1;
    syncOutbox.put(op, id);
    return op;
  });
}

export function finishSend(ctx, sent, outcome) {
  return change(ctx, async (stores, library) => {
    const op = await result(stores.syncOutbox.get(sent.opId));
    if (!op || op.generation !== ctx.generation || op.targetUid !== ctx.uid ||
        op.revision !== sent.revision || op.state !== 'sending') throw new Error('stale-operation');
    if (outcome.status === 'ack') {
      const hash = op.type === 'delete' ? null : op.cloudHash;
      confirm(stores, op, ctx.uid, hash, op.revision);
      stores.syncOutbox.delete(op.opId);
      for (const next of await operationsFor(stores, library, op.cardId)) {
        if (next.after !== op.opId || next.targetUid !== ctx.uid) continue;
        delete next.after;
        next.expectedRemoteHash = hash;
        stores.syncOutbox.put(next, next.opId);
      }
    } else if (outcome.status === 'conflict') {
      const key = keyOf(library, op.cardId);
      const deleted = await result(stores.tombstones.get(key));
      const card = await result(stores.cards.get(key));
      const row = deleted?.targetUid === ctx.uid ? deleted : card || deleted;
      const reason = row.targetUid !== ctx.uid || row.copies?.length || (card && row === deleted) ? 'owner-mismatch' :
        outcome.record ? 'remote-changed' : 'remote-deleted';
      await saveConflict(stores, row, ctx.uid, outcome.record, reason);
    } else {
      const code = outcome.code || 'unavailable';
      const permanent = ['permission-denied', 'invalid-argument', 'resource-exhausted', 'unauthenticated'].includes(code);
      op.state = permanent || op.attempt >= 6 ? 'error' : 'pending';
      op.retryAt = op.state === 'error' ? 0 : Date.now() + Math.min(30_000, 1000 * (2 ** (op.attempt - 1)));
      op.error = code;
      stores.syncOutbox.put(op, op.opId);
    }
  });
}

export function resolveRecord(ctx, review, choice, remote) {
  return change(ctx, async (stores, library) => {
    const { cardId, opId, revision, targetUid, generation, remoteHash } = review;
    const op = await result(stores.syncOutbox.get(opId));
    const key = keyOf(library, cardId);
    const card = await result(stores.cards.get(key));
    const row = card || await result(stores.tombstones.get(key));
    if (!['local', 'remote'].includes(choice) || !row || row.targetUid !== ctx.uid || targetUid !== ctx.uid ||
        op?.conflict?.reason === 'owner-mismatch' || row.copies?.length ||
        generation !== ctx.generation || op?.state !== 'conflict' || op.targetUid !== ctx.uid ||
        op.cardId !== cardId || op.generation !== generation || revision !== op.revision ||
        row.localRevision !== revision || op.conflict.remoteHash !== remoteHash) throw new Error('stale-conflict');
    if ((remote?.cloudHash ?? null) !== remoteHash) {
      await saveConflict(stores, row, targetUid, remote, remote ? 'remote-changed' : 'remote-deleted');
      return false;
    }
    const next = ++library.revision;
    stores.syncOutbox.delete(opId);
    stores.snapshots.add({ ...op.conflict, choice, decisionRevision: next }, 'choice:' + opId);
    if (choice === 'local') {
      const updated = { ...row, localRevision: next, legacy: false };
      if (!card) updated.deleteRevision = next;
      (card ? stores.cards : stores.tombstones).put(updated, key);
      const retry = operation(updated, op.type, next, remoteHash);
      stores.syncOutbox.add(retry, retry.opId);
    } else {
      if (remote) {
        const accepted = { ...remote, generation, targetUid, localRevision: next, orderKey: row.orderKey };
        stores.tombstones.delete(key);
        stores.cards.put(accepted, key);
        if (!card) library.count++;
      } else {
        stores.cards.delete(key);
        stores.tombstones.put({ ...row, localRevision: next, deleteRevision: next }, key);
        if (card) library.count--;
      }
      confirm(stores, row, targetUid, remoteHash, next);
    }
    return true;
  });
}
