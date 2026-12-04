---
name: Low-Resource Language AI Adoption Package — India Version
type: package
schema_version: 2
aliases:
- Low-Resource Language AI Adoption Package
- Voice AI Adoption Package
- LRL adoption package
use_case: reach-people-in-a-low-resource-language-through-voice-ai
owner: ekstep-foundation
contributors:
- ai4bharat
- pxd
- karya
- bhashini
- district-administration-nandurbar
- maharashtra-agriculture-department
version: V5 (28 Oct 2026)
state: draft
derived_from_journeys:
- nandurbar-dehwali-bhili
derived_from_other:
- Mission BAANI (Assam), an EkStep-associated initiative
- AI4Bharat DMU framework (dataset targets)
- '"Bringing a Language to the AI Map" blueprint (benchmarks, failure analysis)'
- Mission BAANI / VANI master document (replication checklist)
- MahaPMU District Collectors' workshop transcript
- Recorded interview with the Nandurbar District Collector
- Mitesh Khapra / Santosh Kevlani discussion on use-case acceptance testing
- A real per-language costing worksheet
- Gates Foundation proposal
applies_where:
- field: adopter_type
  operator: in
  value:
  - government
  - NGO
- field: administrative_backing
  operator: '='
  value: true
- field: committed_deployment_application
  operator: '='
  value: true
- field: speakers
  operator: '>='
  value: 300000
- field: speakers
  operator: <=
  value: 5000000
- field: country
  operator: '='
  value: India
not_where:
- 'Languages with widely spread or remotely located speaker populations: data and cost needs may rise
  beyond the estimates (untested)'
- 'Outside India: an India version; partners in Africa and South-East Asia are adapting it (untested here)'
- 'Without a committed deployment application: the one non-negotiable gate'
parameters:
- parameter: Speaker base
  effect: Cost per language rises as speakers fall (fewer contributors and voice artists, less existing
    media) and falls as they rise. Maharashtra sets larger data targets below 3 lakh speakers.
- parameter: Quality tier (Must / Good / Great to have)
  effect: Sets data volume, cost and timeline; a realistic start lies between Must Have and Good to Have.
- parameter: Output tier (dataset; dataset + model; live deployment; signed off and open)
  effect: How far through the stages the project runs; fix it at the start.
- parameter: Existing digital footprint
  effect: Open datasets and existing media reduce new collection and cost.
gates:
- id: G1
  name: Dataset Collection Complete
  after_jobs:
  - low-resource-language-ai-india--get-the-data-right
  - low-resource-language-ai-india--set-up-the-review-chain
  criteria: The phase-wise dataset is collected and validated through the full chain (Audio Contributor
    → Annotator/Transcriber/Translator → Validator → Super Reviewer) and meets scale and diversity targets.
    Signed off by the Super Reviewer.
- id: G2
  name: Model Building Complete
  after_jobs:
  - low-resource-language-ai-india--build-and-test-the-solution
  criteria: ASR, NMT and TTS models trained and meeting the WER, BLEU and MOS thresholds. Technical partner,
    audited by the Quality PMU.
- id: G3
  name: Application Integration & Feedback Complete
  after_jobs:
  - low-resource-language-ai-india--steer-the-pilot-and-decide-on-scale
  criteria: Current model version live and usable by the public; a use-case acceptance test passed; usage
    gaps fed into the next round. Repeats every cycle; signed off by the Core Application Owner.
assets:
- title: Tribal Language Data Collection Checklist (Stages 0–12)
  kind: checklist
  link:
- title: Language Profile Form (speakers, district, dialects present, starting dialect)
  kind: form
  link:
- title: Departmental order format (appoints the Nodal Officer, sets the review cadence)
  kind: order
  link:
- title: Testing and feedback template for testers and auditors
  kind: template
  link: https://docs.google.com/spreadsheets/d/1jU6n_zQeWrrWEH7UugB-CzjZH40gfXZpy-urmEBxW8Q/edit?gid=608885123#gid=608885123
- title: Per-language costing worksheet (Must / Good / Great to have)
  kind: template
  link:
- title: 'Language AI in your district: workshop deck for Collectors and Nodal Officers'
  kind: document
  link:
expected_duration: Foundation-building 6–9 months of active effort; data collection 9+ months under normal
  conditions; done = two Gate 3 cycles
sources:
- source: initiative_material
  method: document
  date: '2026-12-02'
  ref: 'Voice AI: Low-Resource Language AI Adoption Package — India Version, V5 (28 Oct 2026)'
