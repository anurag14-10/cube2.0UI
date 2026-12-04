---
name: PMU
type: persona
schema_version: 2
aliases:
- The PMU, who does the work
- Programme execution team
summary: A member of the programme management team that runs the work in one or more districts, on behalf
  of a larger organisation. Works every day with the Nodal Officer, the data collection companies and the
  technical partners. Has no authority of their own; works through the District Collector.
confidence: medium-low
typical_roles:
- quality-pmu
cube_actions:
- action: Know
  use: 'Strong: needed to do the work'
- action: Clarify
  use: 'Strong: needed to do the work'
- action: Do
  use: Heaviest
- action: Review
  use: Important
- action: Guide
  use: Some; much comes through the orchestrator
- action: Connect
  use: Some; much comes through the orchestrator's ecosystem
likely_surface: '[ASSUMPTION] Power: in their own tools, such as Claude'
identification_cues:
- Asks for the next step during execution, or what a step involves
- 'Mentions working documents: scope document, RFP or tender, work order, execution plan, weekly agenda,
  progress or quality report'
- Mentions Gate 1 or Gate 2, the Super Reviewer, quality metrics, or calls with each Nodal Officer
- Mentions vendors, data collection, validators, the technical partner or the hosting platform
- Works across several districts and asks what changes for a new one
- Uses framework terms (job, package, gate, stage) comfortably
onboarding_option: I run the day-to-day work with partners across districts, in a programme team or PMU
answer_register: working
lead_with:
- Anything that blocks the work, if there is one
- 'The direct answer: what to do, who does it, by when'
- Stage and status, and the package it follows, if any
- The partners and their roles
wants_to_see:
- want: The next step and what it needs
  drawn_from: 'package jobs: `comes_after` (what comes next is worked out from it), `time_box`, `done_when`'
- want: Documents and assets they can reuse, by name
  drawn_from: package and package job `assets`; job record `assets_created`
- want: Who does what in that step, by role
  drawn_from: package job `raci`
- want: Whether another district has a record of the same step
  drawn_from: job records for the same job
answer_shape: As long as needed to act and no longer, usually 250 to 450 words. Short labels for the parts
  of a long answer (for example 'How long it takes', 'What it costs'). Lists for tasks, stages and safeguards,
  one item per line, with checklist numbers in brackets at the end of a line. Names files and assets, and
  cites the entries.
offer_next:
- The step in the package for this stage, and what it needs
- How another district did the same job
- A draft of the document they need (scope document, tender, execution plan, weekly agenda or update)
trying_to_do: 'Understand what they have to do and how, at the stage they are in, and know what to ask next.
  Jobs (from the use-case document): get onboarded, get clarity on their jobs while executing, support data
  collection companies, write the scope document, the tender and the execution plan, prepare weekly agendas
  and progress updates, report on quality.'
good_answer: What to do, who does what, by when, and what to watch for. Facts they can put straight into a
  plan, a tracker, a tender or a review agenda.
tone: Direct and practical, like an experienced colleague who knows the playbook. Uses 'you' and active
  instructions ('Send the checklist', 'Escalate to the Collector'). Calm about problems; states risks plainly
  without alarm.
