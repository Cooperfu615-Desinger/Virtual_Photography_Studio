import { collection, doc, getDocsFromServer, runTransaction } from 'firebase/firestore';
import { compareRemote } from '../features/saved-cards/durableRecords.js';

function invalid(message) {
  return Object.assign(new Error(message), { code: 'invalid-argument' });
}

function documentId(cardId) {
  if (typeof cardId !== 'string' || !cardId) throw invalid('Missing card ID');
  let encoded;
  try { encoded = encodeURIComponent(cardId); }
  catch { throw invalid('Invalid card ID'); }
  if (encoded === '.' || encoded === '..' || encoded.length > 1500 || /^__.*__$/.test(encoded)) {
    throw invalid('Invalid card document ID');
  }
  return encoded;
}

function requireServer(snapshot) {
  if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) {
    throw Object.assign(new Error('Unconfirmed server data'), { code: 'unavailable' });
  }
}

function validateIdentity(data, expectedId) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw invalid('Missing cloud card');
  const id = Object.hasOwn(data, 'v') ? data.i : data.id;
  if (documentId(id) !== expectedId || (Object.hasOwn(data, 'i') && data.i !== id)) {
    throw invalid('Cloud card ID mismatch');
  }
}

function readPayload(snapshot) {
  requireServer(snapshot);
  const data = snapshot.data();
  validateIdentity(data, snapshot.id);
  return data;
}

// Inject the signed-in Firestore instance. This module never initializes an app
// or reads credentials. Authorization still belongs to Firestore Rules.
export function createFavoriteGateway(db) {
  function favorites(uid) {
    if (!db || typeof uid !== 'string' || !uid || uid.includes('/') || uid === '.' || uid === '..') {
      throw invalid('Invalid favorites owner');
    }
    return collection(db, 'users', uid, 'favorites');
  }

  async function loadRemote(uid) {
    const snapshot = await getDocsFromServer(favorites(uid));
    requireServer(snapshot);
    return snapshot.docs.map(readPayload);
  }

  async function sendRemote(uid, operation, isCurrent) {
    function guard() {
      if (typeof isCurrent !== 'function' || isCurrent() !== true) {
        throw Object.assign(new Error('Stale favorites session'), { code: 'unauthenticated' });
      }
    }
    guard();
    if (operation?.targetUid !== uid || !['upsert', 'delete'].includes(operation?.type)) {
      throw invalid('Invalid sync operation or owner');
    }
    // The same immutable input, including its timestamp, is used on SDK retries.
    let op;
    try { op = structuredClone(operation); }
    catch { throw invalid('Invalid sync payload'); }
    if (op.type === 'upsert' && (typeof op.cloudUpdatedAt !== 'string' || !Number.isFinite(Date.parse(op.cloudUpdatedAt)))) {
      throw invalid('Missing sync timestamp');
    }
    const ref = doc(favorites(uid), documentId(op.cardId));
    if (op.type === 'upsert' || op.payload != null) validateIdentity(op.payload, ref.id);
    let comparison = op;
    const response = await runTransaction(db, async transaction => {
      guard();
      const snapshot = await transaction.get(ref);
      const remote = snapshot.exists() ? readPayload(snapshot) : null;
      let action;
      try { action = await compareRemote(comparison, remote); }
      catch { throw invalid('Invalid sync operation or cloud card'); }
      guard();
      // The SDK can retry this callback without returning to the outbox.
      // After staging a create or observing the document, a later absence
      // could be a peer deletion. Never relax an existing edit's baseline.
      if (op.type === 'upsert' && op.expectedRemoteHash === null) {
        comparison = { ...op, hasPriorDispatch: true };
      }
      if (action === 'ack' || action === 'conflict') return { status: action, remote };
      if (action !== 'write') throw invalid('Unknown sync decision');
      if (op.type === 'delete') {
        transaction.delete(ref);
        return { status: 'ack', remote: null };
      }
      const payload = { ...op.payload, cloudUpdatedAt: op.cloudUpdatedAt };
      transaction.set(ref, payload);
      return { status: 'ack', remote: payload };
    });
    // A change after dispatch cannot undo a write. Its receipt cannot confirm
    // any operation in the newly active account or storage generation.
    guard();
    return response;
  }

  return { loadRemote, sendRemote };
}
