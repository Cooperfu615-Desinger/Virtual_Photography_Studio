import { RequestDetails } from './DllGenerationReview.jsx';
import { gifSizeLabel } from '../lib/openaiImage26.js';
import { getDllPicModelConfig, getDllPicLoraSelection } from '../lib/dllPicProClient.js';

export default function DllTaskDetails({ task }) {
  return <details className="dll-task-details"><summary>查看實際生成設定</summary>
    <RequestDetails label={task.snapshot.sourceLabel} context={task.snapshot.promptContext}
      info={task.snapshot.requestInfo} roles={task.snapshot.referenceRoles} />
    {task.images.map((img, index) => img.meta?.reportedModel || img.meta?.revisedPrompt
      ? <div key={index}>
        {img.meta.reportedModel && <p>第 {index + 1} 張服務回報模型 · {img.meta.reportedModel}</p>}
        {img.meta.revisedPrompt && <details><summary>第 {index + 1} 張服務改寫的 Prompt</summary><pre>{img.meta.revisedPrompt}</pre></details>}
      </div> : null)}
    <p>{task.snapshot.kind === 'upscale' ? `SeedVR2 · ${task.snapshot.scale} 倍 · 保留原圖` : `${task.snapshot.outputFormat === 'gif' ? `${gifSizeLabel(task.snapshot.gifSize)}（GIF）` : task.snapshot.modelKey === 'comfyMinimaxH3Image' ? `${task.snapshot.aspectRatio} · ${getDllPicModelConfig(task.snapshot.modelKey).resolutionLabels?.[task.snapshot.resolution] || task.snapshot.resolution}` : task.snapshot.resolution === 'auto' ? '自動尺寸' : task.snapshot.resolution === 'custom' ? `${task.snapshot.customWidth} × ${task.snapshot.customHeight}` : `${task.snapshot.aspectRatio} · ${task.snapshot.resolution}`} · ${task.snapshot.count} 張 · ${task.snapshot.workspace}`}</p>{task.snapshot.modelKey === 'comfySeedream55' && <p>背景 {task.snapshot.background} · 浮水印 {task.snapshot.watermark ? '開啟' : '關閉'} · 參考圖 {task.snapshot.requestInfo?.referenceCount ?? task.snapshot.referenceImages?.length ?? '未記錄'} 張 · Seed {task.snapshot.seed === '' ? '隨機' : task.snapshot.seed}</p>}{task.snapshot.thinkingMode && <p>思考模式 · {task.snapshot.thinkingMode}</p>}{task.snapshot.flux31Mode && <p>生成模式 · {task.snapshot.flux31Mode}</p>}{task.snapshot.complexity && <><p>{task.snapshot.imageMode === 'edit' ? '圖片編輯' : '文字生圖'} · 複雜度 {task.snapshot.complexity} · 格式 {task.snapshot.outputFormat?.toUpperCase()} · 背景 {task.snapshot.background} · 內容審核 {task.snapshot.moderation}</p>{['jpeg', 'webp'].includes(task.snapshot.outputFormat) && <p>壓縮品質 · {task.snapshot.outputCompression}</p>}{task.snapshot.outputFormat === 'gif' && <p>影格數 · {task.snapshot.frameCount} · 每格 {task.snapshot.frameDurationMs} ms</p>}</>}{task.snapshot.quality && <p>畫質 · {{ auto: '自動', low: '低', medium: '中', high: '高', xhigh: '超高', max: '最高' }[task.snapshot.quality]}</p>}{task.snapshot.loraStrength !== undefined && <p>{getDllPicLoraSelection(task.snapshot.modelKey).label || 'LoRA'} · 強度 {task.snapshot.loraStrength}</p>}<pre>{task.snapshot.prompt || '此筆為圖片放大或舊任務，沒有保存 Prompt'}</pre>{task.message && <p>{task.message}</p>}</details>;
}
