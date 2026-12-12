import { compatibleModels } from '../lib/dllGenerationReview.js';
import { templateFor } from '../lib/dllPromptReview.js';
import { referenceInstructions } from '../lib/dllReferenceRoles.js';
import './dllGenerationReview.css';

const modes = { text: '純文字', edit: '編輯原圖', face: '僅參考臉部', ordered: '依圖片順序參考' };

export function RequestDetails({ info, context, roles, label }) {
  if (!info) return null;
  const instructions = referenceInstructions(roles);
  const appendix = [templateFor(context?.templateId)?.label, context?.customAppendix && '自訂備註'].filter(Boolean);
  return <div className="dll-request-details">
    <p>文字來源 · {label || '自訂'}{context?.writingVersion && ` 寫法 V${context.writingVersion}`}
      {context?.descriptionOnly && ' · 只取描述'}{context?.referencePerson && ' · 參考人物'}
      {appendix.length > 0 && ` · ${appendix.join('、')}`}</p>
    <p>請求模型 · {info.provider} / {info.model}{info.quality && ` · ${info.quality}`}</p>
    <p>{modes[info.inputMode]}{info.referenceCount > 0 && ` ${info.referenceCount} 張`} · {info.characters} 字元（去除頭尾空白，以 UTF-16 計）</p>
    {info.inputMode === 'face' && <p>伺服器會在原稿前加入臉部身分指令。</p>}
    {info.trigger && <p>伺服器會在原稿前加入 {info.trigger}。</p>}
    {instructions && <><p>送出時附加的圖片用途</p><pre>{instructions}</pre></>}
  </div>;
}

export default function DllGenerationReview({ review, draft, source, projection, toggle, onUseOriginal,
  incompatibleRatio, disabled }) {
  const { notes, info } = review;
  const { promptContext, aspectRatio, sourceLabel, referenceRoles } = draft;
  const compatible = incompatibleRatio ? compatibleModels(aspectRatio) : [];
  return <div className="dll-request-review">
    {promptContext?.referencePerson && onUseOriginal && <button type="button" className="dll-text-button"
      disabled={disabled} onClick={onUseOriginal}>改用工作台目前原文（含人物、不含附加）</button>}
    {notes.length > 0 && <div role="status">{notes.map(note => <p key={note}>{note}</p>)}</div>}
    {source?.canOmit && <label><input type="checkbox" checked={Boolean(projection.omitTemplate)}
      disabled={disabled} onChange={e => toggle('omitTemplate', e.target.checked)} />本次略過四張模板</label>}
    {source?.canDescribe && <>
      <label><input type="checkbox" checked={Boolean(projection.descriptionOnly)}
        disabled={disabled} onChange={e => toggle('descriptionOnly', e.target.checked)} />本次只取描述</label>
      <p>DLL 不執行 MJ 參數，也不會上傳文字裡的網址。勾選後會略過已辨認的 MJ 參數及開頭圖片網址。</p>
    </>}
    {compatible.length > 0 && <details><summary>支援 {aspectRatio} 的模型（{compatible.length}）</summary>
      <ul>{compatible.map(label => <li key={label}>{label}</li>)}</ul></details>}
    {info && <details>
      <summary>送出前核對 · {modes[info.inputMode]} · {info.characters} 字元</summary>
      <RequestDetails info={info} context={promptContext} roles={referenceRoles} label={sourceLabel} />
      <pre aria-label="本次 Prompt 預覽" tabIndex={0}>{draft.prompt}</pre>
    </details>}
  </div>;
}
