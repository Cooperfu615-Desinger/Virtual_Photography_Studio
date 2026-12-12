import { DLL_TASK_LABELS, taskNeedsAttention } from '../lib/dllWorkspaceController.js';
import { supportsVideoReference, validateVideoReference } from '../../../functions/shared/videoReference.mjs';

// Use the same status names for the drawer, visible badge and screen reader.
export function taskSummary(tasks) {
  const counts = new Map();
  for (const task of tasks) {
    if (task.status !== 'waiting' && !taskNeedsAttention(task)) continue;
    counts.set(task.status, (counts.get(task.status) || 0) + 1);
  }
  return Object.entries(DLL_TASK_LABELS)
    .filter(([status]) => counts.has(status))
    .map(([status, label]) => `${label} ${counts.get(status)} 筆`).join('、');
}

export function draftSourceLabel({ mode, workspace, sourceId, text, version, rawSources, previewSources }) {
  if (mode === 'direct') return '直接輸入';
  if (mode === 'edited') return '已手動編輯或沿用歷史文字';
  if (workspace !== 'Prompt 工作台') return workspace;
  const sourceText = sources => {
    const source = sources?.find(item => item.id === sourceId);
    return source?.writingTexts?.[version] ?? source?.value;
  };
  if (text === sourceText(rawSources)) return '工作台原文，未含附加';
  if (text === sourceText(previewSources)) return '工作台預覽，含附加';
  return '先前帶入的工作台文字，請核對全文';
}

export function quotaSessionKey(uid, { modelKey, loraStrength, resolution, aspectRatio, customWidth, customHeight, referenceCount }) {
  return JSON.stringify([uid, modelKey, loraStrength, resolution, aspectRatio, customWidth, customHeight, referenceCount]);
}

export function videoBlocker({ ready, pending, busy, source, draft, referenceVideo, incomingGuest }, uploading) {
  if (!ready) return '正在讀取影片工作區，請稍候。';
  if (pending) return '先查詢原任務，確認結果後再生成。';
  if (busy) return '正在處理影片任務。';
  if (incomingGuest) return '請先決定是否帶入訪客設定。';
  if (uploading) return '正在讀取素材…';
  if (!source?.src) return '請先選擇或上傳來源圖片。';
  if (draft.modelKey === 'seedance25' && (source.width < 300 || source.height < 300)) return 'Seedance 來源圖片需至少 300 × 300 像素。';
  if (!draft.motion.trim()) return '請填寫動作描述。';
  if (draft.referenceVideo) {
    if (!supportsVideoReference(draft.modelKey) || !referenceVideo?.blob || referenceVideo.id !== draft.referenceVideo.id) {
      return '請重新上傳或移除參考影片。';
    }
    try { validateVideoReference(draft.referenceVideo, draft.modelKey); }
    catch (error) { return error.message; }
  }
  return '';
}
