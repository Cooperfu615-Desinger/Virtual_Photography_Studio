export default function GenerationAccessNotice({ access, onKeys, onBeforeAccount }) {
  if (access.allowed) return null;
  const account = access.action === 'login' || access.action === 'account';
  return <div className="generation-access-notice" role="status">
    <span>{access.reason}</span>
    {access.action === 'keys' && onKeys && <button type="button" className="secondary" onClick={onKeys}>設定 API Keys</button>}
    {account && <button type="button" className="secondary" onClick={() => {
      onBeforeAccount?.();
      window.dispatchEvent(new Event('dll-account-open'));
    }}>{access.action === 'login' ? '前往登入' : '切換帳號'}</button>}
  </div>;
}
