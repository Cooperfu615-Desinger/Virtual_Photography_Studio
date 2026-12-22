import {useEffect, useRef, useState} from 'react';

// Keep the decoded thumbnail visible until the requested tier actually loads.
// A short dwell prevents a fast scroll or a category switch from queuing previews.
function Progressive({small, upgrades, fallback, ...props}) {
  const ref = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState('');
  const [failed, setFailed] = useState(false);
  const low = small[attempt];
  const key = upgrades.join('\n');
  useEffect(() => {
    const element = ref.current;
    if (!element || !key || !low || ready || failed) return;
    const candidates = key.split('\n');
    let timer, image;
    function stop() {
      clearTimeout(timer);
      if (image) {
        image.onload = image.onerror = null;
        image.removeAttribute('src');
        image = null;
      }
    }
    function load(i = 0) {
      if (!candidates[i]) return;
      image = new Image();
      image.decoding = 'async';
      image.fetchPriority = 'low';
      image.onload = () => setReady(candidates[i]);
      image.onerror = () => load(i + 1);
      image.src = candidates[i];
    }
    const observer = new IntersectionObserver(([entry]) => {
      stop();
      if (entry.isIntersecting) timer = setTimeout(load, 220);
    });
    observer.observe(element);
    return () => { observer.disconnect(); stop(); };
  }, [low, key, ready, failed]);
  // If even the legacy thumbnail fails, try the higher tiers directly.
  const src = ready || low || upgrades[attempt - small.length];
  if (!src) return <span>{fallback}</span>;
  return <img {...props} ref={ref} loading="lazy" decoding="async" src={src}
    onError={() => {
      if (ready) { setReady(''); setFailed(true); }
      else setAttempt(i => i + 1);
    }} />;
}

export default function TieredImage({small, upgrades = [], ...props}) {
  return <Progressive key={[...small,'',...upgrades].join('\n')}
    small={small} upgrades={upgrades} {...props}/>;
}
