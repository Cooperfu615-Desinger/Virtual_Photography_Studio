import unittest
from scripts.check_public_assets import MAX_PUBLIC_BYTES, MAX_SINGLE_FILE_BYTES, budget_status


class PublicBudgetTest(unittest.TestCase):
    def test_thresholds(self):
        limit = 64 * 1024 * 1024
        self.assertEqual(MAX_PUBLIC_BYTES, limit)
        self.assertEqual(MAX_SINGLE_FILE_BYTES, 512 * 1024)
        high = (limit * 9 + 9) // 10
        for size, expected in [(limit * 3 // 4 - 1, 'normal'), (limit * 3 // 4, 'warning'),
                               (high - 1, 'warning'), (high, 'high'),
                               (limit, 'high'), (limit + 1, 'over')]:
            self.assertEqual(budget_status(size), expected)
