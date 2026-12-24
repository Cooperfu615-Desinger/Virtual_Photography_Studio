"""Build the approved photography style set in a fresh local directory."""
import argparse
import io
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from visual_atlas import LIMIT, ROOT, digest, encode, load, require

REVISED_ID = 'regional:攝影風格:橫浪修-群像留白秩序:2'
REVISED_SHA = '50030fb279a2aa734f4ec16457dac9ef11d6e4328ffa95a903772c07dc9b8934'


def build(source, revised, output):
    from PIL import Image

    catalog = load(ROOT / 'knowledge_base/catalog/Regional/攝影風格.json')['entries']
    original = load(source / 'index.json')
    rows = {row['id']: row for row in original['images']}
    require(original['model'] == 'Seedream 5.0 Pro', 'wrong source model')
    require(len(rows) == len(original['images']) == len(catalog) == 26 and
            rows.keys() == {item['id'] for item in catalog} and REVISED_ID in rows, 'style ID mismatch')
    output.mkdir(parents=True, exist_ok=True)
    require(not any(output.iterdir()), 'use a new, empty output directory')
    bundle = output / 'photography-v1'
    for tier in ('thumb', 'preview', 'hd'):
        (bundle / tier).mkdir(parents=True)

    def render(item):
        key = item['id']
        row = rows[key]
        require(row['model'].lower() == 'seedream 5.0 pro' and row['zh'] == item['zh']
                and row['catalogPrompt'] == item['en'], key)
        if key == REVISED_ID:
            path, sha, size = revised, REVISED_SHA, (1792, 2240)
        else:
            path, sha, size = source / row['file'], row['sha256'], (1024, 1280)
        raw = path.read_bytes()
        require(digest(raw) == sha, f'source hash {key}')
        with Image.open(io.BytesIO(raw)) as src:
            require(src.size == size and src.format == 'PNG', key)
            image = src.convert('RGB')
        image.info.clear()
        record = {}
        for tier, height, quality, fmt in [('thumb', 320, 78, 'WEBP'), ('preview', 640, 55, 'AVIF'),
                                           ('hd', size[1], 72, 'AVIF')]:
            data = encode(image, height, quality, fmt)
            if tier == 'hd' and len(data) > LIMIT:
                data = encode(image, height, 66, fmt)
            require(len(data) <= LIMIT, f'oversized {tier} {key}')
            with Image.open(io.BytesIO(data)) as result:
                result.load()
                require(result.format == fmt and result.size == (height * 4 // 5, height), key)
            filename = tier + '/' + digest(data)[:24] + '.' + fmt.lower()
            (bundle / filename).write_bytes(data)
            record[tier] = filename
        return key, record

    with ThreadPoolExecutor(max_workers=4) as pool:
        index = dict(pool.map(render, catalog))
    require(len(set(name for row in index.values() for name in row.values())) == 78, 'duplicate images')
    (output / 'styleImages.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='approved 1K batch directory with index.json')
    parser.add_argument('revised', type=Path, help='approved P25 2K PNG')
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    build(args.source, args.revised, args.output)
