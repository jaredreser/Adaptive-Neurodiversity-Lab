# Adaptive Neurodiversity Lab

- Read README.md and PROJECT_CONTEXT.md for the catalog, scope and research decisions. Treat future features as proposals.
- Edit data/profiles.csv and data/attributes.csv as the sources of truth. Keep stable IDs. Regenerate views with `python tools/catalog.py --write` and verify with `python tools/catalog.py`. Both commands use the standard library.
- Preserve the distinctions among conditions, traits, states and scenarios. A research question is not an empirical finding. Keep evidence labels, limitations and sources visible.
- Keep missing scores out of calculations and rankings. Keep the original rating files separate unless the project owner requests their inclusion.
- For interface work, support keyboard and mobile use, avoid color-only labels and preserve offline access. Record significant research or schema decisions in PROJECT_CONTEXT.md.
