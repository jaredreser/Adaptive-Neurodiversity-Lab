"""Validate the catalog, regenerate GitHub views and check an optional original CSV."""
import argparse
import csv
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

if __package__:
    from .ratings import rating_views
else:
    from ratings import rating_views

ROOT = Path(__file__).resolve().parents[1]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def load(name, prefix, count, original):
    rows = read(ROOT / "data" / (name + ".csv"))
    expected = {f"{prefix}{i:03d}" for i in range(1, count + 1)}
    require(len(rows) == count and {r["id"] for r in rows} == expected,
            f"Expected {count} unique {name} IDs")
    require(len({r["name"].casefold() for r in rows}) == count, f"Duplicate {name} name")
    for r in rows:
        require(None not in r and all(v and v.strip() == v and "|" not in v and "\n" not in v
                                      for v in r.values()), f"Malformed field in {r['id']}")
        expected_origin = "original" if int(r["id"][1:]) <= original else "added"
        require(r["origin"] == expected_origin, f"Wrong origin for {r['id']}")
    return sorted(rows, key=lambda r: r["id"])


def groups(rows, field):
    return {v: [r for r in rows if r[field] == v] for v in dict.fromkeys(r[field] for r in rows)}


def anchor(label):
    return label.lower().replace(",", "").replace(" ", "-")


def render(ps, attrs, interpretations):
    lookup = {a["id"]: a for a in attrs}
    collections = groups(ps, "group")
    domains = groups(attrs, "domain")
    require(len(domains) == 12 and all(len(group) == 6 for group in domains.values()),
            "Expected 12 domains of six attributes")
    require(len(collections) == 7, "Expected seven navigation groups")
    lines = ["# 50 profiles", "",
             "[Overview](README.md) · [72 attributes](ATTRIBUTES.md) · [Ratings](RATINGS.md) · [Study notes](EVIDENCE.md) · [CSV](data/profiles.csv)", "",
             "Select a group to explore a comparison. Each question is a proposal for investigation. "
             "Background links introduce the topic and may cover a narrower population. "
             "The linked attributes are starting points for a test. They carry no implied score.", "",
             "P001–P023 retain the original names. P024–P050 extend the catalog. "
             "Rows can overlap. A person may match several descriptions or move between states.", "",
             "Each [working interpretation](data/interpretations.csv) draws on selected papers. "
             "These AI-assisted readings have not had independent expert review. Check the linked sources "
             "and the limitations in [Study notes](EVIDENCE.md). The suggested tests are proposals.", ""]
    lines.extend(f"- [{name}](#{anchor(name)}) ({len(rows)})" for name, rows in collections.items())
    for name, rows in collections.items():
        lines += ["", "## " + name, ""]
        for p in rows:
            ids = p["focus_attributes"].split()
            require(2 <= len(ids) <= 3 and len(set(ids)) == len(ids) and set(ids) <= lookup.keys(),
                    f"Check focus attributes for {p['id']}")
            url = urlsplit(p["background_url"])
            require(url.scheme == "https" and url.hostname, f"Check reference for {p['id']}")
            links = []
            for key in ids:
                a = lookup[key]
                links.append(f"[{key} {a['name']}](ATTRIBUTES.md#{anchor(a['domain'])})")
            reading, citations = interpretations[p["id"]]
            lines += [f"### {p['id']} · {p['name']}", "",
                      f"**{p['kind']}.** {p['scope']} [Background]({p['background_url']})", "",
                      f"*{p['research_question']}*", "", " · ".join(links), "",
                      "**Working interpretation**", "", reading["interpretation"], "",
                      " · ".join(f"[{s['first_author']} ({s['year']})]({s['source_url']})"
                                 for s in citations), "",
                      "**How to test this**", "", reading["next_test"], ""]
    profiles = "\n".join(lines).rstrip() + "\n"
    lines = ["# 72 attributes", "",
             "[Overview](README.md) · [50 profiles](PROFILES.md) · [Ratings](RATINGS.md) · [Study notes](EVIDENCE.md) · [CSV](data/attributes.csv)", "",
             "A001–A048 preserve the original definitions and examples. A049–A072 add four domains. "
             "Higher means more of the named property. A high error count, longer delay or bigger performance cost "
             "can mean **less** of a skill. Specify the scoring direction before collecting data.", "",
             "These are task sketches for comparing hypotheses. A validated instrument, appropriate accommodations "
             "and an explicit reference population would be needed for assessment.", ""]
    for name, rows in domains.items():
        lines.append(f"- [{rows[0]['id']}–{rows[-1]['id']} · {name}](#{anchor(name)})")
    for name, rows in domains.items():
        lines += ["", "## " + name, "", "| Attribute | What varies | Example task |", "|---|---|---|"]
        for a in rows:
            lines.append(f"| {a['id']} **{a['name']}** | {a['definition']} | {a['example_task']} |")
    index = ["| Group | Count | Profiles |", "|---|---:|---|"]
    for name, rows in collections.items():
        names = ", ".join(r["name"] for r in rows)
        index.append(f"| [{name}](PROFILES.md#{anchor(name)}) | {len(rows)} | {names} |")
    index += ["", "## 72 attributes", "",
              "Each domain contains six attributes. Select a domain for definitions and example tasks.", "",
              "| Domain | Attributes |", "|---|---|"]
    for name, rows in domains.items():
        names = ", ".join(r["name"] for r in rows)
        index.append(f"| [{name}](ATTRIBUTES.md#{anchor(name)}) | {names} |")
    start, end = "<!-- index -->", "<!-- end index -->"
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    require(readme.count(start) == readme.count(end) == 1 and readme.index(start) < readme.index(end),
            "Missing README index markers")
    front = readme.split(start)[0] + start + "\n\n" + "\n".join(index)
    readme = front + "\n\n" + end + readme.split(end)[1]
    return {"PROFILES.md": profiles, "ATTRIBUTES.md": "\n".join(lines) + "\n", "README.md": readme}


