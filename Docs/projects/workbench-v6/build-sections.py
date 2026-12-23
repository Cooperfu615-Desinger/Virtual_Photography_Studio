"""改完 template-sections.html 或 sections.js 後執行，重組 sections-sketch.html。
真實選項與縮圖（DATA）沿用現有 sections-sketch.html 內的那一份。"""
import json, pathlib
here = pathlib.Path(__file__).parent
out = here / 'sections-sketch.html'
old = out.read_text()
start = old.index('const DATA=') + len('const DATA=')
_, end = json.JSONDecoder().raw_decode(old[start:])
data = old[start:start + end]
code = (here / 'sections.js').read_text().replace('function search(){}\n', '')
out.write_text((here / 'template-sections.html').read_text().replace('/*DATA*/', data).replace('/*CODE*/', code))
