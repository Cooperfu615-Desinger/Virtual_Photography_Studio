#!/usr/bin/env python3
"""把 data.json 與參考圖打包成單一 HTML：python3 build.py"""
import base64, json, pathlib

here = pathlib.Path(__file__).parent
atlas = here.parents[2] / 'webapp/public/visual-atlas/v2.0.0'
data = json.loads((here / 'data.json').read_text())
for place in data['places']:
    place['img'] = 'data:image/webp;base64,' + base64.b64encode((atlas / place['img']).read_bytes()).decode()
html = (here / 'template.html').read_text().replace('/*DATA*/null', json.dumps(data, ensure_ascii=False))
(here / 'scene-generate-sketch.html').write_text(html)
print(len(html), 'chars')
