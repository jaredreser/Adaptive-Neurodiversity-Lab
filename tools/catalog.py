"""Validate the catalog, regenerate GitHub views and check an optional original CSV."""
import argparse
import csv
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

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


def render(ps, attrs):
    lookup = {a["id"]: a for a in attrs}
    collections = groups(ps, "group")
    domains = groups(attrs, "domain")
    require(len(domains) == 12 and all(len(group) == 6 for group in domains.values()),
            "Expected 12 domains of six attributes")
    require(len(collections) == 7, "Expected seven navigation groups")
    lines = ["# 50 profiles", "",
             "[Overview](README.md) · [72 attributes](ATTRIBUTES.md) · [CSV](data/profiles.csv)", "",
             "Select a group to explore a comparison. Each question is a proposal for investigation. "
             "Background links introduce the topic and may cover a narrower population. "
             "The linked attributes are starting points for a test. They carry no implied score.", "",
             "P001–P023 retain the original names. P024–P050 extend the catalog. "
             "Rows can overlap. A person may match several descriptions or move between states.", ""]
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
            lines += [f"### {p['id']} · {p['name']}", "",
                      f"**{p['kind']}.** {p['scope']} [Background]({p['background_url']})", "",
                      f"*{p['research_question']}*", "", " · ".join(links), ""]
    profiles = "\n".join(lines).rstrip() + "\n"
    lines = ["# 72 attributes", "",
             "[Overview](README.md) · [50 profiles](PROFILES.md) · [CSV](data/attributes.csv)", "",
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
    print(f"{len(pairs):,} original pairs matched. {len(ps)*len(attrs)-len(pairs):,} new pairs are unreviewed.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Rebuild the Markdown views")
    parser.add_argument("--original", type=Path, help="Check a local copy of Neurodiversity_Ratings.csv")
    options = parser.parse_args()
    ps = load("profiles", "P", 50, 23)
    attrs = load("attributes", "A", 72, 48)
    views = render(ps, attrs)
    if options.original:
        check_original(options.original, ps, attrs)
    for filename, contents in views.items():
        path = ROOT / filename
        if options.write:
            path.write_text(contents, encoding="utf-8")
        else:
            require(path.read_text(encoding="utf-8") == contents, f"Regenerate {filename} with --write")
    print(f"Checked {len(ps)} profiles, {len(attrs)} attributes and all catalog views.")


if __name__ == "__main__":
    main()