def validate_evidence(notes, ps, attrs):
    """Validate literature links independently of proposed measures or any ratings."""
    fields = "id profile_id attribute_id fit design finding limitation first_author year title source_url".split()
    designs = {"Group comparison", "Association study", "Experiment", "Meta-analysis", "Review",
               "Systematic review", "Longitudinal study", "Diary study", "Practice study"}
    profile_ids = {p["id"] for p in ps}
    attribute_ids = {a["id"] for a in attrs}
    seen, citations, links = set(), {}, set()
    for n in notes:
        key = n.get("id")
        require(list(n) == fields and all(v and v == v.strip() and not re.search(r"[\r\n|]", v)
                                          and v[0] not in "=+-@" for v in n.values()),
                f"Malformed evidence row {key}")
        pid, aid = n["profile_id"], n["attribute_id"]
        require(pid in profile_ids and aid in attribute_ids, f"Unknown profile or attribute in {key}")
        require(re.fullmatch("E" + pid[1:] + r"-[0-9]{2,}", key) and key not in seen,
                f"Duplicate or invalid study note ID {key}")
        seen.add(key)
        require(n["fit"] in {"direct", "related"} and n["design"] in designs,
                f"Check evidence fit and design in {key}")
        require(re.fullmatch(r"(19|20)\d{2}", n["year"]), f"Check publication year in {key}")
        url = n["source_url"]
        require(re.fullmatch(r"https://(pubmed\.ncbi\.nlm\.nih\.gov/\d+/|"
                             r"pmc\.ncbi\.nlm\.nih\.gov/articles/PMC\d+/|doi\.org/10\.\d{4,9}/\S+)", url),
                f"Expected a canonical PubMed, PMC or DOI source in {key}")
        citation = n["first_author"], n["year"], n["title"], n["design"]
        require(citations.setdefault(url, citation) == citation, f"Inconsistent source details for {key}")
        link = pid, aid, url
        require(link not in links, f"Repeated study for {pid} and {aid} in {key}")
        links.add(link)
    require(notes, "No study notes")
    return len(citations), len({(p, a) for p, a, _ in links})


