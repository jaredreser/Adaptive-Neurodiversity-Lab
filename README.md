# Adaptive Neurodiversity Lab

**[Open the public site](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/)** · [Study notes](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/evidence) · [Evidence map](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/evidence?view=map) · [Open questions](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/evidence?view=questions) · [Models](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/models)

**50 profiles · 72 attributes · 12 domains · 3,600 numerical estimates**

A research companion to Jared Reser’s [Adaptive Neurodiversity](https://adaptiveneurodiversity.com/). The central question is when a trait helps, what it costs and how the answer changes across environments.

[Browse profiles and research questions](PROFILES.md) · [Explore attributes and tasks](ATTRIBUTES.md) · [Read the project brief](PROJECT_CONTEXT.md)

## Ratings matrix

**[Open the full 50 × 72 matrix](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/ratings?domain=all&scope=all)** · [Research-supported directions only](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/ratings?domain=all) · [Tables by domain](RATINGS.md) · [Methods](PROJECT_CONTEXT.md#numerical-ratings)

Each entry is an AI-assisted prediction for a particular task or scenario. Every numerical magnitude is a judgment. The ordinal scale runs from 1 to 10. Higher means more of that property. A 5 predicts similar performance under the stated conditions. All such predictions are speculative.

| Code | Estimate | Reading the result |
|---|---|---|
| R | Research-supported direction | A selected study supports the direction on a closely matched task. Read the population, outcome and limitations. |
| I | Indirect | A related, mixed or inconclusive finding informs a speculative prediction. |
| S | Speculative | A hypothesis to test or an assumption used to define the example. |

Select any visible score to read the rationale, definition, example task, source studies and other findings on that pairing. Try [pattern frequency and order in Tourette syndrome](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/ratings?profile=P007&scope=all&cell=P007-A063), [two profiles on all 72 attributes](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/ratings?profile=P001&with=P002&scope=all) or [the eight Iterative Updating measures](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/ratings?topic=Iterative+Updating&scope=all).

The site opens Ratings with R only. **Include indirect** adds I, and **All estimates** adds S. A dash indicates an excluded estimate. With two profiles, **Paired rows only** retains measures visible on both sides. Use the row filters to remove reference predictions or selection assumptions. Export the current view or download the whole dataset. Keep blanks missing in every analysis. Avoid totals, rankings and individual predictions.

The [long table](data/ratings.csv) holds all rationales and study IDs. The [numerical matrix](data/matrix.csv) and [basis codes](data/basis.csv) have identical row and column IDs. The [research-only matrix](data/research_only.csv) leaves I and S blank. These new estimates have not had independent expert review. The earlier 1,104 ratings were unavailable for this release and remain separate.

Download the [December 2026 Excel workbook](data/ratings-2026-12.xlsx) to explore or edit a copy. Change a number on **Matrix** and check **Ratings** and **Supported**. A reversal of a research-supported direction is flagged and dropped from Supported. The rationale, evidence code and citations describe the original estimate.

In the 72-column view, **Print by domain** makes a handout with six attributes per page. It preserves the evidence filter. In a PDF, each score links back to the explanation on the public site.

Check [coverage across all 1,225 pairs](RATINGS.md#what-can-we-compare) before looking for patterns. The [pair coverage CSV](data/pair_coverage.csv) identifies attributes with an R for each profile and links to the corresponding view. For example, [Autism and ADHD](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/ratings?profile=P001&with=P002&pairs=only) share four, but the studies can use different tasks and comparison groups.

## Interactive site

Search **Profiles** by name, ID, research question or proposed attribute. Filter by group and profile type. In **Attributes**, browse the 12 domains, open a task and follow its links back to relevant profile questions. Press `/` to focus search and `Esc` to close a detail view.

Each profile includes a **working interpretation** of its research question and links to the papers it draws on. Open **How to test this** for a proposed follow-up. Try [sleep and sustained attention](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/profiles?detail=P022) or [imagery and spatial reasoning](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/profiles?detail=P009).

Select **Compare** on two profiles, or open the Compare tab for Autism and ADHD. Select a name to change it. Expand **Compare working interpretations** for an overview of both questions. The table shows which measures the questions propose. Unlisted measures have no implied value. Use **Copy link** to return to a pair and **Print** for a handout. The handout keeps research proposals and study excerpts on separate pages.

When both profiles have study notes on a measure, you can read those notes side by side. Try [persistence in borderline traits and diagnosed BPD](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/compare/P020/P041?measure=A014&interpretations=open). A link preserves the selected measure and expanded interpretations. Expanding the interpretations also includes them and their proposed tests in the handout. Check whether the tasks, populations and outcomes are comparable before drawing conclusions. A study on each profile alone cannot establish a difference between them.

**Evidence** connects each study note with a profile, an attribute, a published source and a limit on interpretation. Search by author, ID or term. Compare [two foraging tasks](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/evidence?profile=P002&attribute=A051) or follow the [threat response](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/evidence?topic=Threat+responses) and [Iterative Updating](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/evidence?topic=Iterative+Updating) topics across profiles. See the [readable index](EVIDENCE.md) on GitHub.

The **Evidence map** displays one domain or topic at a time. The four symbols distinguish direct matches, related studies, proposals without notes and gaps. The number beside a symbol counts notes. Use **Full map CSV** to export all 3,600 combinations with separate proposal and study fields. **Open questions** suggests tests for proposed measures without a linked study. **About** includes scope limits and all data downloads.

The AI-assisted study notes draw on abstracts and selected full texts. They have not had independent expert review. They describe selected research findings and their limits. Check the original papers before citing them. A direct match describes how closely the population and measure fit the question. It says nothing about the direction or reliability of an effect.

**Models** lets you vary the [travel time between food patches](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/models?case=foraging), [cost of missing a threat](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/models?case=threat) or [number of intervening memory updates](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/models?case=updating&updates=8&delay=6). The sliders use hypothetical values. Each example includes its assumptions, proposed test and related reading. **Copy link** preserves the settings.

### Run locally

Use Node.js 22.13+ on the 22.x line or Node.js 24+, npm and Python 3.10+. From the repository root, run

```sh
npm ci
npm run dev
```

| Command | Result |
|---|---|
| `npm run build` | Type-checks the site and builds `dist/` with a versioned offline cache. |
| `npm run preview` | Serves the existing production build locally. |
| `npm run standalone` | Also produces `standalone/Adaptive-Neurodiversity-Lab.html`. Open this single file directly in a browser, even offline. |
| `npm test` | Validates the catalog, builds both versions and runs the browser and accessibility tests. |

For tests, install Chromium once with `npx playwright install chromium`, or point `CHROMIUM_PATH` at an existing executable. The test server uses port 4173 on the loopback interface.

The React and TypeScript app reads the catalog CSVs at build time. After editing the catalog, regenerate the Markdown and CSV views and rebuild the site. Host the contents of `dist/` together at a root or subdirectory on a static HTTPS host. Routes such as `#/compare/P020/P041` need no server rewrites. On HTTPS or localhost, open **About** and check for the offline-ready message before disconnecting. Offline availability depends on browser storage. External reading links still require internet access.

Printed comparisons and links copied from the standalone HTML point to the public site. If the site moves, update `rel="canonical"` and `og:image` in `index.html`, the links here and `SITE` in `tools/ratings.py`. Run `node tools/share-image.mjs` to render a new card after changing the artwork or catalog totals. This optional command uses the same Chromium installation as the tests.

Search terms, filters and IDs can appear in the URL fragment of a copied link. The app uses local storage for the theme. It has no analytics, login or server-side data collection.

## A comparison to try

Imagine scanning a trail for snakes. One observer calls out at nearly every curved stick. Another waits for movement. Count the snakes each observer spots and the sticks each mistakes for a snake. Now change how often snakes appear and how costly it is to miss one.

The catalog lets us separate **how often someone checks** (A012), **how strongly possible threats draw attention** (A038), **how well they distinguish snakes from sticks** (A049) and **how readily they raise an alarm** (A053). Each can change independently. The example makes no predictions about a particular diagnosis.

## 50 profiles

Each row in the catalog describes a condition, trait, state or research comparison. The seven groups organize browsing. People can fit multiple descriptions. Select a group for definitions, source links and a question for each profile.

<!-- index -->

| Group | Count | Profiles |
|---|---:|---|
| [Development and learning](PROFILES.md#development-and-learning) | 12 | Autism, ADHD, AuDHD, Dyslexia, Dyscalculia, Dyspraxia / DCD, Tourette syndrome, Cognitive disengagement syndrome, Developmental language disorder, Intellectual disability, Down syndrome, Williams syndrome |
| [Perception and cognitive variation](PROFILES.md#perception-and-cognitive-variation) | 5 | Synesthesia, Aphantasia, Hyperphantasia, Intellectual giftedness, High sensory sensitivity |
| [Anxiety, stress and sleep](PROFILES.md#anxiety-stress-and-sleep) | 8 | Anxiety, Obsessive-compulsive traits, PTSD-related hypervigilance, Insomnia, Social anxiety under evaluation, OCD with contamination concerns, PTSD-related avoidance, Dissociative detachment |
| [Mood and activation](PROFILES.md#mood-and-activation) | 6 | Depressive withdrawal, Hypomanic traits, Major depression with anhedonia, Bipolar disorder between episodes, Bipolar disorder during mania, Bipolar disorder during depression |
| [Schizotypy and psychosis](PROFILES.md#schizotypy-and-psychosis) | 7 | Schizotypy, Schizophrenia-related traits, Negative schizotypy, Disorganized schizotypy, Schizophrenia with prominent positive symptoms, Schizophrenia with prominent negative symptoms, Schizophrenia in symptomatic remission |
| [Personality and relationships](PROFILES.md#personality-and-relationships) | 8 | Borderline traits, Borderline personality disorder, Grandiose narcissistic traits, Histrionic traits, Paranoid traits, Schizoid traits, Avoidant personality traits, Dependent personality traits |
| [Psychopathy research](PROFILES.md#psychopathy-research) | 4 | Psychopathic traits, Boldness, Meanness, Disinhibition |

## 72 attributes

Each domain contains six attributes. Select a domain for definitions and example tasks.

| Domain | Attributes |
|---|---|
| [Sensory processing](ATTRIBUTES.md#sensory-processing) | Visual discrimination, Auditory discrimination, Tactile sensitivity, Peripheral awareness, Change detection, Sensory filtering |
| [Attention](ATTRIBUTES.md#attention) | Sustained attention, Hyperfocus, Attentional breadth, Switching speed, Distractor resistance, Vigilance |
| [Memory](ATTRIBUTES.md#memory) | Working memory capacity, Persistence, Episodic memory, Semantic memory, Procedural memory, Spatial memory |
| [Intelligence](ATTRIBUTES.md#intelligence) | Abstract reasoning, Systemizing, Causal reasoning, Verbal reasoning, Spatial reasoning, Computational speed |
| [Creativity](ATTRIBUTES.md#creativity) | Divergent thinking, Associative distance, Imagination, Originality, Improvisation, Conceptual synthesis |
| [Social cognition](ATTRIBUTES.md#social-cognition) | Emotional recognition, Cognitive empathy, Affective empathy, Social inference, Persuasion, Interpersonal coordination |
| [Motivation and emotion](ATTRIBUTES.md#motivation-and-emotion) | Reward sensitivity, Threat sensitivity, Curiosity, Ambition, Emotional intensity, Frustration tolerance |
| [Behavior and action](ATTRIBUTES.md#behavior-and-action) | Reaction speed, Motor coordination, Inhibition, Risk tolerance, Adaptability, Behavioral initiation |
| [Ecological decisions](ATTRIBUTES.md#ecological-decisions) | Threat discrimination, Exploratory sampling, Foraging efficiency, Loss aversion, Alarm tendency, Opportunity capture |
| [Social strategy](ATTRIBUTES.md#social-strategy) | Social boldness, Attachment seeking, Status motivation, Rejection expectancy, Independence from approval, Cooperative contribution |
| [Updating and action](ATTRIBUTES.md#updating-and-action) | Working memory updating rate, Belief revision, Statistical learning, Evidence threshold, Habit strength, Motor automaticity |
| [Arousal and recovery](ATTRIBUTES.md#arousal-and-recovery) | Baseline alertness, Stress reactivity, Recovery speed, Effort conservation, Sleep duration with ample opportunity, Sensory overload |

<!-- end index -->

## Working with the data

The two UTF-8 tables [profiles.csv](data/profiles.csv) and [attributes.csv](data/attributes.csv) define 3,600 possible pairings. The [evidence.csv](data/evidence.csv) table connects these IDs to published findings. [Working interpretations](data/interpretations.csv) links each research question to a synthesis, cited note IDs and a proposed test. [Open questions](data/open_questions.csv) records a reason and suggested test for every proposed pairing without a study note. The [project brief](PROJECT_CONTEXT.md#study-notes) documents the selection process and limitations. Earlier ratings and the original application remain separate. The catalog cannot diagnose anyone or estimate an individual’s abilities.

The first 23 profile IDs and 48 attribute IDs match the earlier draft. Additional entries have `origin=added`. Profile questions link to attributes through the space-separated IDs in `focus_attributes`.

Run `python tools/catalog.py` with Python 3.10 or newer to validate the tables and their Markdown and CSV views. After editing the source tables, run `python tools/catalog.py --write`. Run `python -m unittest tools.test_ratings` for the direction checks and export tests. See [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) for the optional compatibility check and research priorities.
