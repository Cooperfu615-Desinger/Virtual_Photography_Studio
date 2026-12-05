export function formatDllPicGenerationMessage(result) {
  const images = result.images || [];
  const nsfwCount = images.filter((image) => image.hasNsfw).length;

  if (result.errors?.length > 0) {
    return images.length ? `已生成 ${images.length} 張圖像；${result.errors[0]}` : result.errors[0];
  }
  if (nsfwCount > 0) {
    return `已生成 ${images.length} 張圖像，其中 ${nsfwCount} 張被 Magnific 標記為安全風險`;
  }

  let details = '';
  const meta = result.meta;
  if (meta?.provider === 'comfyCloud') {
    const hasDimensions = Number.isInteger(meta.width) && meta.width > 0 && Number.isInteger(meta.height) && meta.height > 0;
    const size = hasDimensions
      ? `${meta.width} × ${meta.height}`
      : [meta.resolution?.toUpperCase(), meta.aspectRatio].filter(Boolean).join(' / ');
    if (size) details += `｜${size}`;
    if (meta.modelKey !== 'flux31Image' && meta.seed !== null && meta.seed !== undefined) details += `｜Seed ${meta.seed}`;
  }
  return `已生成 ${images.length} 張圖像${details}`;
}

export function getComfyGenerationNote(model, loraStrength = model.comfyModel === 'qwenImage21Lora' ? 0.7 : 1) {
  const start = '依序生成 1–2 張；';
  const end = '完成後請下載保存，圖像網址會到期。';
  if (model.comfyModel === 'seedream55') return `${start}支援透明背景及最多 10 張參考圖；參考圖按張另計費，直接使用目前 Prompt。${end}`;
  if (model.comfyModel === 'minimaxH3Image') {
    return `${start}支援八種比例與 4／8／16 MP，直接使用目前 Prompt；關閉擴寫，不使用參考圖。${end}`;
  }
  if (model.comfyModel === 'qwenImage21OmniLora') {
    return `${start}已套用 Omni LoRA（強度 ${loraStrength}），直接使用目前 Prompt。${end}`;
  }
  if (model.comfyModel === 'qwenImage21Lora') {
    return `${start}已套用 v1.3b LoRA（強度 ${loraStrength}），直接使用目前 Prompt。${end}`;
  }
  if (model.comfyModel === 'zImageTurboAsianMix') {
    return `${start}已套用 Asian Mix LoKr（強度 ${loraStrength}），直接使用目前 Prompt。${end}`;
  }
  if (model.comfyModel === 'zImageTurboRadiance') {
    return `${start}已套用 Radiance LoRA（強度 ${loraStrength}），直接使用目前 Prompt。${end}`;
  }
  if (model.comfyModel === 'mossImageSftInt8Lora1750') {
    return `${start}1K，依比例決定尺寸。已套用 MOSS LoRA 新版（1750），強度 0.8；自動加入 moss_xvstyle。${end}`;
  }
  if (['mossImageSftInt8', 'mossImageSftInt8Lora'].includes(model.comfyModel)) {
    const lora = model.comfyModel === 'mossImageSftInt8Lora' ? '已套用 MOSS LoRA（強度 0.7）' : '未套用 LoRA';
    return `${start}1K，依比例決定尺寸。${lora}，直接使用目前 Prompt。${end}`;
  }
  if (model.comfyModel === 'krea3') {
    return `${start}1K / 2K，合作夥伴節點另計耗額；同一 Seed 可能不會重現相同圖像。${end}`;
  }
  if (model.comfyModel === 'flux31Image') {
    return `${start}合作夥伴節點另計耗額；此模型無法使用 Seed 重現圖片，聯網參考為自動。${end}`;
  }
  if (model.comfyModel === 'krea2TurboNativeV5Lora') return `${start}已套用 Krea 2 NSFW V5 LoRA（強度 ${loraStrength}），直接使用目前 Prompt。${end}`;
  if (model.comfyModel === 'krea2TurboNative') {
    return `${start}1K，直接使用目前 Prompt。${end}`;
  }
  if (model.comfyModel?.startsWith('krea2')) {
    return `${start}1K，依比例生成。合作夥伴節點另計耗額。${end}`;
  }
  if (model.partnerPricing) {
    const settings = model.comfyModel === 'ideogram45'
      ? 'Medium 品質，Magic Prompt 關閉。'
      : 'Thinking 關閉，4:5 採自訂尺寸。';
    return `${start}依模型支援尺寸生成。${settings}合作夥伴節點另計耗額。${end}`;
  }
  return `${start}1K / 2K 為約 1 / 4 百萬像素，依比例決定尺寸。無 LoRA、無 Prompt 重寫。${end}`;
}
