# Masters — Cube 2.0 brain

The controlled vocabularies every record is tagged against, so every record uses
the same words. Sources: the Cube 2.0 brain schema doc's vocabulary table and
the Dec 2 meeting decisions ("vocabularies accepted for now; they will evolve as
actual journeys come in"). Where a list below goes beyond those sources, its
note says so — those are proposals for the team to confirm.

## Writing terms so they can be checked

These are read by people *and* by scripts:

- **One term per bullet.** A term followed by prose on the same line is read as
  prose and is invisible to every check. Use `Term — explanation`.
- **Keep prose out of value lists.** Notes go in their own paragraph.
- **Use the term exactly as written here**, including its capitalisation.

## Leaving a field blank is legitimate

If nothing fits, propose adding a term. Do not invent one: an uncontrolled tag
looks authoritative and matches nothing. Where a source is silent, leave the
field blank rather than guessing; in prose, write "Not documented in the
source". There is no placeholder value: a blank field is the honest unknown.
The one exception is Master 9, where `not documented` is a real status of a
job record (the source does not say whether the job was done).

---

## 1. Stage

Where an adoption is in its life. Used by journeys, job records, a job's stages
and its done-when checks.

- Explore
- Define
- Pilot
- Scale

---

## 2. Work area

A dimension of the job: where the work sits. Work area follows the job, not
the writer's view of it.

- People and problem
- Solution
- Institution
- Ecosystem

---

## 3. Job type

A dimension of the job: the nature of the work, independent of stage. Recurring
kinds of work, not steps. A sub-job takes exactly one; a top-level job lists the
types its sub-jobs cover.

- Discover
- Decide
- Deliver
- Operate

---

## 4. Stage weight

How strongly a job belongs to a stage. A stage where the job is not relevant
is simply absent. Open question (Dec 2): whether to keep per-job stage weight
at all.

- primary
- secondary

---

## 5. Job state

Jobs change rarely, and only through review.

- draft
- approved
- retired

---

## 6. Use case state

- draft
- approved

---

## 7. Journey status

Is the journey still going? Independent of stage.

- active
- paused
- completed
- stopped

---

## 8. Documentation maturity

How well a journey's RECORD is evidenced — not how mature the adoption is. A
journey stopped at Pilot can be well-evidenced, which makes it valuable.

- early
- growing
- well-evidenced

---

## 9. Job record status

- done
- partly done
- not done
- not documented

---

## 10. Package state

- draft
- in review
- approved
- retired

---

## 11. Learning strength

- emerging
- supported
- strong

---

## 12. Organisation role in a journey

The role sits on the journey's edge, never on the organisation.
`programme management unit` added in schema v2 so the body running a PMU can be
recorded on the journey edge; an organisation can hold it alongside
`initiative`.

- adopter
- initiative
- programme management unit
- technology partner
- implementation partner
- funder
- government stakeholder
- community

---

## 13. Adopter type

Who adopts. Used for a use case's adopter types, a journey's adopter context and
an organisation's type.

- government
- NGO
- social enterprise
- private company
- community body

---

## 14. Adopter level

- national
- state
- district
- local

---

## 15. Geography type

Physical setting. Lives in a journey's context, not on the use case (it
replaced the dropped "setting" field).

- rural
- urban
- peri-urban
- tribal

---

## 16. Consent level

How widely a contribution may be shared. Kamesh's three levels (team, across
the initiative, the collective) plus `private` for drafts a contributor has not
released.

- private
- team
- initiative
- collective

---

## 17. Cube action

The generic actions needed to execute any job. Whether Cube performs one for a
given job is a product decision, separate from the schema.

- Know
- Clarify
- Do
- Review
- Guide
- Connect

---

## 18. RACI

The roles on a job's, package job's or job record's role edges.

- responsible
- accountable
- consulted
- informed

---

## 19. Sector

The schema doc names these four and says "and so on": add sectors as use cases
need them.

- agriculture
- health
- education
- livelihoods

---

## 20. Persona confidence

How well evidenced a persona is. Terms as used in the 6Cs persona doc.

- low
- medium-low
- medium
- medium-high
- high

---

## 21. Asset kind

What an asset created by a job record, or offered by a package or package job,
is. Terms gathered from the schema doc's examples (documents, templates,
datasets, code, orders, forms, checklists) and the Dec 2 decision on reusable
assets (DPGs, specs, AI models). Proposed — confirm with the team.

- document
- template
- form
- checklist
- dataset
- code
- order
- DPG
- spec
- AI model

---

## 22. Outcome kind

- impact
- leading

---

## 23. Technical capacity

An adopter's in-house technical capacity, in a journey's context.

- none
- some
- strong

---

## 24. Channel

How the people served reach the solution, in a journey's context.

- voice line
- WhatsApp
- app
- web
- frontline worker

---

## 25. Condition operator

The operator in a typed condition (`field`, `operator`, `value`). The schema
doc's examples use `=`, `<` and `>`; the rest are proposed so conditions can be
chosen from drop-downs.

- =
- !=
- <
- <=
- >
- >=
- in
- not in

---

## 26. Answer register

How Cube words an answer for a persona (`persona.answer_register`). Added in
schema v2; CONVENTIONS.md, "Answering from the brain", § 2, says what each
reads like. With the persona's `lead_with`, `answer_shape` and `offer_next` it
frames the answer; it never changes the facts, the consent rules or the depth.

- plain
- working
- expert

---

## 27. Offer kind

What an organisation offers adopters (`offer.kind`). Added in schema v2 (the
December 2026 restructure); the values are the Cube 2.0 brain schema doc's
own list. An offer is what the organisation says it provides, not a record of
use.

- service
- tool or DPG
- data
- hosting
- funding
