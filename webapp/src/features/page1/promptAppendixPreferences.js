import { PROMPT_APPENDICES } from '../../lib/promptAppendices.js';
import { loadJsonStorage, saveJsonStorage } from '../storage/browserStorage.js';

const STORAGE_KEY = 'vps.page1.promptAppendices';

export const CLEARED_APPENDIX_FIELDS = Object.freeze({
  templateId: '', customEnabled: false, customText: '',
});

export function readPromptAppendixPreferences(storage) {
  const saved = loadJsonStorage(STORAGE_KEY, null, storage);
  return {
    templateId: PROMPT_APPENDICES.some(({ id }) => id === saved?.templateId) ? saved.templateId : '',
    customEnabled: saved?.customEnabled === true,
    customText: typeof saved?.customText === 'string' ? saved.customText : '',
    referenceRequested: saved?.referenceRequested === true,
  };
}

export function writePromptAppendixPreferences(preferences, storage) {
  return saveJsonStorage(STORAGE_KEY, preferences, storage);
}

export function subscribePromptAppendixPreferences(onChange) {
  function readChange(event) {
    if (event.storageArea === window.localStorage && (event.key === STORAGE_KEY || event.key === null)) {
      onChange(readPromptAppendixPreferences());
    }
  }
  window.addEventListener('storage', readChange);
  return () => window.removeEventListener('storage', readChange);
}
