"""Validate the proposed task ratings and generate the public matrices."""
import csv
from collections import Counter
from io import StringIO
from itertools import combinations

SITE = "https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/ratings"
FIELDS = "profile_id attribute_id score basis hypothesis rationale note_ids".split()
CODES = ("R", "I", "S")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def validate_ratings(rows, directions, profiles, attributes, notes):
    """Keep source fit, reported direction and speculative magnitude separate."""
    expected = {(p["id"], a["id"]) for p in profiles for a in attributes}
    papers = {s["id"]: s for s in notes}
    signs = {}
    for item in directions:
        key = item.get("note_id")
        require(list(item) == ["note_id", "direction"] and key in papers and
                papers[key]["fit"] == "direct" and key not in signs and
                item["direction"] in {"more", "less"}, f"Invalid direct study direction {key}")
        signs[key] = item["direction"]

    grid, reasons, used = {}, set(), set()
    for r in rows:
        pair = r.get("profile_id"), r.get("attribute_id")
        require(list(r) == FIELDS and all(v is not None and v.strip() == v and
                not any(c in v for c in "\r\n|\t") and not v.startswith(("=", "+", "-", "@"))
                for v in r.values()), f"Malformed rating {pair}")
        require(pair in expected and pair not in grid, f"Repeated or unknown rating {pair}")
        require(r["score"] in {str(i) for i in range(1, 11)}, f"Invalid score for {pair}")
        score, basis, kind = int(r["score"]), r["basis"], r["hypothesis"]
        require(basis in CODES and kind in {"direction", "reference", "selection"},
                f"Unknown rating code for {pair}")
        require((score == 5) == (kind == "reference") and
                (kind != "selection" or basis == "S") and (basis != "R" or kind == "direction"),
                f"Check the reference or selection assumption for {pair}")
        reason = r["rationale"].casefold()
        require(reason and reason not in reasons, f"Missing or repeated rationale for {pair}")
        reasons.add(reason)
        ids = r["note_ids"].split()
        require(bool(ids) == (basis != "S") and len(set(ids)) == len(ids) and
                " ".join(ids) == r["note_ids"], f"Check study links for {pair}")
        for key in ids:
            study = papers.get(key)
            require(study and study["profile_id"] == pair[0], f"Wrong source {key} for {pair}")
            if basis == "R":
                require(study["attribute_id"] == pair[1] and
                        signs.get(key) == ("more" if score > 5 else "less"),
                        f"Check the direct match and direction of {key} for {pair}")
                used.add(key)
        grid[pair] = r
    require(grid.keys() == expected, f"Missing ratings for {sorted(expected - grid.keys())[:5]}")
    require(used == signs.keys(), f"Unused direction entries {sorted(signs.keys() - used)}")
    return grid


def matrix_csv(profiles, attributes, grid, field):
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(["profile_id", "profile", *(a["id"] for a in attributes)])
    for p in profiles:
        row = [grid[p["id"], a["id"]] for a in attributes]
        if field == "research_only":
            values = [r["score"] if r["basis"] == "R" else "" for r in row]
        else:
            values = [r[field] for r in row]
        writer.writerow([p["id"], p["name"], *values])
    return out.getvalue()


def pair_coverage(profiles, attributes, grid):
    """Describe overlap in source coverage. Different comparisons can share an ID."""
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(["profile_1_id", "profile_1", "profile_2_id", "profile_2",
                     "both_r", "both_r_or_i", "both_direction", "both_reference",
                     "both_r_attribute_ids", "research_view"])
    overlap, indirect = Counter(), Counter()
    for p, q in combinations(profiles, 2):
        x, y = p["id"], q["id"]
        shared, with_indirect, directional, reference = [], 0, 0, 0
        for a in attributes:
            left, right = grid[x, a["id"]], grid[y, a["id"]]
            if left["basis"] == right["basis"] == "R":
                shared.append(a["id"])
            if "S" not in (left["basis"], right["basis"]):
                with_indirect += 1
            directional += left["hypothesis"] == right["hypothesis"] == "direction"
            reference += left["hypothesis"] == right["hypothesis"] == "reference"
        overlap[len(shared)] += 1
        indirect[with_indirect] += 1
        writer.writerow([x, p["name"], y, q["name"], len(shared), with_indirect,
                         directional, reference, " ".join(shared),
                         f"{SITE}?profile={x}&with={y}&pairs=only"])
    return out.getvalue(), overlap, indirect


