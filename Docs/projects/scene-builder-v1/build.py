"""重組 scene-sketch.html。在專案根目錄執行；只讀正式程式與圖鑑，不寫入 webapp。
地點、參數與 Prompt 都來自現行 page3WorldScene.js，圖片縮小後嵌入。"""
import base64, io, json, pathlib, subprocess, tempfile
from PIL import Image
here = pathlib.Path(__file__).resolve().parent; root = here.parents[2]; web = root / 'webapp'
with tempfile.TemporaryDirectory() as tmp:
    out = subprocess.run(['node', str(here / 'bundle.mjs'), str(web), tmp], check=True, capture_output=True, text=True).stdout
    print(out.strip()); code = (pathlib.Path(tmp) / 'scene.bundle.js').read_text(); files = json.loads((pathlib.Path(tmp) / 'images.json').read_text())
def embed(path, width, quality):
    im = Image.open(web / 'public' / path).convert('RGB'); im.thumbnail((width, width))
    buf = io.BytesIO(); im.save(buf, 'AVIF', quality=quality, speed=5)
    return 'data:image/avif;base64,' + base64.b64encode(buf.getvalue()).decode()
images = {key: embed(path, 340 if key.startswith('regional:') else 560, 42) for key, path in files.items()}
page = (here / 'template.html').read_text()
for mark, text in (('/*IMG*/{}', json.dumps(images)), ('/*ENGINE*/', code), ('/*CODE*/', (here / 'scene.js').read_text())):
    assert page.count(mark) == 1, mark; page = page.replace(mark, text.replace('</script', '<\\/script'))
(here / 'scene-sketch.html').write_text(page)
print('images', len(images), 'KB', len(page.encode()) // 1024)
