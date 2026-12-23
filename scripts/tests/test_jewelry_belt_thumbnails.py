"""腰帶示意圖必須真的看得到腰帶，避免切圖分界偏移後只剩上半身。"""
import unittest
from pathlib import Path

try:
    from PIL import Image
except ImportError:  # CI 未安裝 Pillow 時略過，本機製圖環境會執行
    Image = None

FOLDER = Path(__file__).resolve().parents[2] / "webapp/public/jewelry"


def widest_dark_row(path):
    image = Image.open(path).convert("L")
    width, height = image.size
    data = image.tobytes()
    return max(sum(v < 110 for v in data[y * width:(y + 1) * width]) for y in range(height))


@unittest.skipIf(Image is None, "Pillow is not installed")
class BeltThumbnailTest(unittest.TestCase):
    def test_every_belt_picture_shows_the_belt(self):
        files = sorted(FOLDER.glob("belt-*.webp"))
        self.assertEqual(len(files), 10)
        for path in files:
            with self.subTest(path.name):
                self.assertGreater(widest_dark_row(path), 60)


if __name__ == "__main__":
    unittest.main()