def rating_views(rows, directions, ps, attrs, notes):
    grid = validate_ratings(rows, directions, ps, attrs, notes)
    coverage, overlap, indirect = pair_coverage(ps, attrs, grid)
    pairs = sum(overlap.values())
    counts = Counter(r["basis"] for r in rows)
    kinds = Counter(r["hypothesis"] for r in rows)
    direct = [r for r in rows if r["basis"] == "R"]
    n_profiles = len({r["profile_id"] for r in direct})
    n_attrs = len({r["attribute_id"] for r in direct})
    domains = {a["domain"]: [] for a in attrs}
    for a in attrs:
        domains[a["domain"]].append(a)
    lines = [
        "# Profile ratings", "",
        f"[Interactive matrix]({SITE}?domain=all&scope=all) · [Research only]({SITE}?domain=all) · "
        "[Methods](PROJECT_CONTEXT.md#numerical-ratings) · [Study notes](EVIDENCE.md)", "",
        f"Each of the {len(grid):,} cells is an AI-assisted prediction for a particular task or scenario. "
        "Studies can support a direction. **Every number is a judgment**, including entries marked R. "
        "The estimates have not had independent expert review. They cannot diagnose or predict a person.", "",
        "| Code | Basis | Cells | How to read it |", "|---|---|---:|---|",
        f"| R | Research-supported direction | {counts['R']:,} | A study closely matches the profile and measure. "
        "Read the task and limits before generalizing. |",
        f"| I | Indirect estimate | {counts['I']:,} | Speculative extrapolation from a different or mixed result. |",
        f"| S | Speculative judgment | {counts['S']:,} | A proposed pattern or a feature of the chosen scenario. |", "",
        "**The 1–10 scale is ordinal.** Higher means more of the named attribute. "
        "For example, more alarm responses can help detect dangers and also cause false alarms. "
        f"A 5 predicts similar performance for the stated comparison. All {kinds['reference']:,} such predictions "
        f"are speculative. Another {kinds['selection']:,} entries describe how an example was selected. "
        "Neither type provides independent evidence for a trait.", "",
        f"R covers {n_profiles} profiles and {n_attrs} attributes, drawing on "
        f"[{len(directions)} selected study notes](data/directions.csv). Other studies can disagree. "
        "The research-only export leaves all indirect and speculative cells blank. Keep blanks missing. "
        "Do not total scores or treat different studies as a head-to-head comparison.", "",
        "[Scores, rationales and study IDs](data/ratings.csv) · [Numerical matrix](data/matrix.csv) · "
        "[Matching basis codes](data/basis.csv) · [Research-only matrix](data/research_only.csv) · "
        "[Excel workbook, December 2026](data/ratings-2026-12.xlsx)", "",
        "## What can we compare?", "",
        f"Of {pairs:,} possible profile pairs, **{pairs - overlap[0]:,} share at least one attribute "
        f"with an R on each side**. The largest overlap is {max(overlap)} of {len(attrs)}. "
        "The populations, tasks and comparisons can still differ. "
        f"Including indirect estimates gives {pairs - indirect[0]:,} pairs at least one shared attribute. "
        "Any extra coverage comes from speculative predictions.", "",
        "| Attributes with R on both sides | Profile pairs |", "|---:|---:|",
        *(f"| {n} | {overlap[n]:,} |" for n in range(max(overlap) + 1)), "",
        "[Coverage by pair](data/pair_coverage.csv) lists shared attribute IDs and links to each paired view. "
        "The counts describe how much research the catalog includes. "
        "They cannot establish how similar two profiles are.", "",
        "## Tables by domain", "",
        "Choose a domain below. Each profile name opens its 72 predictions. "
        "Select a score on the site for the reasoning, task and any linked papers.", "",
        "| Domain | R | I | S |", "|---|---:|---:|---:|",
    ]
    for name, members in domains.items():
        section = name.lower().replace(" ", "-")
        count = Counter(grid[p["id"], a["id"]]["basis"] for p in ps for a in members)
        lines.append(f"| [{name}](#{section}) | " + " | ".join(str(count[k]) for k in CODES) + " |")
    for name, members in domains.items():
        lines += ["", f"## {name}", "",
                  "| Profile | " + " | ".join(f"{a['id']} {a['name']}" for a in members) + " |",
                  "|---|" + "---:|" * len(members)]
        for p in ps:
            label = f"[{p['id']} {p['name']}]({SITE}?profile={p['id']}&scope=all)"
            row = [grid[p["id"], a["id"]] for a in members]
            lines.append(f"| {label} | " + " | ".join(r["score"] + r["basis"] for r in row) + " |")
    print(f"Checked {len(grid):,} ratings and {len(directions)} direct study directions. "
          + ", ".join(f"{counts[k]:,} {k}" for k in CODES) + ".")
    return {
        "RATINGS.md": "\n".join(lines) + "\n",
        "data/matrix.csv": matrix_csv(ps, attrs, grid, "score"),
        "data/basis.csv": matrix_csv(ps, attrs, grid, "basis"),
        "data/research_only.csv": matrix_csv(ps, attrs, grid, "research_only"),
        "data/pair_coverage.csv": coverage,
    }