- source: initiative_material
  method: document
  date: '2026-12-02'
  ref: Low-Resource Language AI Adoption Package — India Version, rebuild of 31 Aug 2026 (incl. author
    notes)
- source: initiative_material
  method: document
  date: '2026-12-02'
  ref: 'Tribal Language Data Collection Checklist (Checklist of DC Meeting – MahaPMU: Master Checklist,
    DC Checklist, task sheets, agenda)'
- source: initiative_material
  method: document
  date: '2026-12-02'
  ref: 'Language AI in your district: who does what, and by when (Raigad district workshop deck)'
- source: initiative_material
  method: document
  date: '2026-12-02'
  ref: Language AI Costing worksheet (per-language cost tiers)
- source: initiative_material
  method: document
  date: '2026-12-02'
  ref: Tribal Language Data Collection Protocols (vendor responses on safety protocols)
- source: initiative_material
  method: document
  date: '2026-12-02'
  ref: 'Voice & Language AI in Action: lived experiences in building AI for low-resource languages (EkStep
    know-how sharing deck)'
- source: initiative_material
  method: document
  date: '2026-12-02'
  ref: 'Voice and Language AI Review: March 2027 aspiration (EkStep deck)'
logged_on: '2026-12-02'
last_updated: '2026-12-02'
---

# Low-Resource Language AI Adoption Package — India Version

