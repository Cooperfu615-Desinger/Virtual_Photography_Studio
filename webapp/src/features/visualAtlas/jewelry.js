import pictures from '../../data/jewelryThumbnails.json' with {type:'json'};

export function jewelrySource(item,value,options,disabled,apply) {
  const items = options.filter(o => pictures[o.id]).map(o => ({
    ...o, image:'jewelry/'+pictures[o.id],code:pictures[o.id].split('.')[0]
  }));
  return {kind:'jewelry',value,none:'none',random:'random',disabled,apply,items,
    preview:items.find(o => o.id===item?.id), externalSelect:true};
}
