import { parseMidjourneyParameterTail } from './engine/midjourneyParameterTail.js';
import { appendPromptInstruction, PROMPT_APPENDICES } from './promptAppendices.js';

export const templateFor = id => PROMPT_APPENDICES.find(entry => entry.id === id);

export function promptContext(value = {}) {
  return {
    referencePerson: value.referencePerson === true,
    templateId: templateFor(value.templateId)?.id || '',
    customAppendix: value.customAppendix === true,
    writingVersion: typeof value.writingVersion === 'string' && /^\d+\.\d+$/.test(value.writingVersion) ? value.writingVersion : '',
    descriptionOnly: value.descriptionOnly === true,
  };
}

// Only operate on a known workbench source. Locate the exact template boundary
// from its transferred length, never use a regex to remove user prose or flags.
export function projectDllPrompt(source, version, options = {}) {
  const original = source?.writingTexts?.[version] ?? source?.value ?? '';
  const origin = source?.origin || {};
  const parsed = source?.id === 'ai' ? parseMidjourneyParameterTail(original) : null;
  const canDescribe = Boolean(parsed?.matched && parsed.content);
  const descriptionOnly = canDescribe && Boolean(options.descriptionOnly);
  const suffix = parsed?.matched ? ' ' + parsed.tail : '';
  const content = suffix ? original.slice(0, -suffix.length) : original;
  const template = templateFor(origin.templateId);
  const match = template && appendPromptInstruction('_', template.id, { referencePerson: origin.referencePerson }).slice(1);
  const end = content.length - (origin.customLength ? origin.customLength + 2 : 0);
  const canOmit = Boolean(match && end > match.length && content.slice(end - match.length, end) === match);
  const omit = canOmit && options.omitTemplate;
  const body = omit ? content.slice(0, end - match.length) + content.slice(end) : content;
  const text = descriptionOnly ? body.slice(parsed.imagePrefix ? parsed.imagePrefix.length + 1 : 0) : body + suffix;
  const context = promptContext({ ...origin, templateId: omit ? '' : template?.id,
    customAppendix: !!origin.customLength, writingVersion: source?.writingTexts?.[version] ? version : '', descriptionOnly });
  return { text, context, canDescribe, canOmit };
}

export function editedContext(value, context) {
  // Editing a transferred reference prompt does not attach a file. If the
  // dependency has been removed, the remaining free text is advisory only.
  return promptContext({ referencePerson: Boolean(context?.referencePerson && /attached reference image/i.test(value)) });
}

export function promptNotes({ prompt, promptContext: context, count, aspectRatio, resolution, outputFormat,
  customWidth, customHeight, requestInfo, referenceRoles }) {
  const notes = [];
  const template = templateFor(context.templateId);
  if (template || /\b(?:generate|create|return)\s+(?:four|4)\s+(?:(?:different|separate|9:16)\s+)*(?:photos?|photographs?|images?|variations?)\b|(?:生成|製作|輸出)\s*[4四]\s*張/i.test(prompt)) {
    notes.push(count === 4 ? '本次請求 4 張，模型未必會依序呈現四個機位。'
      : `文字要求 4 張，本次只會請求 ${count} 張。張數依設定送出。`);
  }
  const ratioMatch = template?.text.includes('9:16') ? '9:16'
    : prompt.match(/(?:--ar|aspect ratio|比例|generate 4 separate)\s*[：:]?\s*(\d+:\d+)/i)?.[1];
  const custom = resolution === 'custom';
  const ratio = custom ? `${customWidth} × ${customHeight}` : aspectRatio;
  const [w, h] = (ratioMatch || '').split(':').map(Number);
  if (ratioMatch && resolution !== 'auto' && outputFormat !== 'gif' && aspectRatio !== 'auto'
    && (custom ? w * customHeight !== h * customWidth : ratioMatch !== aspectRatio)) {
    notes.push(`文字指定 ${ratioMatch}，本次設定為 ${ratio}。請核對構圖。`);
  }
  if (!context.referencePerson && /attached reference image|附上(?:的)?參考圖|參考人物|依照附圖/i.test(prompt)
      && !['ordered', 'edit'].includes(requestInfo.inputMode)) {
    notes.push('文字提到參考圖，本次沒有傳送完整人物圖片。');
  }
  if (context.referencePerson && requestInfo.inputMode === 'ordered' && referenceRoles?.length
    && !referenceRoles.some(role => !role || role === 'subject')) {
    notes.push('參考人物原文以同一張圖指定人物與服裝。若要分開指定，請核對用途及原稿。');
  }
  if (requestInfo.inputMode === 'edit') notes.push('編輯時請分別列出要保留的細節與要更改的內容。');
  if (requestInfo.inputMode === 'ordered' && requestInfo.referenceCount > 1) notes.push('請核對各圖用途。調整圖片順序會同步更新用途編號，手寫編號須自行核對。');
  return notes;
}
