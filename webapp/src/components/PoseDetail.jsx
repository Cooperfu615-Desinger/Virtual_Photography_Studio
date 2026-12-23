import { useState } from 'react';
import { Chips, Picture } from './SectionEditor.jsx';
import { gazeTargets, headPair, headPose, lookAt, performanceOf, tunePart } from '../features/page1/sectionEditor.js';
import { fieldsFor } from '../lib/engine/performanceCatalog.js';
import { swapPerformance } from '../lib/engine/performanceState.js';
import { axes, axesZh, frameSign, quick } from '../lib/engine/performanceHead.js';
import { angleLabel } from '../lib/engine/headCards.js';
import { directions } from '../lib/engine/headGaze.js';
import { pairs } from '../lib/engine/performanceGaze.js';
import { alternative, personFields, readStudio, resolveStudio, stageFields } from '../lib/engine/duoStudio.js';

const COLORS = ['color', 'accent', 'liquid'];
const PAIR_LOOKS = [
  ['相視而笑', 'smile', 'laugh', 'other', 'other'],
  ['說話與聆聽', 'speak', 'smile', 'other', 'other'],
  ['只有人物 1 看鏡頭', 'smile', 'grin', 'camera', 'other'],
  ['各自望向畫外', 'serious', 'serious', 'away', 'away'],
  ['一起笑看鏡頭', 'grin', 'laugh', 'camera', 'camera'],
];
const first = { id: '', zh: '未指定' };
const patchStudio = (updateLocks, patch) => updateLocks(previous => ({ ...previous, duoStudio: readStudio({ ...previous.duoStudio, ...patch }) }));

export function StudioChips({ fields, skip, studio, updateLocks }) {
  return Object.entries(fields).filter(([key]) => key !== skip).map(([key, [label, options]]) => <Chips key={key} label={label} value={studio[key] || ''}
    options={[key === 'lead' ? { id: '', zh: '人物 1（預設）' } : first, ...Object.entries(options).map(([id, [zh]]) => ({ id, zh }))]} onPick={id => patchStudio(updateLocks, { [key]: id })}/>);
}

function DuoDetail({ locks, updateLocks }) {
  const studio = readStudio(locks.duoStudio) || {}, result = resolveStudio(studio);
  const set = patch => patchStudio(updateLocks, patch);
  return <>
    <div className="acc-actions">
      <button type="button" onClick={() => set({ lead: studio.lead === 'B' ? 'A' : 'B' })}>交換互動角色</button>
      <button type="button" onClick={() => set({ position: ({ left: 'right', right: 'left', front: 'behind', behind: 'front' })[studio.position] || 'left' })}>交換畫面位置</button>
    </div>
    <StudioChips fields={stageFields} skip="action" studio={studio} updateLocks={updateLocks}/>
    <details><summary>兩人的神情、視線、頭部與手部</summary>
      <div className="acc-chips">{PAIR_LOOKS.map(([label, faceA, faceB, gazeA, gazeB]) => <button type="button" key={label} onClick={() => set({ faceA, faceB, gazeA, gazeB })}>{label}</button>)}
        <button type="button" onClick={() => set(Object.fromEntries(['faceA', 'faceB'].map(key => [key, alternative(Object.keys(personFields[key][1]), studio[key])])))}>換一組神情</button></div>
      <StudioChips fields={personFields} studio={studio} updateLocks={updateLocks}/>
    </details>
    {result.paused.length > 0 && <p className="acc-note" role="status">目前暫停並保留：{result.paused.join('、')}</p>}
    {Object.keys(studio).length > 0 && <div className="acc-actions"><button type="button" onClick={() => updateLocks({ duoStudio: undefined })}>解除雙人互動與構圖</button></div>}
  </>;
}

