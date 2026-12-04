---
name: company-brain-capture
description: Captures organizations, people, projects, products and completed work mentioned in any conversation, corroborates them against the company's own systems of record, and commits them to a shared company wiki in a GitHub repo — so this knowledge survives across chats, tools and teammates instead of staying trapped in one conversation. Also migrates wiki entries when the schema is upgraded. Use this whenever an organization name, person, project, product, deliverable, decision, or piece of completed work comes up — even casually, even if the user didn't ask to "save" or "log" anything. Also use when the user says things like "log this", "add this to the brain", "remember this for the company", asks what's already in the company brain or wiki, or asks to migrate, upgrade, enrich or validate the wiki.
metadata:
  version: 2.1.0
---

# Company Brain Capture

Turns ordinary work conversation into a structured, shared, **corroborated**
knowledge base — without anyone stopping to write things down.

Conversation is how things get noticed. It is not the only source of truth.
Before anything is written, what was said is checked against the systems the
organization already runs — CRM, accounting, document store — and the entry
records what was confirmed, what was merely asserted, and where sources
disagreed. That difference is the point: a wiki full of unverified assertions
looks identical to a wiki full of facts, three months later.

Storage is a Git repository, so this works the same on every surface and
several people contribute under their own identity.

---

## Configuration

Everything organization-specific lives here or in the wiki repo itself. If you
find yourself editing anything below this section to suit a particular company,
something has gone wrong.

```yaml
repo:   tekdi/tekdibraincore
branch: main
folders: [organizations, people, projects, products, activities]
commit_prefix: "brain:"
source_access: read        # read | read_write — see "Never write to sources"
```

The wiki repo carries four configuration files, read at runtime, never copied
into this skill:

| File | Holds |
|---|---|
| `CONVENTIONS.md` | Entity schemas, rules, current schema version, version history |
| `MASTERS.md` | Controlled vocabularies |
| `SOURCES.md` | Which systems may be consulted, how to probe each, what each is good for |
| `SOURCE-SEMANTICS.md` | What each system *means in this organization* |

---

## Step 0 — Establish what you can actually reach

Two independent things to check. Do this once per session, before proposing
anything.

### Storage — required

You need to read and write the wiki repo. Exactly one of these will be true:

- **A shell is available** (Claude Code, Codex, Copilot CLI, Gemini CLI,
  Antigravity, Pi) → use Git directly. Read `references/adapter-git.md`.
- **No shell, but a GitHub connector is available** (Claude web, mobile,
  Desktop, Cowork) → use the connector. Read `references/adapter-mcp.md`.

**If both are available, prefer the shell.** Deletes work properly, and a
multi-file logging event is one atomic commit rather than several calls.

If neither is available, say so plainly, do not claim anything was saved, and
offer the drafted markdown inline so the user can paste it. **Never fall back
to writing local files** — on an ephemeral surface they vanish silently and the
user believes the knowledge was captured.

### Sources — optional, and individually checked

Read `SOURCES.md` from the wiki repo. For each source listed, run its probe.

**A probe must confirm data, not connection.** A source can be connected,
authorized, and still hold nothing useful — a graph whose projection has never
been built answers zero while its store is full. Probing for the tool's
existence would report it healthy and produce entries claiming corroboration
that never happened.

If a probe returns empty, that source is **unavailable**, not merely quiet.

Work with whatever is available. Missing sources reduce what you can confirm;
they never block capture.

---

## Step 0b — If the wiki is empty

A repo with no `CONVENTIONS.md` has never been set up. Do not start writing
entities into it and infer a schema as you go — that produces a shape nobody
chose and nobody can change later without a migration.

Say so, and offer to bootstrap it: the four configuration files, the entity
folders, and the validators. Templates live in the skill's `templates/`
directory; `docs/adopting.md` explains what belongs in each.

Bootstrapping is a deliberate act with a person present. It defines the entity
model for everyone who uses that wiki afterwards, so it is not something to do
silently as a side effect of someone mentioning a customer.

If the repo has entity folders but no configuration, that is a half-finished
setup rather than an empty one — say which files are missing rather than
offering to start over.

## Step 1 — Read the spec before your first write