def validate_questions(questions, notes, ps):
    proposed = {(p["id"], a) for p in ps for a in p["focus_attributes"].split()}
    covered = {(s["profile_id"], s["attribute_id"]) for s in notes}
    remaining = proposed - covered
    for q in questions:
        require(list(q) == ["id", "profile_id", "attribute_id", "reason", "test"] and
                all(v and v == v.strip() and not re.search(r"[\r\n|]", v) and v[0] not in "=+-@"
                    for v in q.values()),
                "Malformed open question")
        key = (q["profile_id"], q["attribute_id"])
        require(key in remaining and q["id"] == "G" + key[0][1:] + "-" + key[1][1:],
                f"Duplicate, mismatched or already covered open question {key}")
        remaining.remove(key)
    require(not remaining, f"Add a test or study note for the uncovered proposals {sorted(remaining)}")


def validate_interpretations(ps, notes):
    """Keep each synthesis traceable to its profile's study notes."""
    source = {n["id"]: n for n in notes}
    expected = {p["id"] for p in ps}
    result = {}
    for r in read(ROOT / "data" / "interpretations.csv"):
        require(list(r) == ["profile_id", "note_ids", "interpretation", "next_test"] and
                all(v and v == v.strip() and not re.search(r"[\r\n|]", v) and v[0] not in "=+-@"
                    for v in r.values()), "Malformed working interpretation")
        pid = r["profile_id"]
        require(pid in expected and pid not in result, f"Unknown or duplicate interpretation for {pid}")
        ids = r["note_ids"].split(" ")
        require(len(ids) == len(set(ids)) and
                all(key in source and source[key]["profile_id"] == pid for key in ids),
                f"Check study note IDs for {pid}")
        citations = {source[key]["source_url"]: source[key] for key in ids}
        result[pid] = (r, list(citations.values()))
    require(expected == result.keys(), f"Missing interpretations for {expected - result.keys()}")
    return result


def render_evidence(ps, attrs, notes):
    papers, pairs = validate_evidence(notes, ps, attrs)
    questions = read(ROOT / "data" / "open_questions.csv")
    validate_questions(questions, notes, ps)
    by_profile = groups(notes, "profile_id")
    lookup = {a["id"]: a for a in attrs}
    proposed = {(p["id"], a) for p in ps for a in p["focus_attributes"].split()}
    direct = len(proposed & {(s["profile_id"], s["attribute_id"]) for s in notes if s["fit"] == "direct"})
    related = len(proposed) - direct - len(questions)
    lines = ["# Study notes", "",
             "[Overview](README.md) · [Profiles](PROFILES.md) · [Attributes](ATTRIBUTES.md) · "
             "[Ratings](RATINGS.md) · [CSV](data/evidence.csv) · [Selection and interpretation](PROJECT_CONTEXT.md#study-notes)", "",
             f"{len(notes)} notes from {papers} papers cover {pairs} of {len(ps)*len(attrs):,} pairings "
             f"across {len(by_profile)} profiles. Multiple notes can refer to the same paper.", "",
             f"Of the {len(proposed)} pairings in the original questions, {direct} have a direct match, "
             f"{related} have related studies only and {len(questions)} have no study note here yet.", "",
             "A **direct match** studies the profile and measure. A **related study** differs in population, "
             "task or setting. Either can report mixed results or no clear difference. These labels describe "
             "scope. They cannot establish evidence quality or predict an individual’s behavior.", "",
             "These AI-assisted summaries draw on abstracts and selected full texts. They have not had independent "
             "expert review. Check the original paper before citing a result.", "",
             "This collection is selective. An unlisted pairing remains open. The original research questions "
             "and the studies summarized here may concern different attributes.", "",
             "[Proposals still missing study notes](#open-questions) · [Open questions CSV](data/open_questions.csv)", ""]
    collections = groups(ps, "group")
    lines.extend(f"- [{name}](#{anchor(name)})" for name in collections)
    for name, rows in collections.items():
        lines += ["", "## " + name]
        for p in rows:
            lines += ["", f"### {p['id']} · {p['name']}"]
            if p["id"] not in by_profile:
                lines += ["", "No study note yet."]
            for n in by_profile.get(p["id"], []):
                a = lookup[n["attribute_id"]]
                fit = "Direct match" if n["fit"] == "direct" else "Related study"
                lines += ["", f"#### {a['id']} · {a['name']} · {n['id']}", "",
                          f"**{fit}** · {n['design']} · {n['first_author']} ({n['year']})", "",
                          n["finding"], "", "**Limit** " + n["limitation"], "",
                          f"[{n['title']}]({n['source_url']})"]
    names = {p["id"]: p["name"] for p in ps}
    lines += ["", "## Open questions", "",
              "The following proposals have no paper linked here yet. The absence of a note does not establish "
              "that no study exists. The tests below are suggestions for future research."]
    for q in questions:
        pid, aid = q["profile_id"], q["attribute_id"]
        lines += ["", f"### {pid} {names[pid]} · {aid} {lookup[aid]['name']}", "", q["reason"], "",
                  "**Proposed test**", "", q["test"]]
    print(f"Checked {len(notes)} notes from {papers} papers covering {pairs} pairings.")
    return "\n".join(lines) + "\n"


