# Adaptive Neurodiversity Lab

**50 profiles · 72 attributes · 12 domains**

A research companion to Jared Reser’s [Adaptive Neurodiversity](https://adaptiveneurodiversity.com/). The central question is when a trait helps, what it costs and how the answer changes across environments.

[Browse profiles and research questions](PROFILES.md) · [Explore attributes and tasks](ATTRIBUTES.md) · [Read the project brief](PROJECT_CONTEXT.md)

## A comparison to try

Imagine scanning a trail for snakes. One observer calls out at nearly every curved stick. Another waits for movement. Count the snakes each observer spots and the sticks each mistakes for a snake. Now change how often snakes appear and how costly it is to miss one.

The catalog lets us separate **how often someone checks** (A012), **how well they distinguish snakes from sticks** (A049) and **how readily they raise an alarm** (A053). Each can change independently. The example makes no predictions about a particular diagnosis.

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

The two UTF-8 tables [profiles.csv](data/profiles.csv) and [attributes.csv](data/attributes.csv) define 3,600 possible pairings. This release contains the catalog only. Ratings and the earlier interactive prototype are separate. These prompts for research cannot diagnose anyone or estimate an individual’s abilities.

The first 23 profile IDs and 48 attribute IDs match the earlier draft. Additional entries have `origin=added`. Profile questions link to attributes through the space-separated IDs in `focus_attributes`.

Run `python tools/catalog.py` with Python 3.10 or newer to validate the tables and their Markdown views. After editing the CSVs, run `python tools/catalog.py --write`. See [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) for the optional compatibility check and research priorities.
