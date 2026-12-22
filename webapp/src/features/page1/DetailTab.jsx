import {useContext,useId} from 'react';
import {createPortal} from 'react-dom';
import {AtlasContext} from './atlasContext.js';

// Text-only controls share the rail without manufacturing a gallery or
// duplicating the original inputs and their conditional state.
export default function DetailTab({field,label}) {
  const layout=useContext(AtlasContext);
  const id=useId();
  if(!layout)return null;
  const active=layout.selected===id;
  return <>
    <span hidden id={id} data-detail-active={active} data-text-field={field}/>
    {layout.rail && createPortal(
      <button type="button" data-field={field} data-target={id} aria-pressed={active}
        onClick={()=>layout.select(id)}>{label}</button>,layout.rail)}
  </>;
}
