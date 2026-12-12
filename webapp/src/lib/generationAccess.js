// Saved Cards sync is a separate permission. A signed-in user may generate
// through a managed provider even when Favorites is local-only.
export function resolveGenerationAccess({ uid, owner, usesServerProxy, hasApiKey, canGenerate, localAcceptance }) {
  const allow = { allowed: true, reason: '', action: null };
  if (localAcceptance) return allow;
  if (owner !== undefined && owner !== (uid || 'anonymous')) {
    return { allowed: false, reason: '正在切換帳號，請稍候。', action: 'wait' };
  }
  if (!usesServerProxy) return hasApiKey ? allow
    : { allowed: false, reason: '請在 API Keys 設定這個模型的金鑰。', action: 'keys' };
  if (!uid) return { allowed: false, reason: '請先在設定中登入，再使用代管生成。', action: 'login' };
  if (canGenerate === null) return { allowed: false, reason: '正在確認生成權限。', action: 'wait' };
  if (canGenerate === false) return { allowed: false, reason: '這個帳號沒有代管生成權限，請在設定中切換帳號。', action: 'account' };
  // Older backends check permissions only when an operation is requested.
  return allow;
}

export async function checkGenerationAccess(uid, session) {
  try {
    const current = await session();
    if (current.uid !== uid) return false;
    const result = await current.call('comfyCloudQuota', { action: 'access' });
    return typeof result?.canGenerate === 'boolean' ? result.canGenerate : undefined;
  } catch (error) {
    if (['functions/permission-denied', 'functions/unauthenticated'].includes(error?.code)) return false;
    return undefined;
  }
}
