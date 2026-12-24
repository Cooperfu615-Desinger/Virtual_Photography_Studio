// Keep the chooser lightweight. Read the full image only for the chosen task.
export function videoImageChoices({ ready, owner, tasks }, uid) {
  if (!ready || owner !== (uid || 'anonymous')) return [];
  return [...tasks].reverse().flatMap(task => {
    if (task.owner !== owner) return [];
    return task.images.flatMap((image, index) => {
      if (image.deleted || ['image/gif', 'image/svg+xml'].includes(image.mimeType)) return [];
      const label = task.snapshot.kind === 'upscale' ? `放大版本 · ${task.snapshot.scale} 倍` : task.snapshot.sourceLabel || '生成圖片';
      return [{ task, index, key: `${task.id}:${index}`, label: `${label} · 第 ${index + 1} 張`, src: image.src }];
    });
  });
}

export async function readVideoImage(choice, workspace) {
  const { task, index } = choice;
  const original = await workspace.readTask(task);
  const current = workspace.getSnapshot();
  if (!current.ready || current.owner !== task.owner || original?.owner !== task.owner || !current.tasks.some(item => item.id === task.id)) {
    throw new Error('帳號或圖片紀錄已變更，請重新選圖。');
  }
  const image = original.images[index];
  if (!image?.src || ['image/gif', 'image/svg+xml'].includes(image.mimeType)) {
    throw new Error('無法讀取這張圖片，請選擇其他成果或上傳圖片。');
  }
  // Avoid copying the prompt, task snapshot and other images into video storage.
  return { src: image.src, width: image.width, height: image.height, name: choice.label, origin: 'DLL_PIC Pro', index: index + 1 };
}