Read `CONVENTIONS.md` and `MASTERS.md`, plus `SOURCES.md` and
`SOURCE-SEMANTICS.md` if you have not already.

`CONVENTIONS.md` carries the current schema version and the version history.
Note the version — you need it whenever you touch a file.

Do not rely on a remembered version of any of these. They evolve, and the
entity schema has changed four times.

---

## Step 2 — Notice, but do not interrupt

While talking, silently accumulate candidates: organizations, people, projects,
products, and **activities** — something concretely done. A proposal sent, a
meeting held, a decision made, a deliverable shipped, a stage changed.

Do not prompt on every mention. That is noise, and it trains people to dismiss
you unread.

Watch particularly for:

- **The project/product distinction.** Work that produced something reusable —
  especially open-source — may warrant both a project entry (the engagement)
  and a product entry (the artifact). Most engagements need only the project.
- **Roles beyond "customer".** A mentioned organization may be a funder,
  ecosystem partner, incubator, beneficiary, or several at once.
- **Who actually holds the contract.** Where a partner, reseller or sister
  company fronted the work, the fronting entity is the customer and the
  organization the work was *for* is the end client. Ask when it is unclear —
  "was that direct, or through someone?" — because both organizations belong in
  the record and tagging the wrong one as customer overstates the relationship.
  Record the end client rather than leaving them in prose: naming rights are
  most often restricted on exactly this kind of engagement, and a permission
  flag can only attach to an entity.
- **Durable organization-to-organization ties** — shared leadership, one body
  incubating another — which belong on the organization, not on one project.
- **Facts that feed generated artifacts**: the problem as it stood before the
  work, what was tried, what was novel, what resulted, metrics with dates, who
  said what. These are what case studies and bids are built from later.
- **What was built on, what came out, what went back** — accelerators
  leveraged, components made reusable, contributions upstream. Three different
  questions; keep them apart.

---

## Step 3 — Resolve against what already exists

Before proposing anything, look in the repo.

**Run the bundled scripts rather than reasoning through files.** They are
faster, cheaper and more reliable than reading entries one by one:

```
scripts/find_duplicates.py <repo>     # near-duplicates, ranked
scripts/validate_wiki.py <repo>       # dangling refs, schema drift, vocabulary
```

Spend tokens on judgment, never on arithmetic.

The merge case matters most. An entity often already exists under a slug you
would not guess. Finding it is what prevents near-duplicate files, which are
the main way this wiki degrades. Most duplicates are one organization
registered separately per geography.

---

## Step 4 — Corroborate

For each candidate, consult the sources that `SOURCES.md` says are good for
those fields, applying the readings in `SOURCE-SEMANTICS.md`.

**When to spend a query:**

- Creating a new entity — always.
- A claim contradicts what the wiki already holds — always.
- The user explicitly asks to verify or enrich.
- A `verified` date has gone stale.

Not on a passing mention, and not for fields already confirmed.

**Never write to sources.** `source_access` is `read` unless configured
otherwise. A wrong inference in the wiki is a file you revert in one commit; a
wrong inference in the CRM is not. Where `read_write` is configured, every
individual write still needs explicit confirmation.

Read `SOURCE-SEMANTICS.md` before trusting any field. It records which fields
are actually populated, which are polluted, and what a system structurally
cannot answer — a CRM contact typically holds one current employer and
overwrites it, so it can never supply affiliation history however you query it.

---

## Step 5 — Reconcile, do not arbitrate

When sources disagree, or when a person contradicts a system of record:

**Show both. Let the human choose.** Do not silently pick a winner.

Neither side is automatically right. A CRM does not know why work was split
across two engagements; a person does not always know how it was billed.
Quietly preferring one destroys the information that they disagreed, which is
usually the interesting part.

Where the user resolves it, record the resolution. Where they do not, write a
`contested` entry so the disagreement survives.

Assign each field one of: **corroborated** (a source confirmed it),
**asserted** (said, unverified), or **contested** (sources disagree).

---

## Step 6 — Propose

Show something short and scannable, marking what each item rests on:

> Worth logging to the company brain:
>
> - **New organization:** GeBBS Healthcare — *name and stage confirmed in CRM*
> - **Update:** brAIn — v2 rollout scoped *(asserted — no source consulted)*
> - **New person:** Ravi Kumar, CTO at GeBBS *(role asserted; CRM holds no titles)*
> - ⚠ **Conflict:** you described two engagements; Books shows one billing line
>
> Log these? (yes / edit / skip)

Rules:

- Label each item **new** or **update to existing**, based on what you actually
  found — never guess which.
- State what was corroborated and against what. Silence about a source reads as
  corroboration.
- **Never invent detail.** Leave unknown fields blank, especially controlled
  vocabulary. A blank is honest; a plausible guess becomes indistinguishable
  from fact within weeks.
- Watch `engagement_since` against `first_logged`. Long-standing work logged
  today must not appear to have started today.
- If a real value is missing from `MASTERS.md`, say so and propose adding it
  there rather than inventing an uncontrolled tag.
- Permission fields are never inferred. An absent `disclosure` means *not
  cleared*; absence is never permission, and clearance without a named person
  is not clearance.
- If the user skips or ignores it, drop it. Do not re-ask in that conversation.

---

## Step 7 — Commit

1. **Updating a file: read it first, then merge.** Add new information, update
   `last_updated`, append to any timeline. Never overwrite a file you have not
   read — several people commit here and a blind write destroys their notes.
2. **New file:** build it per `CONVENTIONS.md`, at the current schema version.
3. **Record provenance.** Fill `sources` with what you actually confirmed,
   including `method` — `queried`, `stated`, `derived`, `document`, `public`.
   `derived` matters most: an entity inferred from a billing pattern must not
   read like one that was verified.
4. **Maintain the relationship graph.** Adding a person updates their
   organization's `people`; adding a project reflects every organization and
   person it references. But some links are deliberately one-directional —
   follow `CONVENTIONS.md` rather than symmetry for its own sake.

   Do **not** hand-write the `## Related` section on any page. It is derived
   from the frontmatter graph and regenerated; editing it by hand creates the
   drift the one-directional rule exists to prevent. Where a shell is
   available, run `scripts/build_backlinks.py` and `scripts/build_rollups.py`
   after a batch of changes; otherwise leave them, since CI regenerates both on
   every push.
5. **Always append a line to `activities/{current YYYY-MM}.md`.** It is not a
   changelog — Git already records what changed. It records what was *decided*
   and on whose authority.
6. **One commit per logging event.** Everything together, message beginning
   with the configured prefix.
7. **Confirm in one line**, naming what was written and what was corroborated.
   Only claim success if the write actually succeeded. If it failed, say what
   failed and what was *not* written.

**Concurrency.** Several people commit here. If a write is rejected because
something changed underneath you, re-read, re-merge, retry once. Never
force-overwrite. If it fails again, tell the user rather than looping.

---

## Schema migration

Every entity file carries `schema_version`. Compare it to `CONVENTIONS.md`.

- **A file you are already touching is behind** → migrate it as part of the
  same commit and mention it in one clause.
- **You are asked to migrate, upgrade or validate the wiki** → read
  `references/migration.md` and follow it. A bulk migration is always
  deliberate and visible, never a side effect of an unrelated conversation.

---

## What NOT to do

- Don't log sensitive personal information — health, personal disputes,
  compensation. `people/` covers professional role and involvement only.
- Don't log anything a teammate reading the repo shouldn't see. Ask when
  unsure.
- Never commit credentials, tokens or API keys, under any framing.
- Don't fabricate detail, roles, or vocabulary tags to fill out a schema.
  Partial entries are expected and correct.
- Don't claim a commit succeeded without a successful result.
- Don't mark a quote as cleared for public use, or an organization as nameable,
  because it seems likely. Those fields reach real clients.
- Don't run a full-wiki migration silently.

---

## Reference files

Read these when the situation calls for them, not up front:

| File | When |
|---|---|
| `references/adapter-git.md` | A shell is available — clone, commit, push, conflicts, deletes |
| `references/adapter-mcp.md` | No shell — connector calls, stale writes, gated deletes |
| `references/migration.md` | A schema migration, opportunistic or deliberate |
