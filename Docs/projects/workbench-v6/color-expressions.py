"""把草圖的表情與眼神縮圖換成圖鑑的彩色版（表情含細微／自然／明顯三張），寫回 sections-sketch.html。"""
import base64, io, json, pathlib
from PIL import Image
here = pathlib.Path(__file__).parent
atlas = here.parents[2] / 'webapp/public/visual-atlas/v2.0.0'
index = json.loads((atlas / 'index.json').read_text())
out = here / 'sections-sketch.html'
page = out.read_text()
start = page.index('const DATA=') + len('const DATA=')
data, end = json.JSONDecoder().raw_decode(page[start:])

def enc(key):
    im = Image.open(atlas / index[key]['preview']).convert('RGB')
    im.thumbnail((168, 168) if im.width >= im.height * .8 else (150, 210))
    b = io.BytesIO(); im.save(b, 'AVIF', quality=45, speed=6)
    return base64.b64encode(b.getvalue()).decode()

def add(key):
    data['img'].append(enc(key)); return len(data['img']) - 1

fields = {f['key']: f for f in data['B']}
used = [i.get('img') for s in 'ABCDE' for f in data[s] for i in f['items']]
for i in fields['expression']['items']:
    data['img'][i['img']] = enc(i['id'] + '/natural')
    if 'imgs' not in i:
        i['imgs'] = {'subtle': add(i['id'] + '/subtle'), 'natural': i['img'], 'pronounced': add(i['id'] + '/pronounced')}
for i in fields['gaze']['items']:
    assert used.count(i['img']) == 1, i['id']
    data['img'][i['img']] = enc(i['id'])
assert all(used.count(i['img']) == 1 for i in fields['expression']['items'])
text = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
out.write_text(page[:start] + text + page[start + end:])
print('表情', len(fields['expression']['items']), '款，眼神', len(fields['gaze']['items']), '款，共', len(data['img']), '張圖')
