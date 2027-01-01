#!/usr/bin/env python3
"""由真實介面快照（snapshot/）、特殊穿搭目錄與 sketch.js 產生 outfit-interaction-sketch.html。"""
import base64, json, pathlib, re

here = pathlib.Path(__file__).parent
root = here.parents[2]
public = root / 'webapp/public'
snap = here / 'snapshot'

def inline_images(html):
    def sub(m):
        path = public / m.group(1)
        data = base64.b64encode(path.read_bytes()).decode()
        return f'src="data:image/{path.suffix[1:]};base64,{data}"'
    return re.sub(r'src="/Virtual_Photography_Studio/([^"]+)"', sub, html)

entries = json.loads((root / 'knowledge_base/catalog/Wardrobe/特殊穿搭-special-outfits.json').read_text())['entries']
text = {x['zh']: x['en'].replace('complete outfit: ', '') for x in entries}

# 草圖用的三套示例；配件字句是逐字取自原文。
outfits = [
    {'zh': '黑色背心豹紋單車褲機能造型', 'hat': 'black wide-brim felt hat', 'glasses': 'black rectangular sunglasses',
     'bags': [{'zh': '後背包', 'en': 'tan tactical backpack', 'type': 'backpack'}, {'zh': '斜背包', 'en': 'black crossbody sling bag', 'type': 'cross'}]},
    {'zh': '藍灰長外套蕾絲胸衣寬褲造型', 'glasses': 'round gold statement sunglasses', 'jacket': 'oversized blue-gray long coat worn open',
     'bags': [{'zh': '手提包', 'en': 'pale blue sticker-patch handbag', 'type': 'hand'}]},
    {'zh': '紅色亮面膠帶束帶造型', 'bags': []},
]
for o in outfits:
    o['en'] = text[o['zh']]
    for part in [o.get('hat'), o.get('glasses'), o.get('jacket'), *[b['en'] for b in o['bags']]]:
        assert not part or part in o['en'], (o['zh'], part)

data = {'outfits': outfits, 'actions': json.loads((snap / 'actions.json').read_text())}
js = (here / 'sketch.js').read_text().replace('/*DATA*/null', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
dialog = inline_images((snap / 'dialog.html').read_text())
actions = inline_images((snap / 'action.html').read_text())
html = f'''<!doctype html>
<html lang="zh-Hant" data-theme="light"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>特殊穿搭配件互動草圖</title>
<style>{(snap / 'app.css').read_text()}</style>
<style>{(here / 'sketch.css').read_text()}</style></head><body>
<div class="sk-bar"><b>草圖（未接產品）</b><span>示例造型</span><span id="sk-outfits"></span><span id="sk-pose"></span></div>
<div id="root">{dialog}</div>
<section class="sk-prompt" id="sk-prompt" aria-label="Prompt 預覽"></section>
<template id="sk-actions">{actions}</template>
<script>{js}</script></body></html>'''
(here / 'outfit-interaction-sketch.html').write_text(html)
print(len(html) // 1024, 'KB')
