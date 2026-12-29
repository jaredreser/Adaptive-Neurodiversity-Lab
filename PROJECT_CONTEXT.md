# Research and development handoff

[Catalog](README.md) · [Profiles](PROFILES.md) · [Attributes](ATTRIBUTES.md)

## The question

How can a cognitive or behavioral tendency help in one situation and impose a cost in another? The project pairs the side-by-side format of a comic book comparison panel with hypotheses from [Adaptive Neurodiversity, tables 1.3 and 1.4](https://adaptiveneurodiversity.com/evolutionary-medicine-and-mental-disorder/). A useful comparison names the task, the relevant environment, the time horizon, who benefits and who bears a cost. A present-day performance difference alone cannot establish ancestral selection.

This version fixes the catalog for the first 50 × 72 prototype. Each profile has a scope, an exploratory question and background reading. Each attribute has a definition and a task sketch. The profile questions and tasks are design proposals. The profile background citations provide context and do not validate a numerical rating or imply that a source tested the proposed task.

## Decisions behind the catalog

- **Preserve continuity.** P001–P023 and A001–A048 keep the original order and names. P024–P050 add 27 profiles. A049–A072 add four domains of six. Use IDs for joins even if a label changes.
- **Separate traits, symptoms and phases.** P017 emphasizes positive schizotypy. P036 and P037 cover negative and disorganized dimensions. P018 is a threat interpretation scenario. P038–P040 cover clinical presentations and remission. The comparisons overlap and can change over time. P033–P035 invite comparison within the same person over time.
- **Avoid circular conclusions.** P021 is a composite example. P048–P050 are research dimensions from the [triarchic model](https://pubmed.ncbi.nlm.nih.gov/31078055/). A measure used to select a profile cannot serve as independent confirmation of its strengths. In clustering, check the effect of dropping selection variables and repeated representations of the same condition.
- **Measure only what each task supports.** A070 records choices involving effort. Claims about energy metabolism would require physiological data. A071 records sleep obtained with ample opportunity. Sleep need would require a separate assessment. A051 depends on the search environment. Keep that outcome out of any model that uses the other attributes to predict foraging success.
- **Keep specialized measures available.** Word decoding and spelling for P004, untimed number comparison for P005, tic frequency for P007 and imagery vividness for P009–P010 belong in optional profile details. Avoid using verbal reasoning or imagination as substitutes.

## Four comparisons to prototype

| Question | Measures | Outcome that would challenge the idea |
|---|---|---|
| Do practiced movements help under reliable cues in [Tourette syndrome](https://adaptiveneurodiversity.com/tourettes/)? | Separate reward learning, A065 habit strength and A066 automaticity. Count correct responses and slips after the cue changes. [Motor reinforcement study](https://pubmed.ncbi.nlm.nih.gov/21727098/) | Fast responses come entirely from accepting more errors, or the advantage disappears when practice is matched. |
| Could social threat cues influence more successive thoughts? | In P020 and P041, track A014 persistence after angry and neutral cues. Separate A058 rejection expectancy from A031 emotion recognition. [Working memory study](https://www.sciencedirect.com/science/article/pii/S000579162100001X) | The effect lasts the same number of updates for neutral cues, or disappears after matching initial cue intensity. |
| Does deciding on less evidence ever pay when delay is costly? | In P018 and P038, measure A064 evidence threshold, latency and accuracy across several time costs. [Reasoning study](https://pubmed.ncbi.nlm.nih.gov/17162446/) · [Evolutionary hypothesis](https://pubmed.ncbi.nlm.nih.gov/17321061/) | Participants sample less evidence but take just as long, or error costs exceed any savings across the tested environments. |
| When does boldness help a group? | Compare P048–P050 using A055 social boldness, A060 cooperative contribution and A068 stress reactivity. Follow individual and partner outcomes across repeated rounds. | A short-term individual gain vanishes with repeated contact or reduces combined returns. |

### Iterative Updating

Jared Reser’s Iterative Updating hypothesis motivates a specific test. Present a cue, vary the number of intervening updates independently of elapsed time, and measure how strongly it biases a later judgment. Separately measure the rate at which obsolete items can be replaced accurately (A061) and the continued influence of the old cue (A014). Someone could update rapidly and still retain a strong influence from an earlier cue. A013 measures capacity. A062 measures revision of confidence. Avoid collapsing these four measures into one memory score.

## Numerical ratings

[Browse all domains](RATINGS.md) · [Review the full matrix](https://adaptive-neurodiversity-lab.scalykiwi8.chatgpt.site/#/ratings?domain=all&scope=all) · [Research only](data/research_only.csv)

This is a first, AI-assisted set of hypotheses for all 50 × 72 combinations, created in December 2026. The task was to make a numerical prediction for every pairing while separating the support for each one. Each judgment starts with the specific profile description, definition and example task. The earlier 1,104 ratings were unavailable and have not been imported or reconciled with this version. These estimates have not had independent expert review. A complete hypothesis table still leaves large gaps in the research.

### What a number means

The 1–10 scale is ordinal. A higher number means more of the named property. More responses to potential danger might raise both detections and false alarms. A higher error count can mean lower performance. Read the direction in terms of the attribute itself. None of these numbers measures a person, establishes a diagnosis or quantifies a clinical effect.

Five is a **reference prediction**. It proposes similar performance on the named outcome under the stated conditions. It is always speculative. For example, the ADHD risk prediction asks what happens when choices have equivalent expected value and explicit probabilities. It makes no prediction about gambling in other circumstances. A null finding alone cannot demonstrate equivalence. To test a reference prediction, specify a meaningful equivalence margin and use a design capable of estimating it.

For a study comparison the reference is the comparator actually studied, such as the comparison group or a lower trait score. For a new hypothesis, use a comparable participant or condition without the feature under discussion. Hold age, task exposure, opportunities and available supports comparable where feasible. Some predictions are within-person comparisons between conditions. There is no population norm or common control sample. Pooled differences across tasks can conceal substantial individual variation.

| Illustrative rating | Interpretation relative to that comparison |
|---|---|
| 5 | A prediction of similar performance in a specified context |
| 4 or 6 | Modestly less or more of the attribute |
| 3 or 7 | A more pronounced prediction |
| 2 or 8 | A marked prediction, used sparingly, including deliberately selected examples |
| 1, 9 or 10 | Reserved for extreme assumptions |

The distance from five reflects modeling judgment. The scale has no calibrated spacing, percentages or standardized units. A 7 carries no more evidential weight than a 6. Treat the numbers as separate predictions. Never sum them into an overall ability or rank.

### How to read the evidence code

1. **R, research-supported direction.** At least one identified study closely matches this profile and attribute and reports a directional result for the stated comparison. The number itself remains a judgment. Evidence can come from an association, questionnaire, small study or synthesis. R does not imply replication, causation or consensus. Check the population and outcome, especially when other studies differ.
2. **I, indirect estimate.** A cited study informs an extrapolation. It may address a neighboring measure, a different context or an adjacent group. Mixed findings and studies with no clear difference can also motivate an I prediction. Treat it as speculative.
3. **S, speculative judgment.** A prediction to test, based on the specific task and profile description. There is no study cited as its basis. A contextual note may still exist for that pairing. Some assumptions describe the choice of example itself.

For example, two studies of Tourette syndrome found greater sensitivity to pattern frequencies or co-occurrence, while learning a precise order gave a different picture. A063 is coded R for the frequency result. It would be a mistake to infer a general sequence-learning advantage. In the ADHD foraging example, the online study used a symptom screen and a different task found no clear benefit. A051 is coded I. In the DCD example the assumed coordination difficulty helps define the profile, so its score is S with a selection flag.

### Source files and reproducible checks

| File | Contents |
|---|---|
| [ratings.csv](data/ratings.csv) | One row per `profile_id` and `attribute_id`. `score` is a 1–10 integer. `basis` is R, I or S. Each row has a task-specific `rationale`. |
| [directions.csv](data/directions.csv) | The selected study note IDs and directions, `more` or `less` of the named attribute. Direction was assessed separately from magnitude. This is a subset of the notes. |
| [matrix.csv](data/matrix.csv) and [basis.csv](data/basis.csv) | Generated numerical and evidence tables, both ordered by stable IDs. Keep them together. |
| [research_only.csv](data/research_only.csv) | Generated numerical matrix with R entries only. All other cells are empty. Every included magnitude is still an estimate. |
| [pair_coverage.csv](data/pair_coverage.csv) | One row per pair of different profile IDs with overlap counts, shared R attribute IDs and a link to inspect the pair. |
| [Excel workbook](data/ratings-2026-12.xlsx) | December 2026 snapshot for exploring and editing a copy. The catalog generator updates the CSVs. Workbook releases are dated separately. |

In the long table, `hypothesis` is `direction` for a proposed departure from five, `reference` for a conditional prediction of similar performance, or `selection` for a feature deliberately included in an example. Treat the selection flag as a warning about circularity. Further overlap with recruitment criteria can exist even for R entries. A `selection` entry always has basis S. A `reference` entry can be I or S.

The space-separated `note_ids` name the papers used to make an R or I judgment via [evidence.csv](data/evidence.csv). For R the studies must be direct matches on both IDs and agree with the registered direction. For I the cited notes must belong to the same profile and may concern other attributes. For S this list stays empty. The site also displays the remaining notes on that exact pairing, including conflicting or inconclusive findings. Its long-form export includes citation URLs, all pairing note IDs and an R-only score.

Edit the source rows and direction register together when research changes. Run `python tools/catalog.py --write`, `python tools/catalog.py` and `python -m unittest tools.test_ratings`. Automatic checks catch missing or duplicate pairs, invalid codes, mislinked citations, sign reversals, unsafe fields and stale generated tables. They cannot validate a scientific interpretation. A future correction can remove a direction from the research view and retain a speculative forecast with an explicit reason. Never use a reference score to replace missing evidence.

### Analyses and exclusions

The [coverage summary](RATINGS.md#what-can-we-compare) counts attributes with an R on each side (`both_r`). A second count allows each side to have either R or I (`both_r_or_i`). The last two counts ignore basis and require two directional hypotheses (`both_direction`) or two reference predictions (`both_reference`). These are overlapping filters. They never require the two scores to agree. Even matching attribute IDs can refer to different ages, tasks and comparators. Zero indicates no qualifying overlap in the current catalog.

Start with the research-only view. Keep empty values missing and count how many attributes have support on both sides of each comparison. Even then, differences in controls, study designs, medication, supports, age or setting can invalidate a contrast. Next add I and then S as explicit sensitivity analyses. Repeat without reference predictions, without selection features, and without repeated representations of the same condition. The ratings page supports each of these cell filters. Select distinct profiles manually when testing repeated representations.

A full-matrix correlation, cluster or principal component would mainly describe modeling choices. Conditional reference predictions can create artificial similarity. Shared definitions, common sources and selection criteria can do the same. Avoid estimating missing research observations from these forecasts or using model-derived patterns as evidence for an evolutionary explanation. Publish empirical effects, uncertainty intervals and study-level denominators separately if those data become available.

## Ratings and missing data

The separate earlier draft has 1,104 profile–attribute records. To check a local copy against both tables, run the following from the repository root.

```sh
python tools/catalog.py --original /path/to/Neurodiversity_Ratings.csv
```

The check reads the local file without copying it. It matches names to IDs and checks all 1,104 unique pairs, original attribute definitions, tasks, evidence counts and handling of missing values. The public catalog does not contain those original judgments. Keep any future comparison with the earlier draft separate, reporting both versions, changes of direction, changes of code and missing values explicitly.

| Earlier code | Count | Interpretation for any later import |
|---|---:|---|
| R | 46 | Relevant research on direction or comparable performance. Magnitude is still an estimate. |
| I | 175 | Indirect inference from a related population, context or task. Speculative. |
| S | 458 | Judgment proposed for investigation. Speculative. |
| ? | 425 | Reviewed but direction unknown. Retain the original display code. Set analytical value to null. |
| Unreviewed | 2,496 | Outside the earlier grid. Preserve the absence of a rating in the earlier version. |

The illustrative 1–10 scale is ordinal. Five was a chosen reference. Higher means more of the attribute. Preserve reasons and source links alongside any imported values. Never substitute a midpoint for an unknown or copy a composite rating to a related facet. Show evidence coverage beside any comparison. Vary the evidence filter and report when the conclusion changes. Avoid a single total score.

## Study notes

[Read the evidence index](EVIDENCE.md) · [Download the notes](data/evidence.csv)

The first literature pass in December 2026 sought papers relevant to the 50 profiles and their proposed measures. Searches also followed the questions about foraging, social threat and memory updating. A second pass focused on measures without any notes and then on the remaining pairs proposed by the original research questions. The AI-assisted notes draw on publication records, abstracts and selected full texts. The collection includes reviews, group comparisons and associations with continuous trait scores. It is a selective reading list. The searches were not exhaustive and the notes have not had independent expert review or formal grading for bias. Check the articles before citing any results. A study count gives no estimate of consensus or certainty.

Each note in `data/evidence.csv` joins one profile and one attribute to one paper. More than one paper can address a pairing, and one study can address several pairings. Paper counts deduplicate the canonical source URL. A review may include a study cited elsewhere in the catalog. Multiple papers can also report on one cohort.

| Field | Meaning |
|---|---|
| `id` | Stable note ID. E002-01 is the first note assigned to P002. Append new IDs without renumbering. |
| `profile_id`, `attribute_id` | Catalog IDs. The pairing need not be in the profile’s proposed measures. |
| `fit` | `direct` when both population and measure closely fit. `related` when the study concerns an adjacent population, task, state or outcome. |
| `design` | Design most relevant to interpreting the result. A group comparison during an experiment does not establish that a diagnosis caused the difference. |
| `finding`, `limitation` | What the authors observed in that setting and what remains open. Retain null findings, mixed directions, and discrepancies between measures. |
| `first_author`, `year`, `title`, `source_url` | First author’s surname, publication year, paper title and a link to the publication record or article. Use one consistent URL per source. Publication years can differ between online and issue dates. |

A direct match can still involve a small sample or a self-report. A related study can be a large meta-analysis. Fit is independent of evidence quality and effect direction. A direct match need not implement the example task exactly. For example, the definition of A008 concerns frequency of absorption, so a frequency questionnaire is relevant even when objective task performance is unknown. The online foraging study used a screening threshold rather than a clinical assessment, so its ADHD link is marked related.

The map uses `direct` if any direct note exists. Otherwise it shows `related` if there is a study, `proposed` if only the question links the pair, and `unreviewed` for an empty cell. The downloadable map preserves the independent `proposed` flag and all `evidence_ids`. Empty cells make no assertion about the literature. No status maps to the original draft’s codes or to a numerical value. Do not cluster profiles using the presence of notes. That would largely reflect editorial choices and research coverage.

Before adding a note, identify the comparison population, task, outcome and result in the paper. Check how recruitment, medication, support, phase, age, selection variables and measurement overlap affect interpretation. Record conflicting findings separately and identify null results explicitly. Run `python tools/catalog.py --write` and `python tools/catalog.py`. The validator checks joins, IDs, source formats and citation consistency. Scientific interpretation still requires reading the source.

### Working interpretations

[Interpretations](data/interpretations.csv) links each original question to a concise synthesis and a possible next test. Use the profile ID as the unique key. The space-separated `note_ids` must all belong to that profile. The site and [profile index](PROFILES.md) cite each underlying article once, including when it informs multiple measures. A paper may inform only part of an interpretation. Distinguish across-study comparisons, associations within a sample and direct tests of the original question. Never use a group difference on one task to assign a person a trait.

Keep interpretations separate from the source questions and observations. A synthesis is a reading of selected results. A `next_test` is an idea for how to reduce uncertainty. Neither is an independently reviewed clinical conclusion. When adding or amending a study note, check whether the interpretation, citation list or follow-up question should change. Run both catalog commands and review the generated text. The validator verifies the links, while review of the studies is needed to judge what they support.

### Unanswered proposals

[Open questions](data/open_questions.csv) contains one row per original proposal without a study note. The stable key uses the numeric parts of the profile and attribute IDs, for example `G012-030`. Each row explains an inference to avoid (`reason`) and suggests an observation that could answer the question (`test`). The validator requires exactly one entry per uncovered proposal. On adding the first relevant paper for a pairing, move any remaining caveat into the study limitation and remove the corresponding open question. A related study can still leave the original question unanswered. Absence from this file does not indicate that a question is settled.

### Interactive models

The [models](src/models.ts) use invented parameters. No equation consumes profile, study or participant data. Sliders update the URL so that a reader can reproduce a setting. The research questions below are possible tests of the assumptions. A successful mathematical prediction within a model says nothing on its own about real behavior or evolutionary selection.

- **Foraging.** Compare leaving after two and six one-minute harvests. Each patch starts at 10 units and subsequent yields decline by a fixed fraction `d`. After `n` harvests, divide `10 × (1 − (1 − d)ⁿ) / d` by `n + travel minutes`. At a 25% decline the two rates cross at about 2.55 minutes of travel. Compare departure times and actual reward rates in multiple environments. A quicker departure alone does not demonstrate an advantage.
- **Threat detection.** Of 1,000 encounters, a fraction `p` are hazards. Clear cues occur for 70% of hazards and 10% of harmless objects. An additional 20% of each yield ambiguous cues. A false alarm costs one unit. A miss costs `m` units. Acting on ambiguous cues avoids `200p` misses at the price of `200(1 − p)` false alarms. Costs are equal at `p = 1 / (1 + m)`. Vary prevalence and costs while holding cues constant to separate alarm policy from discrimination.
- **Memory updating.** Compare residual cue influence after `s` seconds and `u` intervening updates. The time-only rule yields `100 × 2^(−s/6)` percent. The update-only rule yields `100 × 2^(−u/4)` percent. They agree at six seconds and four updates. At six seconds and eight updates the predictions are 50% and 25%. These half-lives illustrate a way to distinguish explanations. In an experiment, vary both factors independently, check update accuracy and allow for a combined or alternative explanation. Keep the cue’s later influence (A014) separate from the participant’s updating rate (A061).

## Catalog website

The [website](README.md#interactive-site) reads the catalog CSVs with Papa Parse and uses the original IDs in links. Compare shows the union of the two questions’ `focus_attributes`. A shared attribute means both questions propose investigating that measure. An unlisted attribute means the question does not name that measure. Neither status represents an observation, an ability or a rating. The abstract drawings and accent colors are decorative.

Autism and ADHD illustrate a shared proposed measure, hyperfocus. Users can substitute any two distinct profiles. Compare separately offers measures with a study note for each profile. It defaults to the first shared proposal with notes on both sides, or shows up to two notes per profile if none qualify. A pair of papers does not establish a head-to-head difference. Ratings provides a separate numerical view of the pair. Models of teams and clustering remain proposals.
