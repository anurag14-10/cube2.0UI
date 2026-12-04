# Sources — Cube 2.0 brain

Every source the brain may consult when corroborating what was said in
conversation. `SOURCE-SEMANTICS.md` says what each one *means* here.

The `id` of each source appears in entity data (`sources[].source`), so these
identifiers are part of the record. Renaming one orphans every reference to it.

As of 2026-12-02 there is **no system of record** for Cube 2.0 content: no CRM,
database or API holds journeys, jobs or packages. Every source below is a
document or a conversation, consulted by reading it. So nothing here is
`authoritative`, nothing is audited automatically, and corroboration means a
person or an agent read the document and cites it.

## Rules that apply to every source

**Read-only.** Nothing here is ever written to by the brain.

**A probe must confirm content, not access.** Opening a document that has been
emptied, or a folder that holds only an index, is not corroboration. If the
probe returns nothing relevant, the source is unavailable for that fact.

**Say which sources were used.** Silence about a source reads as corroboration.

---

## Registry

### `conversation`

| | |
|---|---|
| **What** | What a contributor, adopter, PMU member or orchestrator says in a session with Cube or with the team |
| **Access** | `read` |
| **Cost** | cheap |
| **Probe** | The statement is in the current transcript, attributable to a named speaker |

**Trust for:** why something was done, who championed it, what was decided and
by which role, setbacks and how they felt — anything no document records.

**Do not trust for:** dates, figures and counts without a document behind them.
Its weakness is that it is unrepeatable, not that it is unreliable. Record as
`method: stated`.

### `cube_design_docs`

| | |
|---|---|
| **What** | The Cube 2.0 design documents: the design note, the brain schema doc (use cases, journeys, packages, jobs), the schema map, and the 6Cs persona doc |
| **Access** | `read` |
| **Cost** | cheap |
| **Probe** | The document opens and contains the section being cited (a heading or table, not just its title) |

**Trust for:** the model itself — definitions, the 22 seed jobs, vocabularies,
the worked example — and persona drafts.

**Do not trust for:** the seed jobs' job types and stages (marked "our first
reading" in the source, pending team correction); persona cares, concerns and
Cube-action weights marked `[ASSUMPTION]` or `[GAP]`.

### `meeting_notes`

| | |
|---|---|
| **What** | Notes of Cube team working sessions (e.g. Meeting Notes – Dec 2), including decisions, open questions and action items |
| **Access** | `read` |
| **Cost** | cheap |
| **Probe** | The notes hold a Decisions or Key facts entry for the point being cited |

**Trust for:** decisions about the model and the product, and when they were
taken; open questions.

**Do not trust for:** facts about journeys — notes record what was *said* about
them, second-hand. Items marked tentative are not decisions.

### `initiative_material`

| | |
|---|---|
| **What** | Material an initiative team shares from its own work: folders, decks, checklists, handbooks, interview notes (e.g. the Language AI deck and checklist, a district handbook) |
| **Access** | `read` |
| **Cost** | moderate |
| **Probe** | The named document is shared with the brain's contributors and contains the passage cited |

**Trust for:** what a journey actually did — organisations and their roles,
stages, decisions, setbacks, assets, figures with their dates.

**Do not trust for:** outcomes it does not measure, or anything outside the
initiative's own adoptions. Consent to share follows the contributor's consent
level, not the document's availability.

---

## Where authority sits

| Field | Ask |
|---|---|
| Model definitions, vocabularies, seed jobs | `cube_design_docs`, then `meeting_notes` for later decisions |
| Journey facts (organisations, stage, dates, context, figures) | `initiative_material` |
| Why a decision was taken, by which role | `conversation`, `initiative_material` |
| Persona content | `cube_design_docs`, until interviews exist |

No source can fill these. A person decides them:

```yaml
never_automated:
  - journeys.provenance        # consent is given by the contributor, never inferred
  - job_record.provenance      # nested in journeys/<slug>/job-records/
  - learnings.approved_by      # who may let Cube cite a learning is a human call
  - use-cases.change_history   # approvals are recorded as they happen
```

## What the trust levels mean

| Level | What it permits |
|---|---|
| `authoritative` | Defines the field; the only level that may fill a blank. Not used in this brain yet. |
| `corroborating` | Confirms a value the brain already holds, and surfaces disagreement. Writes nothing. |
| `advisory` | May only suggest. The default for every field not listed. |
| `unusable` | Structurally cannot answer for the field. |
