#!/usr/bin/env python3
"""產生 picker-sketch.html（仿現有穿搭面板，右區切換圖案）。圖案資料與示意圖取自 template.html。"""
import base64, json, pathlib
here = pathlib.Path(__file__).parent
repo = here.parents[2]
cat = repo / 'knowledge_base/catalog/Wardrobe'
atlas = repo / 'webapp/public/visual-atlas/v2.0.0'
index = json.loads((atlas / 'index.json').read_text())

def items(name):
    d = json.loads((cat / f'{name}.json').read_text())
    return [x for x in (d.get('items') or d.get('entries')) if x['zh'] != '全無']

def thumb(x):
    hit = [v for k, v in index.items() if k == x.get('id') or k.startswith(x.get('id', '?') + '/')]
    if not hit:
        return ''
    return 'data:image/webp;base64,' + base64.b64encode((atlas / hit[0]['thumb']).read_bytes()).decode()

def slot(garments, patterns):
    return {
        'garments': [{'zh': x['zh'], 'img': thumb(x)} for n in garments for x in items(n)],
        'patterns': [{'zh': x['zh'], 'loc': (x.get('garmentStructure') or {}).get('location', 'all')} for x in items(patterns)],
    }

data = {
    'outer': slot(['外套-outerwear'], '外套圖案-outerwear-surface-design'),
    'top': slot(['上身-tops'], '上身圖案-top-surface-design'),
    'bottom': slot(['褲裝-pants', '裙裝-skirts'], '下身圖案-bottom-surface-design'),
}
base = (here / 'template.html').read_text()
cut = lambda a, b: base[base.index(a):base.index(b)]
shared = cut('const E=(', 'const SLOT=') + cut('let uid=0;', 'const seen=') + cut('const FAMILY=', 'const state={family')
html = (here / 'picker-template.html').read_text()
html = html.replace('/*SHARED*/', shared).replace('/*DATA*/null', json.dumps(data, ensure_ascii=False))
(here / 'picker-sketch.html').write_text(html)
print({k: (len(v['garments']), sum(1 for g in v['garments'] if g['img'])) for k, v in data.items()})
