import { SourceChoice } from '../features/visualAtlas/VisualAtlas.jsx';
import { jewelrySource } from '../features/visualAtlas/jewelry.js';

// The adjacent material/lock picker remains the sole dropdown owner.
export default function JewelryPreview({label,item,value,options,disabled,onSelect}) {
  const source = jewelrySource(item,value,options,disabled,onSelect);
  return <SourceChoice source={{...source,label:label || source.label}}/>;
}
