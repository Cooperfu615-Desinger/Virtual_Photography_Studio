"""改完 template-main.html、main.js 或 main-core.js 後執行，重組 main-sketch.html。
引擎由 webapp 的 esbuild 打包；縮圖沿用 sections-sketch.html 與 accessories-sketch-v3.html 內嵌的那一份。"""
import json, pathlib, subprocess
here = pathlib.Path(__file__).parent.resolve()
def data(name):
    text = (here / name).read_text()
    start = text.index('const DATA=') + len('const DATA=')
    return json.JSONDecoder().raw_decode(text[start:])[0]
main, extra = data('sections-sketch.html'), data('accessories-sketch-v3.html')
pics = {}
for part in extra['c']:
    for item in part['tiles']:
        if item.get('img'): pics.setdefault(item['zh'], item['img'].split(',', 1)[1])
for part in 'ABCDE':
    for field in main[part]:
        for item in field['items']:
            if item.get('img') is not None: pics[item['id']] = main['img'][int(item['img'])]
core = subprocess.run([str(here / '../../../webapp/node_modules/.bin/esbuild'), str(here / 'main-core.js'), '--bundle', '--minify', '--charset=utf8', '--format=iife',
    '--global-name=WorkbenchCore', '--define:import.meta.env={}', '--log-level=error'], check=True, capture_output=True, text=True).stdout
safe = lambda text: text.replace('</script', '<\\/script')
page = (here / 'template-main.html').read_text()
for mark, text in {'/*CORE*/': safe(core) + ';window.WorkbenchCore=WorkbenchCore', '/*PIC*/': json.dumps(pics, ensure_ascii=False), '/*SW*/': json.dumps(main['sw'], ensure_ascii=False), '/*CODE*/': safe((here / 'main.js').read_text())}.items():
    page = page.replace(mark, text, 1)
(here / 'main-sketch.html').write_text(page)
print('main-sketch.html', round(len(page) / 1e6, 1), 'MB', len(pics), '張縮圖')