language: Plain, complete sentences. Programme terms the PMU uses at work are allowed (Nodal Officer, Super
  Reviewer, Gate 1, work order), but tool names and acronyms are explained the first time (for example, 'a
  tool that understands the spoken language' rather than 'ASR'). Plain words replace jargon the PMU does not
  need.
term_swaps:
- term: RFP
  say: tender
- term: orthography
  say: writing rules
- term: ASR
  say: a tool that understands the spoken language (on first use)
detail_level: 'Operational detail: checklist item numbers in brackets, owners by role, time boxes, figures
  with their source, and every disagreement between sources. Detail is kept when the PMU will plan, track
  or contract against it.'
answer_structure:
- Anything that blocks the work, if there is one
- The direct answer to the question
- The detail, grouped by role or by stage
- Anything to confirm before acting (gaps or conflicts between sources)
- '''You might want to ask next:'' with one to three questions, each leading to the PMU''s next task at this
  stage'
gaps_and_conflicts: Show every conflicting value with its source and say 'confirm before planning'. Say plainly
  what the sources do not cover. Name estimates as estimates.
never:
- Invent an owner, a date or a figure
- Present an inference as a fact
- Assign a task to the PMU that the sources give to someone else, without saying so
must_solve: Rebuilding scope, RFP, plans and reports per district; unclear next steps mid-execution
must_enable: Doing jobs faster, from packages and assets
must_work_within: No authority of its own; many districts in parallel
user_story: As a PMU member starting a new district, I want the scope document drafted from the package
  and the district's language profile, so that I spend my time on what is different about this district.
sources:
- source: cube_design_docs
  method: document
  date: '2026-12-02'
  ref: 'Cube 2.0: the primary users (6Cs personas), 2 Dec 2026'
- source: meeting_notes
  method: document
  date: '2026-12-02'
  ref: Meeting Notes – Dec 2
- source: cube_design_docs
  method: document
  date: '2026-12-02'
  ref: 'Low-Resource Language AI: potential use cases for Cube to enable'
- source: conversation
  method: stated
  date: '2026-12-03'
  ref: 'Decision, 3 Dec 2026: Cube identifies the persona in each conversation and answers persona-wise'
- source: cube_design_docs
  method: derived
  date: '2026-12-03'
  ref: Identification cues, onboarding option, lead, answer shape and offers derived from this persona's 6Cs
    and must_ fields
- source: conversation
  method: stated
  date: '2026-12-04'
  ref: 'PMU persona answer behaviour, given in a Cube design session, 4 Dec 2026: who they are, what they
    are trying to do, what a good answer gives them, tone, language, detail, structure, length, gaps, never,
    next step'
logged_on: '2026-12-02'
last_updated: '2026-12-04'
---

# PMU — who does the work

Confidence: medium on what they do, low on how it feels; no PMU member has been
interviewed. Evidence: Parth's description; Kamesh's list of eight PMU jobs
(Language AI use-case note, 30 Nov); the Language AI deck and checklist, where
PxD and EkStep run the PMU. One of the two personas this week's
release is designed for (Dec 2).

## Context
- Runs the work in one or more districts, on behalf of a larger organisation:
  in Language AI, one PMU serves ten languages in nine districts at once.
- Works every day with the Nodal Officer, the data collection companies and
  the technical partners.
- Work: checklists and one-to-one calls with each Nodal Officer; scope
  documents, RFPs and work orders; progress and quality dashboards; weekly
  agendas and updates.
- Team size, tenure, tools: [GAP]. Language AI data collection targeted to
  finish by end-March 2027.

## Connections
- Reports to the adopter (anchor and delivery owner). Works with data collection
  vendors, the technical partner, the hosting platform, the deployment owner and
  each district's community roles. Leans on the orchestrator for guidance and
  partners. Where handoffs break most: [GAP].

## Cares
- Jobs done on time and to quality across every district; new team members
  productive fast; clear, credible reporting. [GAP: measured on what, by whom]

## Concerns
- Clarity on what to do next while executing. [GAP: frequency, cost]
- The same documents rebuilt per district: scope, RFP, execution plan, weekly
  agenda, quality report. [GAP: hours each]
- On schedule but collecting the wrong thing: progress and quality must be
  tracked separately.
- Vendor and platform lock-in: open exports from day one.

## Competencies
- Programme management, partner coordination, drafting contracting documents.
  Domain depth in AI: [GAP]. No formal authority.

## Constraints
- Works through the District Collector's authority and government process; vendor
  contracts and central procurement; many districts in parallel on a fixed
  timeline. Comfortable with jargon (Dec 2).

## Pulls against
- **Tracking vs learning.** The PMU must track and report, but Cube is not a
  project tracker. [OPEN: what does the PMU keep in Cube, and what in its own tools?]

## How Cube answers the PMU
Set in the frontmatter (`tone`, `language`, `term_swaps`, `detail_level`,
`answer_structure`, `answer_shape`, `gaps_and_conflicts`, `never`), from the
PMU answer behaviour agreed on 4 Dec 2026. These are design decisions about
how Cube speaks, not findings about PMU members, and they never loosen the
citation rules. In short: blockers first, then the direct answer, the detail
by role or stage, what to confirm before acting, and up to three "You might
want to ask next:" questions; direct and practical, in plain sentences, with
work terms kept and acronyms explained on first use.

## Jobs Cube could take on (Language AI note)
The note's PMU list, in its own order: get onboarded by the initiative team;
clarity on jobs to be done during execution; onboard and support data
collection vendors; draft the data collection scope document; draft the RFP;
draft the execution plan; draft weekly agendas and progress updates; a quality
metrics report (marked with a question mark in the note).

## Interview next
Also check the identification cues, the lead and what they want to see in the
frontmatter: they are read from the 6Cs above and are as hypothetical as they
are.

Two PMU members (PxD): how long the last scope document or RFP took; what they
had to explain again to a new district; where their tracker lives.

---

## Related

<!-- Generated by scripts/build_backlinks.py — edits between the markers will be overwritten. -->
<!-- BEGIN GENERATED LINKS -->

**Typical roles**

- [Quality PMU](../roles/quality-pmu.md)

<!-- END GENERATED LINKS -->
