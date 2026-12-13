import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  firebaseAuth,
  firebaseDb,
  googleAuthProvider,
  isEmailAllowed,
  isFirebaseConfigured,
} from './firebase';
import { resolveFavoriteAuthState } from './favoriteAuthState.js';

const FAVORITES_COLLECTION = 'favorites';
const CLOUD_SYNC_CHUNK_SIZE = 450;

function getFavoritesCollection(userId) {
  if (!firebaseDb || !userId) return null;
  return collection(firebaseDb, 'users', userId, FAVORITES_COLLECTION);
}

function toFavoriteDocId(favoriteId) {
  return encodeURIComponent(String(favoriteId));
}

export function subscribeToFavoriteAuth(onChange) {
  if (!firebaseAuth || !isFirebaseConfigured) {
    onChange({ status: 'disabled', user: null, error: null });
    return () => {};
  }

  return onAuthStateChanged(firebaseAuth, (user) => {
    // Favorites access does not own the shared Firebase session used by Comfy.
    // The workspace only reads/writes cloud cards for status === 'signed-in'.
    onChange(resolveFavoriteAuthState(user, isEmailAllowed(user?.email)));
  });
}

export async function signInToFavorites() {
  if (!firebaseAuth || !googleAuthProvider) {
    throw new Error('Firebase 尚未設定完成');
  }
  await signInWithPopup(firebaseAuth, googleAuthProvider);
}

export async function signOutFromFavorites() {
  if (!firebaseAuth) return;
  await signOut(firebaseAuth);
}

export async function loadCloudFavorites(userId, recordVersions) {
  const favoritesRef = getFavoritesCollection(userId);
  if (!favoritesRef) return [];

  const snapshot = await getDocs(favoritesRef);
  // Keep legacy display/merge semantics even for offline snapshots. Only a
  // verified server snapshot can serve as the baseline for a bulk removal.
  const versions = new Map();
  const rows = snapshot.docs.map(favoriteDoc => {
    const raw = favoriteDoc.data();
    const id = decodeURIComponent(favoriteDoc.id);
    const validCard = Object.hasOwn(raw, 'v')
      ? [2, 3, 4].includes(raw.v) && raw.i === id && (!Object.hasOwn(raw, 'id') || raw.id === id)
      : raw.id === id && (!Object.hasOwn(raw, 'i') || raw.i === id);
    if (validCard && toFavoriteDocId(id) === favoriteDoc.id) {
      versions.set(id, raw);
    }
    return { i: id, ...raw };
  });
  if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites && versions.size === rows.length) {
    recordVersions?.(versions);
  }
  return rows;
}

export async function replaceCloudFavorites(userId, serializedFavorites) {
  const favoritesRef = getFavoritesCollection(userId);
  if (!firebaseDb || !favoritesRef) return;

  const existingSnapshot = await getDocs(favoritesRef);
  const nextFavorites = serializedFavorites.filter((favorite) => favorite?.i);
  const nextIds = new Set(nextFavorites.map((favorite) => favorite.i));
  const operations = [];

  existingSnapshot.docs.forEach((favoriteDoc) => {
    if (!nextIds.has(favoriteDoc.id)) {
      operations.push({ type: 'delete', ref: favoriteDoc.ref });
    }
  });

  nextFavorites.forEach((favorite) => {
    operations.push({
      type: 'set',
      ref: doc(favoritesRef, toFavoriteDocId(favorite.i)),
      data: {
        ...favorite,
        cloudUpdatedAt: new Date().toISOString(),
      },
    });
  });

  for (let index = 0; index < operations.length; index += CLOUD_SYNC_CHUNK_SIZE) {
    const batch = writeBatch(firebaseDb);
    operations.slice(index, index + CLOUD_SYNC_CHUNK_SIZE).forEach((operation) => {
      if (operation.type === 'delete') {
        batch.delete(operation.ref);
        return;
      }
      batch.set(operation.ref, operation.data);
    });
    await batch.commit();
  }
}

export async function saveCloudFavorite(userId, serializedFavorite) {
  const favoritesRef = getFavoritesCollection(userId);
  if (!favoritesRef || !serializedFavorite?.i) return;

  const payload = { ...serializedFavorite, cloudUpdatedAt: new Date().toISOString() };
  await setDoc(doc(favoritesRef, toFavoriteDocId(serializedFavorite.i)), payload);
  return payload;
}

export async function saveCloudFavorites(userId, serializedFavorites) {
  const favoritesRef = getFavoritesCollection(userId);
  if (!firebaseDb || !favoritesRef) return;

  const nextFavorites = serializedFavorites.filter(favorite => favorite?.i)
    .map(favorite => ({ ...favorite, cloudUpdatedAt: new Date().toISOString() }));
  for (let index = 0; index < nextFavorites.length; index += CLOUD_SYNC_CHUNK_SIZE) {
    const batch = writeBatch(firebaseDb);
    nextFavorites.slice(index, index + CLOUD_SYNC_CHUNK_SIZE).forEach((favorite) => {
      batch.set(doc(favoritesRef, toFavoriteDocId(favorite.i)), favorite);
    });
    await batch.commit();
  }
  return nextFavorites;
}

export async function clearCloudFavorites(userId) {
  const favoritesRef = getFavoritesCollection(userId);
  if (!firebaseDb || !favoritesRef) return;

  const snapshot = await getDocs(favoritesRef);
  for (let index = 0; index < snapshot.docs.length; index += CLOUD_SYNC_CHUNK_SIZE) {
    const batch = writeBatch(firebaseDb);
    snapshot.docs.slice(index, index + CLOUD_SYNC_CHUNK_SIZE).forEach((favoriteDoc) => {
      batch.delete(favoriteDoc.ref);
    });
    await batch.commit();
  }
}

export async function deleteCloudFavorite(userId, favoriteId) {
  const favoritesRef = getFavoritesCollection(userId);
  if (!favoritesRef || !favoriteId) return;
  await deleteDoc(doc(favoritesRef, toFavoriteDocId(favoriteId)));
}
