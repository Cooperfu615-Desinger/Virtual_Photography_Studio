#!/usr/bin/env python3
"""重組 scene-action-sketch.html：python3 build.py（只讀 webapp，不寫入）"""
import base64, json, pathlib, subprocess, tempfile
here = pathlib.Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as tmp:
    print(subprocess.run(['node', str(here / 'bundle.mjs'), str(here.parents[2] / 'webapp'), tmp], check=True, capture_output=True, text=True).stdout.strip())
    code = (pathlib.Path(tmp) / 'engine.js').read_text()
    faces = {}
    for card_id, image in json.loads((pathlib.Path(tmp) / 'cards.json').read_text()):
        if not image: continue
        small = pathlib.Path(tmp) / (card_id + '.jpg')
        subprocess.run(['sips', '-Z', '150', '-s', 'format', 'jpeg', '-s', 'formatOptions', '60',
                        str(here.parents[2] / 'webapp/public' / image), '--out', str(small)], check=True, capture_output=True)
        faces[card_id] = 'data:image/jpeg;base64,' + base64.b64encode(small.read_bytes()).decode()
    code += ';const FACES=' + json.dumps(faces) + ';'
html = (here / 'template.html').read_text()
assert html.count('/*ENGINE*/') == 1
(here / 'scene-action-sketch.html').write_text(html.replace('/*ENGINE*/', code.replace('</script', '<\\/script')))
