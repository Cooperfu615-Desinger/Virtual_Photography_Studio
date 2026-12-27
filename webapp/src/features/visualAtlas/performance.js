import { angleLabel, headCards, referenceFor } from '../../lib/engine/headCards.js';
import { frameSign } from '../../lib/engine/performanceHead.js';
import atlas from '../../components/performanceAtlas.json' with { type:'json' };

const photos = new Map(Object.entries(atlas).flatMap(([sheet,keys]) =>
  keys.map((key,i) => [key,'performance-atlas/'+sheet+String(i+1).padStart(2,'0')+'.webp'])));

export function performanceImage(part,option) {
  const id = option?.id;
  if (part === 'expression') return photos.get(id+'/'+(option?.strength || 'natural'));
  return photos.get(id === 'gesture-v2-f01' ? id+'/'+(option.count || 'one') : id);
}

// Only the selected option inherits the role's hand settings. Keep the old
// sheet URL for fallback, including the two separate collar illustrations.
export function performancePicture(part, option, state) {
  const selected = option.id === state?.id;
  const variant = {};
  if (selected && option.id === 'gesture-v2-f01') variant.count = state.count;
  if (selected && option.id === 'gesture-v2-b05') {
    variant.cheekSide = state.cheekSide;
    if (state.cheekSide === 'palm') variant.zh = '掌心貼臉頰';
  }
  return { ...variant, image: performanceImage(part, { ...option, ...variant }) };
}

// These portraits are references. Only HeadStudio owns conversion and paired gaze changes.
export function headReferences(locks,context,model) {
  const sign = frameSign(locks,context?.action);
  return {
    kind:'head', value:referenceFor(model.state.head,model.rules.head.angles,sign),
    items:headCards.map(card => ({
      id:card.code, code:card.code, zh:card.zh || angleLabel(card.axis,card.pose(sign || -1)[card.axis]),
      group:card.zh ? '頭部與眼神搭配' : card.axis==='yaw' ? '水平轉頭' : '上下與側傾',
      image:'head-gaze/head-'+card.code+'.webp'
    }))
  };
}

export function partSource(part,model,catalog,apply) {
  const state = model.state[part];
  const managed = model.rules[part].reason;
  const reason = state.locked ? '已鎖定' :
    ['由動作決定','雙人互動已指定此部位'].includes(managed) ? managed : '';
  return {kind:part, value:state.id, none:'none', random:'random', reason,
    items:catalog[part].filter(o => performanceImage(part,o)).map(o => ({
      ...o, ...performancePicture(part, o, state)
    })),
    apply:id => apply({[part]:{id}})
  };
}
