import {useContext,useId} from 'react';
import {AtlasContext} from '../features/page1/atlasContext.js';
import InlineGallery from '../features/visualAtlas/InlineGallery.jsx';
import {Images} from 'lucide-react';
import './specifiedActionPicker.css';
const CATEGORIES = [
  { baseId: 'standing', label: '站姿' },
  { baseId: 'squatting', label: '蹲姿' },
  { baseId: 'sitting', label: '坐姿' },
  { baseId: 'kneeling', label: '跪姿' },
  { baseId: 'lying', label: '躺姿' },
  { baseId: 'none', label: '上身互動' },
];
const NONE_CARD = { id: 'none', zh: '全無', descriptionZh: '不寫任何姿勢。' };

function ActionImageSlot({ option, large = false }) {
  const image = option?.id.startsWith('specified-') ? (
    <img className="specified-action-image" alt="" decoding="async" loading="lazy"
      src={`${import.meta.env.BASE_URL}reference/specified-actions/${option.id}.webp`} />
  ) : null;
  return (
    <span className={`specified-action-slot${large ? ' specified-action-slot-large' : ''}${image ? '' : ' specified-action-slot-empty'}`} aria-hidden="true">
      {image || <Images size={20} />}
    </span>
  );
}

const isMenuChoice = option => Boolean(option?.meta?.tags?.includes('menu_choice'));


export default function SpecifiedActionPicker({control,value,disabled,disabledReason,onChange,onCopy}){
 const layout=useContext(AtlasContext);
 const uid=useId();
 const shown=control.options.find(o=>o.id===value&&o.id!=='none') || NONE_CARD;
 const items=control.options.filter(o=>o.id!=='none'&&!isMenuChoice(o)).map(o=>({...o,group:isMenuChoice(o)?'其他':CATEGORIES.find(c=>c.baseId===o.baseId)?.label}));
 return <InlineGallery layout={layout} id={uid} field={control.key} label="指定動作" copy={onCopy}
   source={{items,value:shown.id,legacy:shown,description:shown.descriptionZh,none:'none',random:'random',any:'any',disabled,reason:disabledReason,apply:onChange}}
   photo={item=><ActionImageSlot option={item}/>}/>;
}
