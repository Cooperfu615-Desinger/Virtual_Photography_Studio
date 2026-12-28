"""從 Phase 2C 的三份選片頁與原圖重建核准的 59 款道具，輸出至全新目錄。"""
import argparse
import base64
import io
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from visual_atlas import ROOT, digest, encode, require, unique

BATCHES = (
    ('2C1', 'VPS-Phase-2C-1-Props-12.html', 12),
    ('2C2', 'VPS-Phase-2C-2-Props-47.html', 47),
    ('2C2-R2', 'VPS-Phase-2C-2-R2-L11-C04.html', 2),
)
RETAKES = {'L11', 'C04'}
# 依代碼排序，每行為「代碼 正式ID 選版 原始PNG的SHA256」，含末尾換行。
APPROVED_SHA = '47ed8a5e80a7b838762bb3a5009783963c1d9ece3135d22c79f6049d59366258'
TIERS = (
    ('thumb', 256, 'WEBP', 84, 10),
    ('preview', 512, 'AVIF', 68, 35),
    ('hd', 1024, 'AVIF', 76, 180),
)


def approved(source):
    catalog = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
        import {getLockControls} from './webapp/src/lib/engine.js';
        import {catalogFor} from './webapp/src/lib/engine/performanceCatalog.js';
        const rows = catalogFor(getLockControls()).prop.filter(o => o.code);
        console.log(JSON.stringify(rows.map(({code,id,zh}) => [code,id,zh])));
    """], cwd=ROOT))
    owners = {code: (key, zh) for code, key, zh in catalog}
    require(len(owners) == len(catalog) == len({row[1] for row in catalog}) == 59, '正式道具清單不符')
    selected = {}
    for version, filename, count in BATCHES:
        html = (source / filename).read_bytes()
        data = re.search(rb'<script type="application/json" id="data">(.*?)</script>', html, re.S)
        require(data, f'{filename} 缺少選片資料')
        rows = json.loads(data[1], object_pairs_hook=unique)
        codes = {row['code'] for row in rows}
        require(len(rows) == len(codes) == count, f'{filename} 筆數不符或代碼重複')
        if version == '2C2-R2':
            require(codes == RETAKES, '重拍項目不符')
        for row in rows:
            code = row['code']
            require(owners.get(code) == (row['id'], row['zh']), f'{code} 正式 ID 或名稱不符')
            if version == '2C2' and code in RETAKES:
                continue
            require(code not in selected, f'{code} 重複選版')
            raw = (source / version / 'originals' / (code + '.png')).read_bytes()
            require(row['src'] == 'data:image/png;base64,' + base64.b64encode(raw).decode('ascii')
                    and digest(raw) == row['result']['sha256'], f'{code} 原圖不符')
            selected[code] = (version, raw)
    require(selected.keys() == owners.keys(), '選版與正式代碼不符')
    manifest = ''.join(f'{code} {owners[code][0]} {version} {digest(raw)}\n'
                       for code, (version, raw) in sorted(selected.items()))
    require(digest(manifest.encode()) == APPROVED_SHA, '核准原圖或選版不符')
    return {key: selected[code][1] for code, key, _ in catalog}


def render(key, raw, bundle):
    from PIL import Image

    with Image.open(io.BytesIO(raw)) as src:
        require(src.format == 'PNG' and src.size == (1024, 1024), f'{key} 原圖格式或尺寸不符')
        image = src.convert('RGB')
    image.info.clear()
    row = {}
    for tier, size, fmt, quality, target in TIERS:
        for q in range(quality, quality - 21, -2):
            data = encode(image, size, q, fmt)
            if len(data) <= target * 1024:
                break
        else:
            raise ValueError(f'{key} {tier} 超過 {target} KiB')
        with Image.open(io.BytesIO(data)) as result:
            result.load()
            require(result.format == fmt and result.size == (size, size), f'{key} {tier} 編碼不符')
        row[tier] = f'{tier}/{digest(data)[:24]}.{fmt.lower()}'
        with (bundle / row[tier]).open('xb') as output:
            output.write(data)
    return key, row


def build(source, output):
    require(not output.exists() or not any(output.iterdir()), '請指定空的輸出目錄')
    images = approved(source)
    bundle = output / 'prop-v1'
    for tier, *_ in TIERS:
        (bundle / tier).mkdir(parents=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        index = dict(pool.map(lambda key: render(key, images[key], bundle), images))
    with (output / 'propImages.json').open('x', encoding='utf8') as file:
        json.dump(index, file, ensure_ascii=False, indent=2)
        file.write('\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='選片 HTML 和 2C1、2C2、2C2-R2 原圖資料夾的共同上層')
    parser.add_argument('output', type=Path, help='空目錄，將建立 prop-v1/ 與 propImages.json')
    args = parser.parse_args()
    build(args.source, args.output)