def check_original(path, ps, attrs):
    """Read the old long-form file locally without exporting any individual ratings."""
    pids = {p["name"]: p["id"] for p in ps if p["origin"] == "original"}
    definitions = {a["name"]: a for a in attrs if a["origin"] == "original"}
    pairs, codes = set(), Counter()
    for r in read(path):
        a = definitions[r["Attribute"]]
        key = (pids[r["Profile"]], a["id"])
        require(key not in pairs, f"Repeated pair {key}")
        pairs.add(key)
        require((a["domain"], a["definition"], a["example_task"]) ==
                (r["Domain"], r["Attribute definition"], r["Example task"]), f"Changed task for {key}")
        codes[r["Code"]] += 1
        score = r["Illustrative rating (1-10)"]
        require(1 <= int(score) <= 10, f"Invalid score for {key}")
        usable = "" if r["Code"] == "?" else score
        require(r["Score excluding unknowns"] == usable, f"Check missing value for {key}")
    require(len(pairs) == 1104 and codes == {"R": 46, "I": 175, "S": 458, "?": 425},
            "Unexpected coverage for original draft")
    print(f"{len(pairs):,} original pairs matched. {len(ps)*len(attrs)-len(pairs):,} pairs fall outside the earlier draft.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Rebuild Markdown views and wide rating tables")
    parser.add_argument("--original", type=Path, help="Check a local copy of Neurodiversity_Ratings.csv")
    options = parser.parse_args()
    ps = load("profiles", "P", 50, 23)
    attrs = load("attributes", "A", 72, 48)
    notes = read(ROOT / "data" / "evidence.csv")
    evidence = render_evidence(ps, attrs, notes)
    views = render(ps, attrs, validate_interpretations(ps, notes))
    views["EVIDENCE.md"] = evidence
    views.update(rating_views(read(ROOT / "data" / "ratings.csv"),
                              read(ROOT / "data" / "directions.csv"), ps, attrs, notes))
    if options.original:
        check_original(options.original, ps, attrs)
    for filename, contents in views.items():
        path = ROOT / filename
        if options.write:
            path.write_text(contents, encoding="utf-8", newline="\n")
        else:
            require(path.read_text(encoding="utf-8") == contents, f"Regenerate {filename} with --write")
    print(f"Checked {len(ps)} profiles, {len(attrs)} attributes and all catalog views.")


if __name__ == "__main__":
    main()
