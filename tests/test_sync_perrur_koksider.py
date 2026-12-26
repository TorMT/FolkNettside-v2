import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location(
    "sync_perrur", Path(__file__).parents[1] / "scripts/sync_perrur_koksider.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)

ACTIVE = """const pages = [
  { id: 5, title: "Olaask", description: `To linjer med
      "sitat", rating: 3 og {klamme}].`, specialization: "Irrelevant", rating: 0, year: 27, },
  { id: 6, title: 'Haakoul', description: `Bra`, specialization: "Mattek", rating: 9, year: 26 }
]; let currentYear = 'all'; const x = { title: "Ikke" };"""
CLOSED = """const graveyardPages = [ { id: 101, title: "Erlesorl", description: `Borte`,
  specialization: "Prosess", rating: 9, year: 24, }, ];"""


class SyncTest(unittest.TestCase):
    def test_parses_both_lists_without_running_them(self):
        items = {i["username"]: i for i in sync.build(ACTIVE, CLOSED)}
        self.assertEqual(sorted(items), ["erlesorl", "haakoul", "olaask"])
        self.assertEqual(items["olaask"]["rating"], 0)
        self.assertTrue(all("description" not in item for item in items.values()))
        self.assertEqual(items["erlesorl"]["status"], "closed")
        self.assertEqual(items["haakoul"]["cohort"], "26")

    def test_rejects_unexpected_input(self):
        for bad in ("const other = [];", ACTIVE.replace("rating: 9", "rating: 90"),
                    ACTIVE.replace("'Haakoul'", "'../x'"), ACTIVE.replace("'Haakoul'", "'Olaask'"),
                    ACTIVE.split("];")[0]):
            with self.assertRaises(ValueError):
                sync.build(bad, CLOSED)

    def test_a_short_list_never_replaces_the_old_one(self):
        with self.assertRaises(ValueError):
            sync.guard([{}] * 33, [{}] * 12)
        with self.assertRaises(ValueError):
            sync.guard([], [])
        sync.guard([{}] * 33, [{}] * 34)


if __name__ == "__main__":
    unittest.main()