EkStep Foundation's playbook for bringing a low-resource or tribal language onto
India's language AI infrastructure and into a live public service, built from
[Nandurbar's Bhili work](../../journeys/nandurbar-dehwali-bhili/index.md) and Mission BAANI (Assam).
Licensed CC BY 4.0, but V5 is marked **"For Internal Circulation Only"** and
calls itself a working document: a **draft resting on one journey in this brain,
so a hypothesis**, not established practice.

Eight clusters, in the order a decision maker moves: the case; leadership and
ecosystem; process and expected outcome; getting ready; the champion's role;
expectations and milestones; running and monitoring; closing and sustaining.
The package jobs below carry its content job by job.

## Process

Six stages after preparation, each with its own owner: data collection, model
building, hosting, application integration, testing and field validation,
sign-off. It runs as a loop: model building feeds data gaps back to
collection; deployment feeds usage gaps back to model building. Collect in 2–3
tranches, updating and testing the models after each.

What "solved" looks like: at 3 months a keyword-spotting model (20–30 terms,
roughly 200–500 examples each) in a pilot service; at 6 months a live voice
service answering in the language, with some errors; at 12 months dataset and
model open on Bhashini/ULCA/AIKosh, the service live to a larger public, a
handbook published and the next use case identified.

## Dataset targets (per language)

| | Must have | Good to have | Great to have |
|---|---|---|---|
| Speech data | 100 hrs | 500 hrs | 1,000 hrs+ |
| Studio speech | 10 hrs | 40 hrs | 80 hrs+ |
| Translation pairs | 100K | 500K | 1M+ |
| Dictionary entries | 20K | 50K | 100K |
| Quality (tentative) | Low (60–70%) | Average (75–85%) | Good (>90%) |
| Cost (tentative) | ₹40–50L | ₹140–180L | ₹275–350L |
| Timeline (tentative) | 6–8 months | 10–15 months | 18–24 months |

Quality = share of users rating the call as pass. Estimates for languages of
300K–5M speakers (AI4Bharat recommendations vetted by EkStep deployments).
Speaker mix: ages 6–18 20%, 18–45 40%, 45–60 30%, 60+ 10%; read 10%,
spontaneous 45%, conversational 45%; generic 70%, domain 30%; 50% telephony;
gender 50:50. Practical minimum for a zero-resource language like Bhili: about
300 hours of audio and 200K translation pairs.

Maharashtra's district deck sets its own targets: above 3 lakh speakers, 250
hrs speech, 25 hrs studio, 1,50,000 translation pairs, 20,000 glossary terms;
below 3 lakh, 350 hrs, 35 hrs, 2,50,000 and 30,000.

## Benchmarks

WER below 20% usable for government services, below 10% production-grade
(early tribal models 30–50%). BLEU above 20 usable, above 35 near human-level
(first models 10–25). MOS 3.5+ acceptable (first community TTS 2.5–3.5). A
model moves to full deployment on a passed use-case acceptance test; benchmark
scores are supporting evidence.

## Budget reference

For a language of 10–20 lakh speakers with no mature dataset: NMT ~₹40L
(~200,000 sentences at ₹18–25 per pair); ASR read 100 hrs ~₹2L and
conversational 200 hrs ~₹4L (₹1,500–2,500/hr); transcription and review 300
hrs ~₹20L (₹110–150/min); TTS 20 studio hours ~₹4L (₹15,000–20,000/hr);
subtotal ~₹70L; 20% contingency ~₹14L; overall ₹84L–1 Cr. V5 adds "treat ₹1.8
crore as a mid-point reference to adjust from". Excludes super reviewer pay,
post-deployment maintenance and fine-tuning for new use cases. The costing
worksheet also holds a vendor's actual quote for one project; that is a
commercial term and is deliberately not recorded here.

## Where the sources disagree

Cost per language and dataset targets differ across the package, the costing
worksheet and the decks; see [SOURCE-SEMANTICS](../../SOURCE-SEMANTICS.md). The
package's own author notes flag open items: the two-cycle definition of
"done", no financial instrument for succession, and dangling references to a
"data collection playbook" and domain split.

---

## Related

<!-- Generated by scripts/build_backlinks.py — edits between the markers will be overwritten. -->
<!-- BEGIN GENERATED LINKS -->

**Contributors**

- [AI4Bharat](../../organizations/ai4bharat.md)
- [PxD (Precision Development)](../../organizations/pxd.md)
- [Karya](../../organizations/karya.md)
- [Bhashini](../../organizations/bhashini.md)
- [District Administration, Nandurbar](../../organizations/district-administration-nandurbar.md)
- [Agriculture Department, Government of Maharashtra](../../organizations/maharashtra-agriculture-department.md)

**Derived from journeys**

- [Nandurbar: Dehwali Bhili (Project Astitva)](../../journeys/nandurbar-dehwali-bhili/index.md)

**Owner**

- [EkStep Foundation](../../organizations/ekstep-foundation.md)

**Use case**

- [Reach people in a low-resource language through voice AI](../../use-cases/reach-people-in-a-low-resource-language-through-voice-ai.md)

**Journeys**

- [Maharashtra: ten tribal languages (MahaPMU)](../../journeys/maharashtra-tribal-languages-mahapmu/index.md)

**Package jobs**

- [Drive awareness so the community uses the service](package-jobs/low-resource-language-ai-india--bring-users-on-board.md)
- [Build, benchmark, host openly, integrate and field-test](package-jobs/low-resource-language-ai-india--build-and-test-the-solution.md)
- [Identify the community roles](package-jobs/low-resource-language-ai-india--build-the-team-and-capability.md)
- [Commit a deployment application before any data is collected](package-jobs/low-resource-language-ai-india--choose-and-define-the-use-cases.md)
- [Record the script and dialect decision](package-jobs/low-resource-language-ai-india--decide-script-and-dialect.md)
- [Collect: pilot first, then full collection in tranches](package-jobs/low-resource-language-ai-india--get-the-data-right.md)
- [Sustain: keep the loop, the order and the commons](package-jobs/low-resource-language-ai-india--keep-it-running-and-improving.md)
- [Take informed consent and protect contributors' data](package-jobs/low-resource-language-ai-india--keep-it-safe-and-compliant.md)
- [Name the Nodal Officer and issue the departmental order](package-jobs/low-resource-language-ai-india--lead-and-govern-the-initiative.md)
- [Track progress and quality separately](package-jobs/low-resource-language-ai-india--measure-results.md)
- [Confirm an institutional anchor for two to three years](package-jobs/low-resource-language-ai-india--secure-a-lasting-owner.md)
- [Secure funding for the first stage and budget the whole loop](package-jobs/low-resource-language-ai-india--secure-funding.md)
- [Run two independent layers of review](package-jobs/low-resource-language-ai-india--set-up-the-review-chain.md)
- [Accept the use case on real interactions, then deploy](package-jobs/low-resource-language-ai-india--steer-the-pilot-and-decide-on-scale.md)
- [Profile the language and its speakers](package-jobs/low-resource-language-ai-india--understand-the-people-served.md)
- [Convene the community in person, three to four times](package-jobs/low-resource-language-ai-india--win-community-support.md)
- [Scope collection and contract the data collection agency](package-jobs/low-resource-language-ai-india--work-with-the-right-technology-partners.md)

<!-- END GENERATED LINKS -->
