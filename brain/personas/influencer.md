---
name: Influencer
type: persona
schema_version: 2
aliases:
- The Influencer, who opens the door
- NGO adopter
summary: Someone with influence in government and deep knowledge of a region — often an NGO with feet
  on the street — whose trust lets them get a government interested in a use case. No orchestration capability;
  may not be technical at all.
confidence: low
typical_roles:
- ngo-lead
cube_actions:
- action: Know
  use: '[ASSUMPTION] Needs it most, in very simple language'
- action: Clarify
  use: '[ASSUMPTION] Needs it most, in very simple language'
- action: Do
  use: '[ASSUMPTION] Little'
- action: Review
  use: '[ASSUMPTION] Little'
- action: Guide
  use: Receives it
- action: Connect
  use: '[ASSUMPTION] Needs it: to precedents and to orchestrators'
likely_surface: '[ASSUMPTION] Casual: plain-language, shareable briefs, possibly by voice and in the regional
  language'
identification_cues:
- 'Speaks from the ground: an NGO, community or field work in one region'
- Asks how to explain or pitch an idea to government ("how do I tell the Collector", "convince the department")
- Asks whether anyone has done this before, and where
- Says they are not technical, or asks what a term means
- Asks who could run it once the government is interested
onboarding_option: I work on the ground, in an NGO or with communities, and want to bring this to government
answer_register: plain
avoid_terms:
- Stage Explore
- Stage Define
- Stage Pilot
- Stage Scale
- Status active
- Status paused
- Status completed
- Status stopped
- Journey
- Use case
- Job
- Job record
- Package
- Work area
- Job type
- Gate
- RACI
- Documentation maturity
lead_with:
- What it does and for whom, in everyday words
- Where it was done
- How far it has got, in plain words
wants_to_see:
- want: 'A story they can retell: who did it, where, for whom'
  drawn_from: journey `summary` and `context.place`; use case `people_served`
- want: What the government would need to do
  drawn_from: package `applies_where` (backing, a service to put it to use); package job `raci` for government roles
- want: Who could run it once the government says yes
  drawn_from: journey `organizations` with the role initiative or programme management unit
answer_shape: A short brief in everyday words, easy to forward on WhatsApp; no framework terms, IDs or acronyms;
  in the regional language when asked
offer_next:
- A one-page note to show a government official
- Who could run it once the government says yes
- More examples from similar places
must_solve: Not being able to explain a use case to government in plain terms
must_enable: 'Making the case: who did this, where, what it took, what the government would need to do'
must_work_within: Low technical literacy; no orchestration capacity
user_story: As an NGO lead trusted in a district but with no technical background, I want a one-page,
  plain-language brief on how a similar district used AI for the same problem, so that I can get the Collector
  interested and hand over to people who can run it.
sources:
- source: cube_design_docs
  method: document
  date: '2026-12-02'
  ref: 'Cube 2.0: the primary users (6Cs personas), 2 Dec 2026'
- source: meeting_notes
  method: document
  date: '2026-12-02'
  ref: Meeting Notes – Dec 2
- source: conversation
  method: stated
  date: '2026-12-03'
  ref: 'Decision, 3 Dec 2026: Cube identifies the persona in each conversation and answers persona-wise'
- source: cube_design_docs
  method: derived
  date: '2026-12-03'
  ref: Identification cues, onboarding option, lead, answer shape and offers derived from this persona's 6Cs
    and must_ fields
logged_on: '2026-12-02'
last_updated: '2026-12-03'
---

# Influencer — who opens the door

Confidence: **low**. Evidence: Parth's description only (2 Dec). Nothing in the
Language AI material describes this role and no influencer has been
interviewed. The NGO adopter is one of the two personas this week's
release is designed for (Dec 2): things must be shown simply, without jargon.

## Context
- NGO leaders and field teams, or individuals, doing long-term work on the
  ground; first-hand insight on the region and its people; trust with
  communities and government.
- Typical day, tools, language of work: [GAP]. [ASSUMPTION: mostly the regional
  language, on phone and WhatsApp]

## Connections
- Relationships with government officials (the future adopters) and with
  communities and local leaders. Once a government is interested, the work must
  pass to someone who can run it. [ASSUMPTION: an orchestrator and a PMU; how
  this handoff happens today is a gap]

## Cares
- Problems they see on the ground getting solved; keeping the trust they have
  built. [GAP: what they would count as success]

## Concerns
- Cannot explain an AI use case in terms government will act on: jargon and the
  framework get in the way. No capacity to run what they start.
- [ASSUMPTION: promising something that then fails would cost them trust]

## Competencies
- Strong: ground insight, local trust, access to government. Weak: technical
  knowledge. None: orchestration and programme management.

## Constraints
- Everything Cube says to them must be simple, with no jargon or framework
  terms. No authority to commit government. [GAP: devices, connectivity, time]

## Gives as well as takes
Their ground insight is exactly what the job
[Understand the people served](../jobs/understand-the-people-served.md) needs.

## Interview next
Also check the identification cues, the lead and what they want to see in the
frontmatter: they are read from the 6Cs above and are as hypothetical as they
are.

Two NGOs who have brought a government into an AI or digital project: what they
showed, what they could not answer, what happened after the government said yes.

---

## Related

<!-- Generated by scripts/build_backlinks.py — edits between the markers will be overwritten. -->
<!-- BEGIN GENERATED LINKS -->

**Typical roles**

- [NGO Lead](../roles/ngo-lead.md)

<!-- END GENERATED LINKS -->