export default function PoseDetail({ row, context, updateLocks }) {
  const [screen, setScreen] = useState(false);
  if (row.id === 'duoAction') return <DuoDetail locks={context.locks} updateLocks={updateLocks}/>;
  if (!row.part) return null;
  const part = row.part, { model } = performanceOf(context);
  const { state, item, rules, notes } = model, own = state[part], off = row.locked;
  const sign = frameSign(context.locks, context.action), scale = screen && sign ? sign : 1;
  const tune = patch => updateLocks(tunePart(context, patch));
  const sides = sign ? <Chips label="左右依" options={[{ id: 'person', zh: '人物' }, { id: 'screen', zh: '畫面' }]} value={screen ? 'screen' : 'person'} onPick={id => setScreen(id === 'screen')}/>
    : <p className="acc-muted">機位還沒確定，左右依人物自己的左右。</p>;
  if (part === 'head') {
    const angles = rules.head.angles;
    const disabled = off || row.state === 'random';
    return <>{sides}
      {Object.entries(axes).map(([axis, steps]) => {
        const factor = axis === 'pitch' ? 1 : scale, now = (angles?.[axis] || 0) * factor;
        return <label key={axis} className="acc-field"><h5>{axesZh[axis]}：{angleLabel(axis, now)}</h5>
          <input type="range" min="0" max={steps.length - 1} value={steps.indexOf(now)} disabled={disabled} aria-valuetext={axesZh[axis] + angleLabel(axis, now)}
            onChange={event => tune(headPose(context, axis, steps[event.target.value] * factor))}/></label>;
      })}
      <div className="acc-actions"><button type="button" disabled={off} onClick={() => tune({ head: { id: quick[0].id, studio: true } })}>回正</button></div>
      <details><summary>快速頭部姿態 {quick.length} 種</summary><div className="acc-chips">{quick.map(pose => <button type="button" key={pose.id} disabled={off} aria-pressed={own.id === pose.id && !own.reference}
        onClick={() => tune({ head: { id: pose.id, studio: true } })}>{pose.zh}</button>)}</div></details>
      <details><summary>頭部加眼神搭配 {pairs.length} 組</summary><div className="acc-chips">{pairs.map(pair => <button type="button" key={pair.zh} disabled={off && state.gaze.locked}
        onClick={() => tune(headPair(context, pair))}>{pair.zh}</button>)}</div></details>
      {notes.head && <p className="acc-muted">{notes.head}</p>}</>;
  }
  if (part === 'gaze') {
    const mirrored = directions.map((entry, index) => ({ id: (scale < 0 && [7, 8].includes(index) ? directions[15 - index] : entry).id, zh: entry.zh }));
    const targets = gazeTargets(context);
    const look = id => updateLocks(lookAt(context, id));
    return <>{sides}
      <Chips label="視線方向" options={mirrored} value={own.id} disabled={off} onPick={look}/>
      {targets.length > 0 && <Chips label="看向特定目標" options={targets} value={own.id} disabled={off} onPick={look}/>}
      {own.moodId && <div className="acc-actions"><button type="button" disabled={off} onClick={() => tune({ gaze: { moodId: null } })}>眼神氛圍改自然決定</button></div>}
      {notes.gaze && <p className="acc-muted">{notes.gaze}</p>}</>;
  }
  if (row.state === 'random' || row.state === 'off') return null;
  const fields = Object.entries(fieldsFor(part, item[part], own));
  const swap = ['gesture', 'prop'].includes(part) && swapPerformance(state, rules);
  return <>
    {fields.map(([key, [label, options]]) => key === 'strength' && part === 'expression'
      ? <div key={key} className="acc-field" role="group" aria-label={label}><h5>{label}</h5><div className="acc-tiles acc-levels">{options.map(([zh, value]) =>
        <button type="button" className="acc-tile" key={value} disabled={off} aria-pressed={(own.strength || 'natural') === value} onClick={() => tune({ expression: { strength: value } })}>
          <Picture item={{ ...item.expression, image: undefined, atlasVariant: value }}/>{zh}</button>)}</div></div>
      : <Chips key={key} label={label} value={own[key] || ''} disabled={off} options={[{ id: '', zh: '原款' }, ...options.map(([zh, id]) => ({ id, zh }))]}
        swatch={option => COLORS.includes(key) && option.id ? option.id === 'cream' ? 'cornsilk' : option.id : ''} onPick={id => tune({ [part]: { [key]: id } })}/>)}
    {(fields.length > 0 || swap) && <div className="acc-actions">
      {fields.length > 0 && <button type="button" disabled={off} onClick={() => tune({ [part]: { id: own.id } })}>恢復原款</button>}
      {swap && <button type="button" onClick={() => tune(swap)}>交換左右手</button>}</div>}
    {notes[part] && <p className="acc-muted">{notes[part]}</p>}
  </>;
}
