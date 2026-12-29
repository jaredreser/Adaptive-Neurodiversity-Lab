# Research and development handoff

[Catalog](README.md) · [Profiles](PROFILES.md) · [Attributes](ATTRIBUTES.md)

## The question

How can a cognitive or behavioral tendency help in one situation and impose a cost in another? The project pairs the side-by-side format of a comic book comparison panel with hypotheses from [Adaptive Neurodiversity, tables 1.3 and 1.4](https://adaptiveneurodiversity.com/evolutionary-medicine-and-mental-disorder/). A useful comparison names the task, the relevant environment, the time horizon, who benefits and who bears a cost. A present-day performance difference alone cannot establish ancestral selection.

This version fixes the catalog for the first 50 × 72 prototype. Each profile has a scope, an exploratory question and background reading. Each attribute has a definition and a task sketch. The profile questions and tasks are design proposals. The citations provide context and do not validate a numerical rating or imply that a source tested the proposed task.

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

## Ratings and missing data

The separate earlier draft has 1,104 profile–attribute records. To check a local copy against both tables, run the following from the repository root.

```sh
python tools/catalog.py --original /path/to/Neurodiversity_Ratings.csv
```

The check reads the local file without copying it. It matches names to IDs and checks all 1,104 unique pairs, original attribute definitions, tasks, evidence counts and handling of missing values. The public catalog does not contain those judgments. Without a supplied ratings file, display definitions and research questions only.

| Earlier code | Count | Interpretation for any later import |
|---|---:|---|
| R | 46 | Relevant research on direction or comparable performance. Magnitude is still an estimate. |
| I | 175 | Indirect inference from a related population, context or task. Speculative. |
| S | 458 | Judgment proposed for investigation. Speculative. |
| ? | 425 | Reviewed but direction unknown. Retain the original display code. Set analytical value to null. |
| Unreviewed | 2,496 | New pairings outside the earlier grid. Leave both score and evidence empty until reviewed. |

The illustrative 1–10 scale is ordinal. Five was a chosen reference. Higher means more of the attribute. Preserve reasons and source links alongside any imported values. Never substitute a midpoint for an unknown or copy a composite rating to a related facet. Show evidence coverage beside any comparison. Vary the evidence filter and report when the conclusion changes. Avoid a single total score.

## Catalog website

The [website](README.md#interactive-site) reads the two CSVs with Papa Parse and uses the original IDs in links. Compare shows the union of the two questions’ `focus_attributes`. A shared attribute means both questions propose investigating that measure. An unlisted attribute means the question does not name that measure. Neither status represents an observation, an ability or a rating. The abstract drawings and accent colors are decorative.

Autism and ADHD illustrate a shared proposed measure, hyperfocus. Users can substitute any two distinct profiles. The About examples connect the trail scenario, Iterative Updating and evidence thresholds to task definitions. The site includes no ratings, estimates or rankings. Environmental simulations, team models and clustering remain proposals.
