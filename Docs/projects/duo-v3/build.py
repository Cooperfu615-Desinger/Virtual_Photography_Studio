"""重組 duo-sketch.html。在專案根目錄執行；只讀正式程式與圖片，不寫入 webapp。
版面樣式沿用已同意的場景建模草圖。"""
from concurrent.futures import ThreadPoolExecutor
import hashlib, base64, io, json, pathlib, subprocess, tempfile
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; root = here.parents[2]; web = root / 'webapp'
with tempfile.TemporaryDirectory() as tmp:
    print(subprocess.run(['node', str(here / 'bundle.mjs'), str(web), tmp], check=True, stdout=subprocess.PIPE, text=True).stdout.strip())
    tmp = pathlib.Path(tmp); code = (tmp / 'core.bundle.js').read_text(); files = json.loads((tmp / 'images.json').read_text()); effect = (tmp / 'effect.json').read_text()
CACHE = pathlib.Path(tempfile.gettempdir()) / 'vps-duo-sketch-images'; CACHE.mkdir(exist_ok=True)  # 圖沒變就不重壓
def embed(key, path):
    src = web / 'public' / path; size = 480 if key.startswith('locations') else 190 if key.startswith('wardrobe') else 240
    out = CACHE / hashlib.sha1(f'{path}|{size}|{src.stat().st_mtime_ns}'.encode()).hexdigest()
    if not out.exists():
        im = Image.open(src).convert('RGB'); im.thumbnail((size, size)); buf = io.BytesIO(); im.save(buf, 'AVIF', quality=45, speed=6); out.write_bytes(buf.getvalue())
    return 'data:image/avif;base64,' + base64.b64encode(out.read_bytes()).decode()
with ThreadPoolExecutor(4) as pool: images = dict(zip(files, pool.map(embed, files, files.values())))
page = (here.parent / 'scene-builder-v1' / 'template.html').read_text()
def swap(old, new):
    global page
    assert page.count(old) == 1, old; page = page.replace(old, new)
swap('<title>場景建模草圖</title>', '<title>雙人模式草圖</title>')
swap('<b>草圖第二版</b>：標「新」的是這次增加的內容。收藏、帶回與生成只示意。', '<b>雙人模式草圖</b>：標「新」的是建議增加的內容。Prompt 是真的，收藏與生成只示意。')
swap('</style>', (here / 'extra.css').read_text() + '</style>')
script = 'const EFFECT=' + effect + ';\n' + (here / 'figure.js').read_text() + (here / 'sketch.js').read_text()
for mark, text in (('/*IMG*/{}', json.dumps(images)), ('/*ENGINE*/', code), ('/*CODE*/', script)):
    swap(mark, text.replace('</script', '<\\/script'))
(here / 'duo-sketch.html').write_text(page)
print('images', len(images), 'KB', len(page.encode()) // 1024)
