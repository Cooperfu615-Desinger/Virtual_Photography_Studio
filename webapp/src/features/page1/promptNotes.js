import { loadJsonStorage, saveJsonStorage } from '../storage/browserStorage.js';

const STORAGE_KEY = 'vps.page1.promptNotes';
export const MAX_PROMPT_NOTES = 3;

function readNotes(storage, fallback = null) {
  const saved = loadJsonStorage(STORAGE_KEY, fallback, storage);
  const notes = Array.isArray(saved?.notes) && saved.notes.length
    ? saved.notes.slice(0, MAX_PROMPT_NOTES).map(text => typeof text === 'string' ? text : '')
    : [''];
  const index = saved?.activeIndex;
  const activeIndex = Number.isInteger(index) && index >= 0 && index < notes.length ? index : 0;
  return { notes, activeIndex };
}

// Keep note edits local to this panel. An unsaved draft survives workspace changes in this tab.
export function createPromptNotesStore(host = globalThis.window) {
  let storage;
  try {
    storage = host?.localStorage;
  } catch {
    // Some privacy settings block access to localStorage itself.
    storage = null;
  }
  let snapshot = { ...readNotes(storage), saveFailed: false };
  const listeners = new Set();
  const pendingEdits = new Set();

  function publish(next) {
    snapshot = next;
    listeners.forEach(notify => notify());
  }

  function commit(notes, activeIndex) {
    const saved = saveJsonStorage(STORAGE_KEY, { notes, activeIndex }, storage);
    if (saved) pendingEdits.clear();
    publish({ notes, activeIndex, saveFailed: !saved });
  }

  // Merge only unsaved edits into the latest copy, including on a retry after a failed write.
  function latestNotes() {
    const { notes } = readNotes(storage, snapshot);
    while (notes.length < snapshot.notes.length) notes.push('');
    for (const index of pendingEdits) notes[index] = snapshot.notes[index];
    return notes;
  }

  // Only a newly opened tab inherits the last selection. Returning from DLL keeps this tab's editor.
  function sync(event) {
    if (event && (event.storageArea !== storage || (event.key !== STORAGE_KEY && event.key !== null))) return;
    const notes = snapshot.saveFailed ? latestNotes() : readNotes(storage).notes;
    publish({ ...snapshot, notes, activeIndex: Math.min(snapshot.activeIndex, notes.length - 1) });
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(notify) {
      if (!listeners.size) {
        host?.addEventListener('storage', sync);
        sync();
      }
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
        if (!listeners.size) host?.removeEventListener('storage', sync);
      };
    },
    add() {
      const notes = latestNotes();
      if (notes.length < MAX_PROMPT_NOTES) commit([...notes, ''], notes.length);
    },
    select(index) {
      const notes = latestNotes();
      if (Number.isInteger(index) && index >= 0 && index < notes.length) commit(notes, index);
    },
    edit(text) {
      const notes = latestNotes();
      notes[snapshot.activeIndex] = text;
      pendingEdits.add(snapshot.activeIndex);
      commit(notes, snapshot.activeIndex);
    },
  };
}

export function noteAppendixPatch(text, customText, confirmReplace) {
  if (!text.trim()) return null;
  if (customText && customText !== text && !confirmReplace()) return null;
  return { customEnabled: true, customText: text };
}
