import importlib.util
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).parents[1]
spec = importlib.util.spec_from_file_location("add_folkside", ROOT / "scripts/add_folkside.py")
add = importlib.util.module_from_spec(spec)
spec.loader.exec_module(add)

BODY = """### Brukernavn

https://Testbru.folk.ntnu.no/

### Studie

Marin teknikk

### Klasse

2029

### Mengde fagstoff

4

### Hva finnes på siden?

_No response_

### Er det din egen side?

Ja
"""


class AddTest(unittest.TestCase):
    def test_reads_the_form(self):
        item = add.entry(BODY)
        self.assertEqual((item["username"], item["study"], item["cohort"], item["rating"], item["description"]),
                         ("testbru", "MTMART", "29", 4, ""))
        self.assertIsNone(add.entry(BODY.replace("\n4\n", "\nVet ikke\n"))["rating"])

    def test_rejects_bad_values(self):
        for old, new in (("https://Testbru.folk.ntnu.no/", "a/../b"), ("https://Testbru.folk.ntnu.no/", "$(id)"),
                         ("https://Testbru.folk.ntnu.no/", "evil.org"), ("Marin teknikk", "Tull"),
                         ("\n4\n", "\n99\n"), ("2029", "snart")):
            with self.assertRaises(ValueError):
                add.entry(BODY.replace(old, new))

    def test_every_study_and_label_in_the_form_is_known(self):
        form = (ROOT / ".github/ISSUE_TEMPLATE/folkside.yml").read_text("utf-8")
        studies = re.findall(r"^        - (.+)$", form, re.M)
        self.assertEqual(set(studies), set(add.CODES) | add.PLAIN)
        for label in add.fields(BODY):
            self.assertIn(f"label: {label}\n", form)

    def test_known_names(self):
        self.assertTrue({"tormt", "perrur", "eivinhub"} <= add.known(ROOT / "data/diverse"))


if __name__ == "__main__":
    unittest.main()
