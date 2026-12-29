import { useId } from 'react';
import { patternSlug } from './patternInfo.js';

// Schematic drawings that tell the patterns apart; they are not sample images.
const TOP = 'M22 6l10 6 10-6 14 10-6 14-6-3v31H20V27l-6 3-6-14z';
const TROUSERS = 'M20 8h24l4 48H36l-4-30-4 30H16z';

function Embroidery({ name, bottom }) {
  const place = name.split('-')[0];
  if (place === 'sleeve') return <path d="M9 17l9-6 2 10-6 8zM55 17l-9-6-2 10 6 8z"/>;
  if (place === 'back') return <circle cx="32" cy="27" r="10"/>;
  if (place === 'chest') return <circle cx="39" cy="22" r="5"/>;
  if (place === 'side') return <path d="M42 10h6l4 45h-6z"/>;
  return bottom ? <path d="M17 46h13v9H16zM34 46h13l1 9H35z"/> : <path d="M20 47h24v11H20z"/>;
}

function Motif({ zh }) {
  const color = /黑白/.test(zh) ? '#1d1d1f' : /紅黑/.test(zh) ? '#c1121f' : /粉彩/.test(zh) ? '#e58fb1'
    : /卡通|可愛|怪奇|漫畫/.test(zh) ? '#e8890c' : '#5f3dc4';
  if (/骷髏/.test(zh)) return <g><g fill={color}><circle cy="-1" r="5"/><path d="M-3 2h6v4h-6z"/></g><g fill="#fff"><circle cx="-2" cy="-1" r="1.5"/><circle cx="2" cy="-1" r="1.5"/></g></g>;
  if (/貼紙/.test(zh)) return <g><rect x="-6" y="-5" width="8" height="8" rx="2" transform="rotate(-15)" fill={color}/><circle cx="3" cy="3" r="4" fill="#2b8a9e"/></g>;
  if (/噴漆/.test(zh)) return <g fill={color}><circle r="3.5"/><circle cx="5" cy="-3" r="1.5"/><circle cx="-5" cy="3" r="1.2"/><circle cx="-4" cy="-4" r="1.8"/></g>;
  if (/標語|海報/.test(zh)) return <path fill={color} d="M-7-5h14v3h-14zM-5 0h10v2h-10zM-7 4h14v2h-14z"/>;
  if (/可愛/.test(zh)) return <path fill={color} d="M0 5C-9-1-4-9 0-3C4-9 9-1 0 5z"/>;
  if (/怪/.test(zh)) return <g><circle r="6" fill={color}/><circle cy="-1" r="2.6" fill="#fff"/><circle cy="-1" r="1.2" fill="#000"/></g>;
  if (/漫畫/.test(zh)) return <path fill={color} d="M-7-5h14v8H0l-4 4v-4h-3z"/>;
  if (/卡通|粉彩/.test(zh)) return <g><circle r="6" fill={color}/><g fill="#fff"><circle cx="-2" cy="-1.5" r="1"/><circle cx="2" cy="-1.5" r="1"/></g><path d="M-3 2q3 2.5 6 0" stroke="#fff" fill="none"/></g>;
  return <path fill={color} d="M0-6L1.8-1.8 6-1.5 2.8 1.6 3.8 6 0 3.5-3.8 6-2.8 1.6-6-1.5-1.8-1.8z"/>;
}

function Print({ item, bottom }) {
  const { zh } = item;
  if (/條紋/.test(zh)) {
    const width = /粗/.test(zh) ? 5 : 2, step = /粗/.test(zh) ? 11 : 6, upright = /直/.test(zh);
    const lines = [];
    for (let at = 4; at < 60; at += step) lines.push(<rect key={at} x={upright ? at : 0} y={upright ? 0 : at} width={upright ? width : 64} height={upright ? 64 : width}/>);
    return <g fill="#3a3a3c">{lines}</g>;
  }
  if (/^胸前/.test(zh)) return <g transform={`translate(32 ${bottom ? 24 : 30}) scale(1.5)`}><Motif zh={zh}/></g>;
  const marks = [];
  for (let y = 12, row = 0; y < 60; y += 13, row += 1) for (let x = 14 + row % 2 * 6; x < 58; x += 13) {
    marks.push(<g key={x + '-' + y} transform={`translate(${x} ${y}) scale(.7)`}><Motif zh={zh}/></g>);
  }
  return marks;
}

export function PatternIcon({ kind, item }) {
  const clip = useId();
  const bottom = kind === 'bottom', shape = bottom ? TROUSERS : TOP, name = patternSlug(item);
  return <svg className="pat-icon" viewBox="0 0 64 64" aria-hidden="true">
    <clipPath id={clip}><path d={shape}/></clipPath>
    <path d={shape} fill={name.startsWith('back-') ? '#8e8e93' : '#d1d1d6'}/>
    {name ? <g fill="#d6336c"><Embroidery name={name} bottom={bottom}/></g>
      : item && <g clipPath={`url(#${clip})`}><Print item={item} bottom={bottom}/></g>}
  </svg>;
}
