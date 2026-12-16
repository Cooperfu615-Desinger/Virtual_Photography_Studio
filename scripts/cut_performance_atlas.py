"""Run with Python 3 + Pillow and PNG paths in A B C D order or --keys p1,p2 etc.."""
import argparse
import json
from math import isqrt
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "webapp"
LAYOUT = ROOT / "src/components/performanceAtlas.json"


def cuts(mask, n):
    """Find the whitest gutter near each nominal square boundary."""
    side = mask.width
    step = side // n
    result = [0]
    for i in range(1, n):
        center = round(side * i / n)
        candidates = range(center - step // 12, center + step // 12 + 1)

        def score(x):
            strip = mask.crop((x-1, 0, x+1, side))
            return strip.histogram()[255], abs(x-center)

        result.append(min(candidates, key=score))
    return result + [side]


def split(path, n, objects, count):
    remaining = count
    with Image.open(path) as source:
        if source.width != source.height or source.width < 256*n:
            raise ValueError(f"Expected high-resolution square sheet: {path}")
        image = source.convert("RGB")
    mask = image.convert("L").point(lambda v: 255 if v < 245 else 0)
    xs = cuts(mask, n)
    ys = cuts(mask.transpose(Image.Transpose.TRANSPOSE), n)
    for y, bottom in zip(ys, ys[1:]):
        for x, right in zip(xs, xs[1:]):
            if not remaining:
                return
            remaining -= 1
            box = x, y, right, bottom
            bounds = mask.crop(box).getbbox()
            if not bounds:
                raise ValueError(f"Empty cell {path} {box}")
            tile = image.crop(box)
            if objects:
                tile = tile.crop(bounds)
            else:
                tile = tile.crop((2, 2, tile.width-2, tile.height-2))
            size = 440 if objects else 512
            tile = ImageOps.contain(tile, (size, size), Image.Resampling.LANCZOS)
            canvas = Image.new("RGB", (512, 512), "white")
            canvas.paste(tile, ((512-tile.width)//2, (512-tile.height)//2))
            yield canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sheets", nargs="+", type=Path)
    parser.add_argument("--out", type=Path, default=ROOT / "public/performance-atlas")
    parser.add_argument("--keys", default="A,B,C,D", help="Comma-separated sheet IDs in input order")
    parser.add_argument("--layout", type=Path, default=LAYOUT)
    parser.add_argument("--correction", type=Path, help="Optional 2x2 hem and supine pose corrections")
    args = parser.parse_args()
    keys = args.keys.split(",")
    if len(keys) != len(args.sheets) or len(keys) != len(set(keys)):
        parser.error("Provide one unique key per sheet")
    layout = json.loads(args.layout.read_text(encoding="utf8"))
    tiles = {}
    for key, path in zip(keys, args.sheets):
        count = len(layout[key])
        objects = key == "C" or key.startswith("p")
        n = isqrt(count) if key in "ABCD" else (4 if objects else 3)
        if not key.isalnum() or not 0 < count <= n*n:
            raise ValueError(key)
        for i, tile in enumerate(split(path, n, objects, count), 1):
            tiles[f"{key}{i:02}.webp"] = tile
    if args.correction:
        targets = ["g1102.webp", "g1204.webp", "g304.webp", "g1203.webp"]
        if not set(targets).issubset(tiles):
            parser.error("Correction requires g11, g12 and g3 sheets")
        tiles.update(zip(targets, split(args.correction, 2, False, 4)))
    args.out.mkdir(parents=True, exist_ok=True)
    for name, tile in tiles.items():
        tile.save(args.out / name, quality=92, method=6)
    print(f"{len(tiles)} WebP files in {args.out}")


if __name__ == "__main__":
    main()
