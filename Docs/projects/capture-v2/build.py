"""重組 capture-sketch.html。在專案根目錄執行；只讀正式程式與圖片，不寫入 webapp。
版面樣式沿用已同意的場景建模草圖。"""
import base64, io, json, pathlib, subprocess, tempfile
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; root = here.parents[2]; web = root / 'webapp'
with tempfile.TemporaryDirectory() as tmp:
    print(subprocess.run(['node', str(here / 'bundle.mjs'), str(web), tmp], check=True, stdout=subprocess.PIPE, text=True).stdout.strip())
    code = (pathlib.Path(tmp) / 'core.bundle.js').read_text(); files = json.loads((pathlib.Path(tmp) / 'images.json').read_text())
def embed(key, path):
    im = Image.open(web / 'public' / path).convert('RGB'); person = key.startswith('character-')
    im.thumbnail((180, 240) if person else (560, 560)); buf = io.BytesIO(); im.save(buf, 'AVIF', quality=45, speed=5)
    return 'data:image/avif;base64,' + base64.b64encode(buf.getvalue()).decode()
images = {key: embed(key, path) for key, path in files.items()}
page = (here.parent / 'scene-builder-v1' / 'template.html').read_text()
def swap(old, new):
    global page
    assert page.count(old) == 1, old; page = page.replace(old, new)
swap('<title>場景建模草圖</title>', '<title>觀察式抓拍草圖</title>')
swap('<b>草圖第二版</b>：標「新」的是這次增加的內容。收藏、帶回與生成只示意。', '<b>觀察式抓拍草圖</b>：標「新」的是建議增加的內容。Prompt 是真的，收藏與生成只示意。')
swap('</style>', (here / 'extra.css').read_text() + '</style>')
for mark, text in (('/*IMG*/{}', json.dumps(images)), ('/*ENGINE*/', code), ('/*CODE*/', (here / 'sketch.js').read_text())):
    swap(mark, text.replace('</script', '<\\/script'))
(here / 'capture-sketch.html').write_text(page)
print('images', len(images), 'KB', len(page.encode()) // 1024)
