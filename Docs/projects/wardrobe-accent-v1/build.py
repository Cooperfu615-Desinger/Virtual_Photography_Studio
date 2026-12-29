#!/usr/bin/env python3
"""由目錄 JSON 與 template.html 產生 embroidery-sketch.html。"""
import json, pathlib
here = pathlib.Path(__file__).parent
cat = here.parents[2] / 'knowledge_base/catalog/Wardrobe'

def items(name):
    data = json.loads((cat / f'{name}.json').read_text())
    return [x for x in (data.get('items') or data.get('entries')) if x['zh'] != '全無']

slot = lambda garments, patterns: {
    'garments': [{'zh': x['zh'], 'en': x['en']} for n in garments for x in items(n)],
    'patterns': [{'zh': x['zh'], 'en': x['en'], 'loc': (x.get('garmentStructure') or {}).get('location', 'all')} for x in items(patterns)],
}
data = {
    'outer': slot(['外套-outerwear'], '外套圖案-outerwear-surface-design'),
    'top': slot(['上身-tops'], '上身圖案-top-surface-design'),
    'bottom': slot(['褲裝-pants', '裙裝-skirts'], '下身圖案-bottom-surface-design'),
}
html = (here / 'template.html').read_text().replace('/*DATA*/null', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
(here / 'embroidery-sketch.html').write_text(html)
print({k: (len(v['garments']), len(v['patterns'])) for k, v in data.items()})
