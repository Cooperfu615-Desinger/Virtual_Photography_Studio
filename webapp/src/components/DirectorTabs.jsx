export default function DirectorTabs({ mobile, panel, show, count, pending, busy }) {
  const tabs = {
    ...(mobile ? { settings: '生成設定' } : {}),
    history: '影片紀錄' + (pending ? ' ●' : count ? ' (' + count + ')' : ''),
    director: busy ? '分析中…' : mobile ? '✦ AI 助手' : '✦ AI 導演助手',
  };
  return <div className={mobile ? 'video-mobile-nav' : 'director-tabs video-tabs'} role="group" aria-label="影片工作區面板">
    {(mobile ? ['settings','director','history'] : ['history','director']).map(key =>
      <button key={key} type="button" aria-controls={'video-' + key}
        aria-pressed={panel === key || (!mobile && panel === 'settings' && key === 'history')}
        onClick={() => show(key)}>{tabs[key]}</button>)}
  </div>;
}
