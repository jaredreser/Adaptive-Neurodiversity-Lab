"""Regression tests for the distinction between evidence and assumptions."""
import csv
import io
import unittest
from copy import deepcopy
from itertools import combinations

from tools.catalog import ROOT, read
from tools.ratings import matrix_csv, validate_ratings


class RatingChecks(unittest.TestCase):
    def setUp(self):
        self.profiles = [{"id": "P001", "name": "Example"}]
        self.attrs = [{"id": f"A00{i}"} for i in range(1, 5)]
        self.notes = [
            dict(id="E001-01", profile_id="P001", attribute_id="A001", fit="direct"),
            dict(id="E001-02", profile_id="P001", attribute_id="A002", fit="related"),
            dict(id="E002-01", profile_id="P002", attribute_id="A001", fit="direct"),
        ]
        self.signs = [dict(note_id="E001-01", direction="more")]
        self.rows = [
            dict(profile_id="P001", attribute_id=f"A00{i}", score=score, basis=basis,
                 hypothesis=hypothesis, rationale=f"Rationale for task {i}.", note_ids=ids)
            for i, (score, basis, hypothesis, ids) in enumerate([
                ("6", "R", "direction", "E001-01"),
                ("4", "I", "direction", "E001-01 E001-02"),
                ("5", "S", "reference", ""),
                ("3", "S", "selection", ""),
            ], 1)
        ]

    def validate(self):
        return validate_ratings(self.rows, self.signs, self.profiles, self.attrs, self.notes)

    def test_grid_and_blank_exclusions_stay_aligned_when_reordered(self):
        self.rows.reverse()
        grid = self.validate()
        for field, expected in (("score", ["6", "4", "5", "3"]), ("basis", list("RISS")),
                                ("research_only", ["6", "", "", ""])):
            raw = matrix_csv(self.profiles, self.attrs, grid, field)
            titles, row = list(csv.reader(io.StringIO(raw)))
            self.assertEqual(titles[2:], [a["id"] for a in self.attrs])
            self.assertEqual(row[2:], expected)

    def test_reject_missing_duplicate_or_unsafe_estimates(self):
        original = deepcopy(self.rows)
        for change in (dict(score="11"), dict(score="0"), dict(score="6.5"), dict(score=""),
                       dict(profile_id="P002"), dict(attribute_id="A099"), dict(basis="?"),
                       dict(rationale=original[1]["rationale"]), dict(rationale="=1+1")):
            with self.subTest(change=change):
                self.rows = deepcopy(original)
                self.rows[0].update(change)
                with self.assertRaises(ValueError):
                    self.validate()
        for invalid in (original[:3], original + original[:1]):
            self.rows = invalid
            with self.assertRaises(ValueError):
                self.validate()

    def test_support_requires_same_measure_profile_fit_and_direction(self):
        for field, replacement in (("attribute_id", "A002"), ("profile_id", "P002"), ("fit", "related")):
            original = self.notes[0][field]
            self.notes[0][field] = replacement
            with self.assertRaises(ValueError):
                self.validate()
            self.notes[0][field] = original
        self.rows[0]["score"] = "4"
        with self.assertRaises(ValueError):
            self.validate()
        self.signs[0]["direction"] = "less"
        self.validate()
        self.signs.append(dict(note_id="E002-01", direction="less"))
        with self.assertRaises(ValueError):
            self.validate()

    def test_reference_selection_and_links_are_explicit(self):
        original = deepcopy(self.rows)
        for i, change in ((0, dict(hypothesis="reference", score="5")),
                          (1, dict(note_ids="")), (1, dict(note_ids="E002-01")),
                          (1, dict(note_ids="E001-02 E001-02")), (1, dict(hypothesis="selection")),
                          (2, dict(score="4")), (2, dict(note_ids="E001-02")),
                          (3, dict(score="5")), (3, dict(hypothesis="unknown"))):
            with self.subTest(i=i, change=change):
                self.rows = deepcopy(original)
                self.rows[i].update(change)
                with self.assertRaises(ValueError):
                    self.validate()

    def test_every_public_matrix_cell_agrees_with_the_long_file(self):
        def data(name):
            return read(ROOT / "data" / (name + ".csv"))
        tables = [{r["profile_id"]: r for r in data(name)}
                  for name in ("matrix", "basis", "research_only")]
        rows = data("ratings")
        self.assertEqual(len(rows), 3600)
        for r in rows:
            p, a = r["profile_id"], r["attribute_id"]
            score, basis = r["score"], r["basis"]
            self.assertEqual([t[p][a] for t in tables], [score, basis, score if basis == "R" else ""])

    def test_pair_coverage_counts_overlaps_without_imputing_missing_cells(self):
        estimates = read(ROOT / "data" / "ratings.csv")
        pairs = read(ROOT / "data" / "pair_coverage.csv")
        profiles = sorted({r["profile_id"] for r in estimates})
        self.assertEqual([(r["profile_1_id"], r["profile_2_id"]) for r in pairs],
                         list(combinations(profiles, 2)))
        fields = {
            "both_r": lambda r: r["basis"] == "R",
            "both_r_or_i": lambda r: r["basis"] in {"R", "I"},
            "both_direction": lambda r: r["hypothesis"] == "direction",
            "both_reference": lambda r: r["score"] == "5",
        }
        for field, keep in fields.items():
            keys = {p: {r["attribute_id"] for r in estimates if r["profile_id"] == p and keep(r)}
                    for p in profiles}
            for entry in pairs:
                x, y = entry["profile_1_id"], entry["profile_2_id"]
                ids = keys[x] & keys[y]
                self.assertEqual(int(entry[field]), len(ids))
                if field == "both_r":
                    self.assertEqual(entry["both_r_attribute_ids"].split(), sorted(ids))
                    self.assertTrue(entry["research_view"].endswith(
                        f"#/ratings?profile={x}&with={y}&pairs=only"))


if __name__ == "__main__":
    unittest.main()
