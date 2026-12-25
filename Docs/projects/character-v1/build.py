"""重組 character-sketch.html。在專案根目錄執行；只讀正式程式與圖片，不寫入 webapp。"""
import base64, io, json, pathlib, subprocess, tempfile
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; web = here.parents[2] / 'webapp'
with tempfile.TemporaryDirectory() as tmp:
    print(subprocess.run(['node', str(here / 'bundle.mjs'), str(web), tmp], check=True, stdout=subprocess.PIPE, text=True).stdout.strip())
    tmp = pathlib.Path(tmp); code = (tmp / 'core.bundle.js').read_text(); data = (tmp / 'data.json').read_text(); files = json.loads((tmp / 'images.json').read_text())
def embed(key, path):
    im = Image.open(web / 'public' / path).convert('RGB'); size = 560 if key.startswith('character-') else 200 if key.startswith('character:') else 176
    im.thumbnail((size, size)); buf = io.BytesIO(); im.save(buf, 'AVIF', quality=48, speed=6)
    return 'data:image/avif;base64,' + base64.b64encode(buf.getvalue()).decode()
images = {k: embed(k, v) for k, v in files.items()}
page = (here.parent / 'scene-builder-v1' / 'template.html').read_text()
def swap(old, new):
    global page
    assert page.count(old) == 1, old; page = page.replace(old, new)
swap('<title>場景建模草圖</title>', '<title>角色建模草圖</title>')
swap('<b>草圖第二版</b>：標「新」的是這次增加的內容。收藏、帶回與生成只示意。', '<b>角色建模草圖</b>：標「新」的是建議增加的內容。Prompt 是真的；收藏、帶回與生成只示意。')
swap('</style>', (here / 'extra.css').read_text() + '</style>')
script = 'const DATA=' + data + ';\n' + (here / 'sketch.js').read_text()
for mark, text in (('/*IMG*/{}', json.dumps(images)), ('/*ENGINE*/', code), ('/*CODE*/', script)):
    swap(mark, text.replace('</script', '<\\/script'))
(here / 'character-sketch.html').write_text(page)
print('images', len(images), 'KB', len(page.encode()) // 1024)
