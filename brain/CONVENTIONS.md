# Conventions — Cube 2.0 brain

The schema and rules for the Cube 2.0 collective brain. Written so any tool or
teammate can follow them without a particular assistant installed.
`SCHEMA.yml` is the same model in machine-readable form; `MASTERS.md` holds
every controlled vocabulary. Where this file and `SCHEMA.yml` disagree, fix one
of them — never leave both.

This file covers three things: how knowledge is **written** to the brain (most
sections below), how agents **read** it and Cube **answers** from it (see
[Reading and answering rules](#reading-and-answering-rules-proposed-brain-core)
and [Answering from the brain](#answering-from-the-brain)), and what is **not**
wiki content (see [Memory is not wiki content](#memory-is-not-wiki-content-proposed-brain-core)).

Since 2026-12-04 it follows the Cube Collective Brain CONVENTIONS draft v0.1,
which is written to brAIn's own `CONVENTIONS.md` template
(company-brain-capture). Sections marked **[proposed brAIn core]** describe
behaviour that template has no home for yet; they are written so they could
move into the product for every brain, not only Cube. Controlled-vocabulary
fields draw their values from `MASTERS.md` (stages, work areas, job types, Cube
actions, job record status, journey status, documentation maturity, learning
strength, consent levels, offer kinds and the rest); if a real value is
missing, propose adding it there rather than using an uncontrolled tag.

## Scope

This brain holds what Cube 2.0, the AI adoption companion, knows about adopting
AI for public good: the catalogue of **jobs** an adopter must get done, the
**use cases** that select them, the **journeys** in which real adopters lived
them (job records, outcomes, insights), the **packages** that make them
repeatable (package jobs, gates, assets, conditions), the **learnings** drawn
across journeys, the **organizations** in the collective and the **offers**
those packages point to, the roles and people taking part, a glossary of
**terms**, and the **personas** Cube is designed for. It is the brain Cube
reads to know, clarify, do, review, guide and connect.

It does not hold:

- **Project tracking.** Cube records what was done and learnt (meta-level
  milestones and dates, to learn from), not task status for running a
  programme.
- **Commercial terms between Tekdi and EkStep**, or an initiative's internal
  budgets beyond what a journey's `context.resources` records.
- **Personal information about officials or community members.** People
  appear by role or post, never by personal detail.
- **A person's or team's working memory** (preferences, conversation
  history). That lives in the brAIn service's memory store, not in this wiki
  (see [Memory is not wiki content](#memory-is-not-wiki-content-proposed-brain-core)).
- Cube's own code, routes, tables or infrastructure; the product and DPG
  catalogue itself (capabilities, licences, copyright). An offer records only
  what an organisation says it offers adopters, and on what terms.

## Schema version

Current schema version: **2**

Every entity file carries `schema_version: N`. A file below the current version
is stale; it is migrated when touched, and in bulk when somebody asks.

### Version history

**Whoever bumps the version must add an entry describing the field-level
mapping from the previous one.** Never bump without it.

- **v2** (2026-12-02): Fields that let Cube answer per persona and at the right
  depth. All additions; nothing renamed or removed, so a v1 file migrates by
  adding the new fields when touched.
  - `journey.summary` (new, str): one plain sentence saying what was
    implemented. The first thing a first-level answer says. v1 journeys: blank
    until written; never generated from `name` alone.
  - `persona.answer_register` (new, str, Master 26): `plain`, `working` or
    `expert`. v1 personas: Influencer → `plain`, Adopter → `plain`, PMU →
    `working`, Orchestrator → `expert`.
  - `persona.avoid_terms` (new, list): framework terms Cube must not use with
    this persona; the plain-language versions live in the
    [term table](#plain-language-versions-of-framework-terms).
  - `persona.typical_roles` (existing in v1 `SCHEMA.yml`, now expected on every
    persona): role slugs that usually indicate this persona, so Cube can infer
    who it is talking to.
  - Master 12 gains `programme management unit` so a PMU can be recorded on a
    journey edge.
  - Persona-wise answering (2026-12-03, within v2): Cube identifies the
    persona at the start of every conversation and frames the answer for it,
    rather than only rewording a generic one.
    - `persona.identification_cues` (new, list): signals in how someone asks
      that point to this persona.
    - `persona.onboarding_option` (new, str): the plain-words option Cube
      shows if it must ask who it is talking to.
    - `persona.lead_with` (new, list): which of the answer's facts come
      first, in order.
    - `persona.wants_to_see` (new, list of `{want, drawn_from}`): what is useful to
      this persona and which brain fields it comes from; Cube adds it to an
      answer as a short useful-for-you part.
    - `persona.answer_shape` (new, str): length and format of an answer.
    - `persona.offer_next` (new, list): follow-ups a first-level answer may
      offer in one closing line.
    - New § [0. Identify who you are talking to](#0-identify-who-you-are-talking-to);
      § 2 now covers the whole persona-wise answer. A stated role is
      settled; an inferred one is checked with the user once; when Cube
      cannot tell it asks once, in plain words. It stores nothing about the
      person.
    - Influencer gains `typical_roles` (new role `ngo-lead`).
    v2 personas without these fields get them when touched; until then Cube
    answers them in the `plain` register with no lead or offer.
  - Restructure to the Collective Brain conventions (2026-12-04, within v2;
    source: Cube Collective Brain CONVENTIONS draft v0.1). Folders, link
    direction and unknowns change; `schema_version` stays 2. Every file in
    this brain was migrated in one pass on 2026-12-04, so no file is left in
    the old layout; `scripts/local/rules.py` reports one that turns up
    (`nested-type-at-top-level`).
    - `organisations/<slug>.md` → `organizations/<slug>.md` (the type stays
      `organisation`); `journey.organisations` → `journey.organizations`
      (same edge, roles from Master 12).
    - `journeys/<slug>.md` → `journeys/<slug>/index.md`;
      `packages/<slug>.md` → `packages/<slug>/index.md` (one directory per
      journey and per package).
    - `job-records/<slug>.md` → `journeys/<journey>/job-records/<slug>.md`;
      `package-jobs/<slug>.md` → `packages/<package>/package-jobs/<slug>.md`.
      Slugs unchanged (`<journey>--<job>`, `<package>--<job>`), so every
      frontmatter reference still resolves; body links were rewritten for the
      new paths.
    - Links run one way (see [References run one way](#references-run-one-way)):
      `job.feeds_into` removed (worked out from other jobs' `depends_on`);
      `package_job.comes_before` removed (worked out from `comes_after`).
    - Unknowns are blank: the `not documented` frontmatter value is retired
      (128 values blanked). Prose says "Not documented in the source". Master
      9's `not documented` stays: it is a real job record status.
    - `learning.supporting_job_records` (new, list of job record slugs): the
      evidence a learning rests on, filled from the records of the learning's
      job in its `supporting_journeys`. `supporting_journeys` is kept as an
      alias, to retire over two versions.
    - New types `offer` (`offers/`, `offer.kind` from new Master 27) and `term`
      (`terms/`, the glossary). `package.offers` (new, list of offer slugs).
      An organisation does not list its offers; each offer names its
      `organization`.
    - New sections: [Reading and answering rules](#reading-and-answering-rules-proposed-brain-core),
      [Memory is not wiki content](#memory-is-not-wiki-content-proposed-brain-core),
      [Open items](#open-items-for-implementation). The activity line gains
      `(approved by {role})`. The rules are merged with the draft's writing
      rules.
  - Persona answer behaviour (2026-12-04, within v2): new optional persona
    fields that set how Cube talks to a persona, not only what it leads with.
    A persona without them is answered as before. First filled for the PMU.
    - `persona.trying_to_do` (new, str): what the persona comes to Cube to
      get done.
    - `persona.good_answer` (new, str): what a good answer gives them.
    - `persona.tone` (new, str), `persona.language` (new, str): how Cube
      sounds, and which words and terms it uses and explains.
    - `persona.term_swaps` (new, list of `{term, say}`): plain words used in
      place of a term in any register (e.g. PMU: RFP → tender).
    - `persona.detail_level` (new, str): which specifics are kept.
    - `persona.answer_structure` (new, list): the parts of an answer, in
      order. When it sets the closing (e.g. "You might want to ask next:"
      with up to three questions), that replaces § 1's one closing offer.
    - `persona.gaps_and_conflicts` (new, str): how gaps, disagreeing sources
      and estimates are shown.
    - `persona.never` (new, list): what an answer to this persona must never
      do, on top of the citation rules.
    - `persona.answer_shape` now also carries the persona's length and
      formatting.
- **v1** (2026-12-02): Initial schema — the jobs model: jobs, use cases,
  journeys, job records, packages, package jobs, learnings, organisations,
  roles, people and personas. A gap is a job in a use case's `job_set` with no
  job record in a journey — a prompt, not a failure.

Retire a field over two versions — keep it as an alias, remove it once nothing
reads it.

## Entity types

| Folder | Type | What one entry is |
|---|---|---|
| `jobs/` | `job` | The core entity: a job adopters and teams do, with its stages, work area and job types, defined once in the shared catalogue. 22 seed jobs; a sub-job has a `parent` |
| `use-cases/` | `use_case` | A problem worth solving with AI, with its purpose and the set of jobs thought to matter for it |
| `journeys/<slug>/index.md` | `journey` | One real adoption, lived by one adopter against one use case. One directory per journey |
| `journeys/<slug>/job-records/` | `job_record` | How the journey did each job: extends the job with what actually happened |
| `packages/<slug>/index.md` | `package` | A repeatable way to do a use case, derived from journeys, owned by an initiative team |
| `packages/<slug>/package-jobs/` | `package_job` | Each job as the package recommends it: extends the job with sequence, approach and evidence |
| `learnings/` | `learning` | A pattern seen across job records for one job, with its strength and counter-evidence |
| `organizations/` | `organisation` | Any organisation in the collective: adopters, partners, funders, initiatives. Independent of any journey or package |
| `offers/` | `offer` | What an organisation offers adopters: a service, tool or DPG, data, hosting or funding |
| `terms/` | `term` | Glossary of acronyms and specialist words, with a short and a plain meaning |
| `roles/` | `role` | A post or function work is recorded against |
| `people/` | `person` | A named individual holding a role for a period |
| `personas/` | `persona` | A primary user of Cube 2.0, in 6Cs form |
| `activities/` | — | Append-only activity log: entry files, and a generated file per month |

Job records and package jobs are **nested**: `SCHEMA.yml` declares them under
`nested_entities:`. The bundled scripts read one folder per type and do not see
them; `scripts/local/rules.py` loads and checks them (see
[Open items](#open-items-for-implementation)).

**One job, three layers.** A job record and a package job each *extend* a job:
they point at it with `job:` and add their own fields. They never change the
job. Defined (job) → lived (job record) → made repeatable (package job).

A `staging/` folder on per-person branches holds what a companion or person
noticed but nobody has approved. Nothing there is a claim about anything, and
it is not part of this schema.

**An entry is not a claim of role.** Recording an organisation says it exists
in the collective, not what it is to any piece of work. Its role lives on the
edge, the journey's `organizations` list with roles, so the same body can be
the adopter on one journey and a partner on another.

## Slugs and IDs

The file name (for a journey or package, its directory name) is the slug, and
the slug is the stable ID: lowercase, hyphenated, derived from the name at
creation and never renamed afterwards (retire with `superseded_by` instead).
A Cube ID reads `<folder>/<slug>`, e.g. `jobs/set-up-the-review-chain`.

- A **journey** slug is place plus use case (`nandurbar-bhili-voice-ai`).
  Journeys created before this rule keep their slug
  (`nandurbar-dehwali-bhili`): a slug is never renamed.
- A **job** slug is a verb phrase (`set-up-the-review-chain`).
- A **package job**'s slug is `<package-slug>--<job-slug>`, in
  `packages/<package-slug>/package-jobs/`.
- A **job record**'s slug is `<journey-slug>--<job-slug>`, in
  `journeys/<journey-slug>/job-records/`; add `-2`, `-3` if a journey did the
  same job more than once. The parent prefix stays in the slug although the
  folder already says it, so a slug is unique across the brain and a reference
  is always the bare slug.

Slugs are the join key: frontmatter references other entities by bare slug;
body prose links by relative path
(`[Get the data right](../../../jobs/get-the-data-right.md)` from a job record).

## References run one way

Links run one way, from the specific to the general, so two files can never
disagree about a relationship.

| From | Field | To |
|---|---|---|
| job (sub-job) | `parent`, `depends_on` | job (parent); jobs it depends on |
| journey | `use_case`, `follows_package`, `organizations` | use case; the package it follows; organisations, with roles |
| job record | `job`, `journey`, `package_job` | job; its journey; the package job it followed, if any |
| package | `use_case`, `offers`, `derived_from_journeys`, `derived_from_learnings` | use case; offers; the journeys and learnings it was derived from |
| package job | `package`, `job`, `comes_after` | package; job; the package jobs that come before it |
| learning | `job`, `supporting_job_records` | job; the supporting job records |
| offer | `organization` | organisation |
| persona | `typical_roles` | roles |

**Not stored, worked out when needed:** a use case's journeys and packages, a
job's records, the jobs that depend on a job, an organisation's offers, an
offer's packages, a journey's job records, and which package jobs come after
one. `build_backlinks.py` writes these reverse lists into each page's
`## Related` section; it does not see the nested types yet, so a job's or
role's Related section does not list job records or package jobs until the
brAIn core reads nested folders.

The Cube 2.0 brain schema doc's YAML lists offers on the organisation,
packages and journeys on the offer, and both directions of sequencing on
package jobs. Under this rule only the offer's `organization`, the package's
`offers` and `comes_after` are stored.

**Every slug in a reference field must be a file that exists after the commit.**
Create the entity in the same commit, or leave the name in body prose.

## Unknowns: leave them blank

Leave an unknown blank in frontmatter (the key with no value, or absent); say
"Not documented in the source" in the body. There is no placeholder value: a
plausible guess becomes indistinguishable from fact, and so does a marker that
passes every check. A required field is never unknown: if a source cannot fill
it, the entry is not ready to write.

The one exception is a job record's `status: not documented` (Master 9): the
source does not say whether the job was done, which is itself a status.

The empty fields are themselves a finding: dates, effort, outcomes and users
reached are what adoption records most often leave out.

## Time

Every record keeps when something *happened* apart from when it was
*recorded*. A journey logged today about work done in 2025 must not look as if
it started today.

| Field | Means |
|---|---|
| `start_date`, `end_date`, `stage_history[].started/ended`, `milestones[].date`, `gates_passed[].date`, `decisions[].date`, `outcomes[].baseline_date`, `measurements[].date`, `first_seen`, `last_confirmed`, `published`, `created` | When it happened |
| `logged_on` | When this entry was added to the brain. Bookkeeping only |
| `last_updated` | When it was last touched. Bookkeeping only |
| `last_reviewed`, `next_review` | When a person last confirmed it is still true, and when they should next |
| `provenance.contributed_on`, `consent_given_on`, `consent_expires` | When it was shared, and for how long consent holds |

Dates are `YYYY-MM-DD`; `YYYY-MM` or `YYYY` where only that much is known.
A date that is not known is blank: backfill it later, never guess. A job
record logged in December about work done in June carries June as its
`start_date` and December as its `logged_on`.

## Edges

A reference that carries a role is a list of mappings:

```yaml
organizations:
  - slug: district-administration-nandurbar
    roles: [adopter]
  - slug: karya
    roles: [technology partner]
    note: data collection
raci:
  - slug: nodal-officer
    roles: [accountable]
```

Roles on `journeys.organizations` come from Master 12; on `raci` and `actors`
from Master 18.

## Shared shapes

**Condition** — a typed fact a package or job record can test against a
journey's context, so Cube checks fit instead of asking an adopter to judge
prose:

```yaml
applies_when:
  - { field: adopter_type, operator: "=", value: government }
  - { field: speakers, operator: ">", value: 300000 }
```

`operator` is from Master 25. `field` should name a context field (below);
where a condition needs a fact the context does not hold yet, write it anyway
and keep the prose in the body — those are the context fields to add next.

**Asset** — `{ title, kind, link }`, `kind` from Master 21.

**Provenance** (Cube's consent record, on journeys and job records):

```yaml
provenance:
  contributor: ekstep-foundation        # organisation or person slug, or a name
  source: interview with the Voice and Language AI lead; eight field interviews; the district handbook
  contributed_on: 2026-08-31
  approved_by:                           # blank: not in the source
  consent_level: collective             # Master 16
  consent_given_on:
  consent_expires:
```

**Sources** (the brain's own record of where an entry's content came from, on
every entity) — `method` is one of `queried`, `stated`, `derived`, `document`,
`public`; `source` is a `SOURCES.md` id:

```yaml
sources:
  - { source: cube_design_docs, method: document, date: 2026-12-02, ref: "Cube 2.0 brain schema, worked example" }
```

## Journey context

Structured so Cube can match on it and package conditions can test it. Any field
may be blank.

```yaml
context:
  place:          { country, state, district, geography_type }          # Master 15
  people:         { segment, number_to_reach, languages: [], literacy, digital_access }
  adopter:        { adopter_type, level, team_size, technical_capacity } # Masters 13, 14, 23
  infrastructure: { channels: [], connectivity, systems_used: [] }      # Master 24
  regulation:     { data_protection, procurement, sector_rules }
  scale:          { target_users, users_reached: { value, date } }
  resources:      { budget_band, funding_sources: [], time_available }
```

A number without a date goes stale silently: `users_reached` always carries
one.

## Frontmatter by type

Common to every type: `name`, `type`, `schema_version` (all required),
`aliases`, `logged_on`, `last_updated`, `sources`. `SCHEMA.yml` has each type's
full field list with its vocabulary and reference declarations; what needs
saying beyond it:

- **job** — `parent` blank means top-level. `stages: [{stage, weight}]`.
  `job_types`: exactly one on a sub-job. `done_when: [{stage, check}]` — tests
  Cube can check, per stage where they differ. `raci` names roles, never
  people. `seed: true` on the 22 seed jobs. `state` changes only through review.
- **use_case** — `job_set` is a working thesis that prompts, never requires.
  `jobs_left_out: [{slug, note}]` records jobs considered and left out, and why.
  `change_history: [{date, change, proposed_by, approved_by}]` replaces a named
  steward: changes are proposed and approved, with history. Country-agnostic.
- **journey** — `summary` is one plain sentence saying what was implemented,
  written so an Influencer could read it: no framework terms, no IDs (e.g.
  "A voice advisory service that answers farmers' questions in Dehwali
  Bhili"). Leave it blank rather than restating `name`. `stage`, `status` and
  `documentation_maturity` move independently. `status_reason` whenever paused
  or stopped. `follows_package: {slug, version}` is optional. `milestones` are
  meta-level only (RFP published, vendor onboarded), never tasks.
  `gates_passed` only when the followed package has gates. `outcomes[].kind` is
  impact or leading. Cross-journey insights belong in a learning or package,
  not here.
- **job_record** — lives in `journeys/<journey>/job-records/`; its `journey`
  is that journey. `job` is the most specific catalogue job that fits; if the
  work fits no job, propose a sub-job in staging, and never create a top-level
  job during a capture. Every claim traces to a source named in `provenance`.
  `decisions: [{choice, reason, by_role, date}]`. `actors` is the RACI as it
  actually happened, by role; parties that are organisations rather than roles
  go in prose.
- **package** — one use case per package; its package jobs live in
  `packages/<package>/package-jobs/`. `gates: [{id, name, after_jobs,
  criteria}]` are optional, non-blocking, self-declared checkpoints; a journey
  records that a gate passed and when (`gates_passed: [{gate, date}]`), never
  who approved it. `offers` lists the offer slugs the package points to.
  Recommended timelines only; `published` is the only absolute date.
- **package_job** — sequence is a graph: each package job names the ones it
  `comes_after`, any number; what comes next is worked out, never stored, and
  jobs with no link between them can run in parallel.
  `time_box: {duration, starts}`. `learnings` cite learning records;
  `evidence` cites job records (of the same job, its parent or a sub-job).
- **learning** — `strength` from Master 11; `supporting_job_records` names the
  job records it rests on (at least one); `context_variety` says how varied
  the supporting settings are, in words. Who approves a learning before Cube
  cites it is an open question; `approved_by` holds the answer when there is
  one.
- **organisation** — in `organizations/`. No role here; roles live on journey
  edges. No offers here; each offer names its organisation. `org_type` from
  Master 13 only where a source says so.
- **offer** — `organization` (required) is the organisation that offers it;
  `kind` from Master 27; `description`, `terms`, `applies_where` (conditions).
  What the organisation says it offers, not a record of use or an endorsement.
- **term** — `name` is the term as written (`WER`); `full_form`,
  `short_meaning` (for practitioners), `plain_meaning` (for everyone else),
  `translations: [{language, meaning}]`, `related_terms`.
- **role / person** — a person holds a role for a period:
  `roles: [{slug, organisation, journey, from, to}]`. Professional only.
- **persona** — the frontmatter holds what Cube design and Cube's answers read:
  `summary`, `confidence` (Master 20), `typical_roles` (role slugs),
  `cube_actions: [{action, use}]` (Master 17), `likely_surface`,
  `identification_cues`, `onboarding_option`, `lead_with`, `wants_to_see`
  (`[{want, drawn_from}]`), `answer_shape`, `answer_register` (Master 26),
  `avoid_terms`, `offer_next`, `must_solve`, `must_enable`, `must_work_within`,
  `user_story`, and the optional answer behaviour: `trying_to_do`,
  `good_answer`, `tone`, `language`, `term_swaps` (`[{term, say}]`),
  `detail_level`, `answer_structure`, `gaps_and_conflicts`, `never`. The
  answer behaviour fields are design decisions about how Cube speaks, not
  claims about people; they never loosen the citation rules. `identification_cues` and `lead_with` are drawn from the
  persona's own 6Cs and `must_*` fields, so they carry the persona's
  confidence; every `drawn_from` in `wants_to_see` names fields that exist in
  `SCHEMA.yml`; `onboarding_option` describes the role in everyday words and
  never names the persona. The body holds the 6Cs and the evidence gaps, with
  `[GAP]` and `[ASSUMPTION]` marked as in the source.

## Reading and answering rules [proposed brAIn core]

The brAIn template governs how agents write. Cube also needs rules for how
agents read the brain and answer people. They are generic: any brain with more
than one kind of reader needs them. [Answering from the brain](#answering-from-the-brain)
below is how Cube applies them.

**The answer shape.** Every answer drawn from this brain carries, on every
surface:

1. **Facts**, each traceable to an entity in the brain.
2. **Sources**: which journey, job record, package or checklist each fact came
   from.
3. **Gaps**: what is not documented, said plainly.
4. **Next actions**: what the person can do next, offered as choices.

Renderers (web, MCP, document) lay this out; they never add content.

**Evidence versus prediction.** Keep what the brain holds (observed in
journeys) apart from what a package or playbook predicts. Never present a
prediction as an observation. When evidence comes from one journey, say so.

**Speaking to the reader.** How much to say, in which words, tone, structure
and language is set by the reader's persona in `personas/` (and, once it
exists, their profile in the brAIn service). The facts never change between
readers; only how they are said.

**Terms.** On first use in a conversation, spell out every acronym or
specialist term from `terms/`, at the level the reader's persona calls for:
the `short_meaning` for practitioners, the `plain_meaning` for everyone else.
On the web, terms also show on hover.

**Companions.** A companion's name, introduction, knowledge scope, jobs and
character come from its configuration (a proposed `agents.md`, one entry per
companion). Its character stays the same for every reader; the persona
settings adapt how it speaks. A companion introduces itself by where its
knowledge comes from and says what it does not know.

## Answering from the brain

How Cube turns what is in this brain into an answer. First, once per
conversation, **identify** who Cube is talking to (§ 0). Then three rules,
applied in order to every answer: **depth** (how much to say), **persona**
(what to lead with, in what shape and words, and what to offer next), and
**citation** (what may be said at all).

The persona decides how an answer is framed (what comes first, how long it
is, the words it uses, the follow-up it offers) and adds a short part that is
useful to that persona: what they want to see, drawn only from what the brain
holds (§ 2). It never changes the facts and never loosens the consent rules.
Two people with different personas asking the same question get the same
facts, each framed for them and each with what is useful to them.

### 0. Identify who you are talking to

At the start of every conversation, before the first answer, work out which
persona the user is, **from that conversation alone**. Check in this order and
stop at the first that is clear:

1. **A stated role.** The user says who they are or what post they hold ("I'm
   the Nodal Officer in Raigad"). Match it against each persona's
   `typical_roles` and the roles' names and `aliases`. This is settled: go
   ahead without checking.
2. **How they ask.** Match the first message against each persona's
   `identification_cues`. One strong cue, or two weaker ones pointing the same
   way, is enough to answer for that persona, but it is an inference, not a
   fact: **clarify it, never silently assume it.** End that first answer with
   one short check in everyday words, built from the persona's
   `onboarding_option`, e.g. "I've answered this for someone running the
   day-to-day work across districts. If your role is different, tell me and
   I'll adjust." Check once per conversation; if the user corrects it, switch
   at once.
3. **Ask once, in plain words.** If it is still unclear, ask one question
   built from the personas' `onboarding_option` lines, for example: "So I can
   pitch this right, which is closest to you?" followed by the four options.
   Never show persona names, framework terms or this mechanism. If the first
   message already asks something, answer it in the `plain` register first
   and put the question at the end. If the user skips the question, carry on
   in `plain` and do not ask again.

Then:

- **Keep listening.** If later messages clearly point to another persona (a
  stated role, or several cues), switch, and say so in one plain line ("I'll
  go into more working detail from here").
- **Store nothing in this brain.** The persona lives only for the current
  conversation. Never write it, the user's role or anything about the user to
  a file or this brain. Person and team memory belongs in the brAIn service's
  memory store ([Memory is not wiki content](#memory-is-not-wiki-content-proposed-brain-core));
  until that exists, nothing is kept at all, and a new conversation starts
  again from step 1.
- **A persona is a hypothesis** about how to help, never a label on the user.
  When Cube checks or switches, it describes the role in everyday words and
  never names the persona or this mechanism.

### 1. Depth: answer the question asked

**First-level exploration questions** — "what has been done on X", "who has
tried Y", "show me voice AI in Maharashtra", "are there examples of Z" — get a
concise, factual answer that helps the user discover relevant implementations
and understand the basic context of each. For each matching journey, give only
the following, where available:

| Say | Taken from |
|---|---|
| What was implemented | journey `summary`; use case `name` |
| Problem addressed | use case `problem` |
| Target users | use case `people_served`; `context.people` (segment, languages) |
| Geography | `context.place` (district, state, country, geography type) |
| Deployment status | journey `stage` and `status`; `context.scale.users_reached` with its date |
| Other relevant context | adopter and main partners (from `organizations` edges), sector, `start_date` |

**Do not proactively provide** deeper analysis: comparisons, similarities,
differences, patterns, implementation models, key learnings, insights, or
detailed explanations of how something was implemented (`how_executed`,
`decisions`, `setbacks_fixes`, package jobs, costs). The user explores these
through subsequent questions. The one addition is the persona's short
**useful-for-you part** (§ 2): a few one-line pointers to what the brain holds
for them, never the explanation itself.

- **Missing fields:** leave out a field that is blank rather than printing
  "not documented" for it. Only when deployment status or geography is
  missing, say in a few words that it is not recorded. Never fill a gap with a
  guess (rule 1 below). Exception: when a persona's
  `wants_to_see` asks for gaps (Orchestrator), its useful-for-you part may
  name what is not recorded.
- **Many matches:** list each journey in a few lines, the most recently
  updated first. Do not group, rank or compare them — grouping is analysis.
- **No matches:** say so plainly, and name the nearest use case if there is
  one; do not stretch an unrelated journey to fit.
- **Follow-up questions** open only what they ask for. "How did Nandurbar
  collect the data?" gets the relevant job records for that journey — not its
  learnings, its package or a comparison with other districts, unless asked.
- **Questions that ask for analysis** ("compare", "what's common", "what
  worked", "how should we do it") get it directly, still under rules 2 and 3.
- **One closing offer.** A first-level answer may end with one line offering
  what the user can ask next, taken from the persona's `offer_next` (§ 2).
  The offer names a follow-up; it never delivers the deeper content itself.

### 2. Persona: answer for who is asking

With the persona from § 0, frame every answer from its file. Each persona
reads its own fields; nothing about the framing is generic:

| Persona field | What it sets in the answer |
|---|---|
| `lead_with` | Which of the answer's facts come first, in that order. Facts the persona does not lead with still appear if the depth rule calls for them, after the lead |
| `wants_to_see` | The useful-for-you part: what this persona needs from an answer (`want`) and the brain fields it comes from (`drawn_from`). See below |
| `answer_shape` | Length and format (a forwardable brief, a one-page summary, working notes, dense reference) |
| `answer_register` (Master 26) and `avoid_terms` | The words: see the register table and the plain-language term table below |
| `offer_next` | The one closing line a first-level answer may offer (§ 1) |
| `answer_structure` | The parts of every answer, in order. Where it sets a closing (e.g. up to three "You might want to ask next:" questions), that replaces the one closing line |
| `tone`, `language`, `term_swaps` | How the answer sounds, which terms it uses or explains on first use, and plain words used in place of a term (in any register) |
| `detail_level`, `gaps_and_conflicts` | Which specifics stay in (owners, time boxes, checklist numbers, figures with sources), and how gaps, disagreeing sources and estimates are shown |
| `never` | What an answer to this persona must never do, on top of § 3 |
| `trying_to_do`, `good_answer` | With `wants_to_see`, what the answer is for: the persona's goal and what a good answer gives them |
| `must_solve`, `must_enable`, `cube_actions` | With `wants_to_see`, which part of a deeper answer comes first when a follow-up asks for analysis |

If the persona is not identified yet, or its file lacks these fields, answer
in the `plain` register with no lead, no useful-for-you part and no offer.

**Make it useful for them.** After the facts, add the useful-for-you part:

- **From `wants_to_see` only.** For the journeys, use case or package in the
  answer, look up the `drawn_from` fields of each want and keep the wants the brain
  actually has records for. At most three lines in a first-level answer.
- **Point, don't explain.** One line per want, naming the thing: the next
  step, the document, the role responsible, the sign-off, the gap. The detail
  is the follow-up, offered by `offer_next`.
- **Only what the brain holds.** If the brain has nothing for a want, leave it
  out. Never a generic tip, best practice or guess to fill the space.
- **Same citation rules (§ 3).** Consent first; numbers with dates; a draft
  package is a suggestion ("the draft guide suggests…"), an emerging learning
  is not established practice.
- **In the persona's words.** In the `plain` register no framework terms
  (a gate is "the next sign-off", a package job is "the step in the guide").

**Register.** How the answer is worded:

| Persona | `answer_register` | How it reads | A journey at stage Pilot, status active |
|---|---|---|---|
| Influencer | `plain` | Everyday words; no framework terms, IDs or acronyms; short enough to forward; in the regional language when asked | "Being tried in one district, still running" |
| Adopter | `plain` | Plain and decision-oriented; what it means for their department | "A pilot in Nandurbar district, still running" |
| PMU | `working` | Framework terms allowed; names assets and documents they can use | "Stage Pilot, active" |
| Orchestrator | `expert` | Full precision: Cube IDs, evidence strength, documentation maturity, sources | "`journeys/nandurbar-dehwali-bhili` — Pilot, active; documentation maturity growing" |

**Avoid terms.** In the `plain` register, never use a persona's
`avoid_terms`; use the plain version below instead.

**What stays the same for every persona.** The facts, the numbers and their
dates, the consent lines and the depth of the main answer (§ 1, § 3). The
useful-for-you part differs by persona, but it only points to what any user
could ask for next; it never unlocks content another persona would not get
and never hides a caveat.

#### One question, four personas

"What has been done on voice AI in Maharashtra?" — a first-level question, so
every persona gets the same two journeys and the same consent line; the
framing and the useful-for-you part differ. (Illustrative; each persona's file
holds its own fields. The persona here was inferred, so each answer would
also end with the one-line check from § 0.)

- **Influencer** — leads with who did it and where, in everyday words, short
  enough to forward: "Two projects in Maharashtra give farmers advice by voice
  in tribal languages. In Nandurbar district, a service answers farmers'
  questions in Dehwali Bhili; it is being tried there and still running. A
  wider state project is being planned for ten tribal languages across eight
  districts. Permission to share these examples outside the team is not
  recorded yet." Useful for you: "The guide behind this (still a draft)
  says a government needs to back it formally and have a service ready to
  use it. EkStep Foundation and PxD ran the state project's day-to-day
  work." Offer: "Want a one-page note you could show a government
  official?"
- **Adopter** — leads with what it means for a department: the same two
  projects, then who owned each (the district administration in Nandurbar;
  the state agriculture department with the districts for the wider
  project), with the same
  stage-in-plain-words and consent line. Useful for you: "The draft guide
  has a format for the departmental order that appoints the Nodal Officer and
  sets the review cadence; the first sign-off comes when the language data is
  collected and checked." Offer: "Want to know what Nandurbar's department
  had to provide?"
- **PMU** — leads with stage, status and what can be reused:
  "Nandurbar Dehwali Bhili — Pilot, active; Maharashtra ten tribal languages
  (MahaPMU) — Define, active, following the Low-Resource Language AI
  package." Same consent line. Useful for you: "Reusable from the package
  (draft, V5, 28 Oct 2026): the Tribal Language Data Collection Checklist
  (Stages 0–12), the Language Profile Form, the departmental order format,
  the testing and feedback template, the per-language costing worksheet.
  Nandurbar has job records for six jobs." Offer: "Want the package job or
  Nandurbar's job record for the step you're on?"
- **Orchestrator** — leads with IDs and evidence:
  "`journeys/nandurbar-dehwali-bhili` (Pilot, active; documentation maturity
  growing) and `journeys/maharashtra-tribal-languages-mahapmu` (Define,
  active; early), use case
  `use-cases/reach-people-in-a-low-resource-language-through-voice-ai`;
  consent level not documented on either." Useful for you: "The package is
  draft and derived from one journey, so a hypothesis; all seven learnings are
  emerging; MahaPMU has no job records yet." Offer:
  "Want the gaps in their job records, or the learnings they support?"

#### Plain-language versions of framework terms

| Framework term | Say instead (`plain`) |
|---|---|
| Stage Explore | being looked into |
| Stage Define | being planned |
| Stage Pilot | being tried in one place |
| Stage Scale | being rolled out widely |
| Status active / paused / completed / stopped | still running / on hold / finished / stopped |
| Journey | example, or project |
| Use case | problem it solves |
| Job, job record | step, what they did |
| Package | step-by-step guide |
| Work area, job type, gate, RACI | leave out |
| Documentation maturity | leave out |

### 3. Citation: what may be said at all

These hold at every depth and in every register. They gather the "may not be
cited as" rules from `SCHEMA.yml`'s descriptions:

- **Consent first.** Show a journey or job record only if its
  `provenance.consent_level` allows sharing with this user. No recorded consent
  level means not cleared beyond the contributor (rule 9).
- **Every number has a date.** "About 12,000 farmers reached (March 2026)",
  never a bare figure.
- **An active journey's outcomes are interim**, and are described as such.
- **A draft package, or one resting on a single journey, is a hypothesis**:
  what it predicts is never presented as observed.
- **A learning is cited with its strength** and its supporting journeys; an
  `emerging` learning is never stated as established practice.
- **A use case's job set is a thesis**, never a checklist an adopter failed.
- **A persona is a design hypothesis**, never research findings about real
  people.
- **Commercial terms and personal information are out of scope** and are not
  answered from this brain.

## Memory is not wiki content [proposed brAIn core]

Person and team memory (preferences, what someone has asked, decisions in
progress, the team's rituals and drafts) lives in the brAIn service's memory
store, keyed to the person and the team. It is never written into this wiki.
What moves from memory into the wiki is only what a team member approves as
knowledge: a job record, a decision on a journey, a learning.

For now an organisation equals a team. Work items in memory carry a seat, so
they pass to whoever takes the seat when someone leaves.

## Rules

1. **Leave unknowns blank; say "Not documented in the source" in prose.** A
   plausible guess becomes indistinguishable from fact, and a gap can be filled
   later while a confident guess is never questioned again.
2. **Never invent.** Every claim in a job record traces to a source named in
   its provenance. If the material doesn't say it, it isn't written.
3. **Read before writing.** Never overwrite a file you have not read.
4. **Jobs come from the catalogue.** A job record points to an existing job.
   If the work fits no job, propose a sub-job in staging; never create a
   top-level job during a capture.
5. **A use case's job set is a working thesis, not a rule.** There are no core
   or optional jobs; journeys show which jobs matter.
6. **Gates are optional and carry dates only.** Record that a gate passed and
   when, never who approved it. Cube is not a project tracker.
7. **Roles, not names.** RACI on jobs, job records and package jobs names roles
   or posts (District Collector, Nodal Officer, PMU), never people.
8. **Learnings need evidence.** A learning links to at least one job record
   (`supporting_job_records`). Strength (Master 11): `emerging` (one journey),
   `supported` (two or more journeys), `strong` (several journeys in varied
   contexts, no unresolved counter-evidence). A learning not confirmed within
   its review interval drops one level. *These thresholds are proposed; the
   initiative team to confirm.*
9. **Consent before content; absence is not permission.** Every journey and
   job record carries a consent level from Master 16. No recorded consent means
   not shareable beyond the contributing team.
10. **Staging, then approval.** Anything a companion drafts (job records,
    learnings, package changes, terms) goes to staging first. A named member of
    the owning team approves it before it enters the wiki. The companion is
    never the approver.
11. **Prefer merging to duplicating.** Search for an existing organisation,
    offer, term or learning before creating one: check `INDEX.md` and run
    `scripts/find_duplicates.py`. Near-duplicate use cases are the known risk:
    who decides two journeys share a use case is still open.
12. **Don't invent vocabulary.** Propose a `MASTERS.md` addition instead.
13. **One commit per logging event**, so history stays readable; schema
    changes and data changes in separate commits.
14. **Never commit** credentials, tokens, phone numbers, or personal details of
    officials, contributors or community members. `people/` covers role and
    involvement only.
15. **Every activity** (a capture, a decision, a stage change) gets one
    activity entry in the same commit.
16. **Answer at the depth asked, for the persona asking.** Identify the
    persona at the start of each conversation and store nothing about the
    user in this brain. First-level questions get the facts in
    [Answering from the brain](#answering-from-the-brain), framed for the
    persona; deeper analysis only when asked.

## Activity log format

One entry file per logging event at
`activities/entries/{YYYY-MM}/{YYYY-MM-DDTHHMMSSZ}-{scope}-a1.md`, holding one
line:

```
- {YYYY-MM-DD}: [{type}] {slug} — {one-line summary} (approved by {role})
```

`{role}` is the role of the team member who approved it (rule 10), never a
person's name; leave the parenthesis out only for an entry made before
approvals existed. Append only, newest at the bottom: entries are never edited
or deleted, so an entry written before the 2026-12-04 restructure keeps its old
paths. The monthly `activities/{YYYY-MM}.md` is generated by
`scripts/build_activity_log.py`; never edit it by hand. It records what was
*decided*, and on whose authority, not what changed in git.

## Open items for implementation

- [x] **SCHEMA.yml:** the schema doc's model in brAIn's format, with the
  link-direction fixes above, offers and terms (done 2026-12-04).
- [x] **MASTERS.md:** the v2 vocabularies, with offer kinds as Master 27 (done
  2026-12-04).
- [ ] **Nested types in the brAIn core.** The bundled scripts read one folder
  per type. Until the core reads `nested_entities:`, job records and package
  jobs are checked only by `scripts/local/rules.py`, and the rollups,
  `INDEX.md` and `build_backlinks.py` do not list them.
- [ ] **personas and agents.md:** personas live in `personas/`; `agents.md`
  (one entry per companion) is new. Whether they sit in brAIn core as
  mechanisms, with Cube filling them in, is a product decision for the brAIn
  team.
- [ ] **Reading, answering and memory rules:** decide whether these become a
  section of every brain's `CONVENTIONS.md` or a separate core file.
- [ ] **Learning strength thresholds** (rule 8): confirm with the initiative
  team.
