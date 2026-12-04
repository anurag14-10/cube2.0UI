# Source semantics — Cube 2.0 brain

What each source *means here*. Every claim is dated and says how it was
established.

---

## `cube_design_docs`

### Terms that mean something particular here

- **"Setting"** was dropped (2026-12-02). It meant who is adopting; that is now
  `sector` and `adopter_types` on the use case. Rural / urban / tribal moved to
  the journey's context as `geography_type`.
- **"Title"** in the design = `name` in this brain's frontmatter.
- **"Job set"** on a use case is a thesis that prompts adopters, not a
  requirement.
- **"Our first reading"** marks the seed jobs' job types and stages: proposed,
  not agreed. Seeded with `state: draft`.
- **"Know and clarify"** in the persona doc covers two Cube actions, Know and
  Clarify (Master 17).
- **"The three primary users"** — the persona doc's link title says three; its
  current text describes four (Adopter, PMU, Orchestrator, Influencer). The
  Influencer was added on 2 Dec and rests on one description alone.

### What it structurally cannot answer

The design documents describe a model and one worked example. They cannot
answer how any journey other than the worked example went.

## `meeting_notes`

### Terms that mean something particular here

- Entries marked **"Tentative"** are not decisions.
- **"(external)"** and **"(guest?)"** after an entry are note-taking speaker
  attributions, not facts about the content.

## `initiative_material`

### Which fields are actually populated

Measured on one journey (Nandurbar Dehwali Bhili, via the worked example,
2026-12-02): organisations and roles, stage, and decisions are well covered.
Stage start dates, effort, users reached, outcome figures (WER, BLEU, MOS,
usage) and consent dates are **not documented**. Expect the same gaps in other
journeys until contributors are asked for them directly.

### The Low-Resource Language AI material (read 2026-12-02)

- **The adoption package exists in two revisions.** The 31 Aug 2026 rebuild
  (with an "Only for Author" section of source notes and open questions) and
  V5 of 28 Oct 2026 (marked "For Internal Circulation Only"). V5 is the later
  text and is cited first; the author notes survive only in the August file.
- **Figures in the package's own author notes are judgement, not precedent:**
  the champion's 5–6 and 10–12 hours a week, and the one-week fine-tuning and
  two-week integration durations.
- **Cost per language disagrees across sources.** Package budget table:
  ₹84L–1 Cr (10–20 lakh speakers); V5 adds "₹1.8 crore as a mid-point"; dataset
  tiers ₹40–50L / ₹140–180L / ₹275–350L (V5, know-how deck), but ₹60–90L /
  ₹120–150L / ₹200–300L in the review deck, whose quality and cost columns are
  out of order; costing worksheet Must Have ₹31.9–46.5L or ₹37.2–51.6L
  depending on the sheet; "₹1 Cr per language for a first working version"
  (review deck) against "$120K" (know-how deck); recommended support ₹2–5 Cr
  against $200K–500K per language. Do not quote one as the figure.
- **Dataset minimums disagree.** Bhili practical minimum ~300 hrs audio and
  200K translation pairs (package); Gate 1 practical minimum ≈60–100 hrs and
  25,000–40,000 sentences (checklist); Maharashtra 250–350 hrs and
  1.5–2.5 lakh pairs by speaker band (district deck).
- **Deck quality labels are misordered.** The decks list Must / Good / Great
  quality as "Low / Good / Average"; V5 corrects it to Low / Average / Good.
- **Ecosystem-wide figures are not journey figures.** "350+ hours collected",
  "70%+ of money goes back to the community" and "3,000+ hours in progress"
  describe EkStep's programmes, not one language.
- **The costing worksheet holds a vendor's actual quote.** That is a
  commercial term, outside this brain's scope; only the reference tiers are
  recorded.
- **The checklist spreadsheet repeats itself.** "DC Checklist" is a truncated
  copy of "Master Checklist"; Sheet2 and Sheet3 are earlier task lists; one
  cell carries a reviewer's email address, which is not recorded.

---

## Fields no source can fill

Consent levels and their dates, who approved a contribution, who approved a
learning for citation, and approvals in a use case's change history. These are
human decisions, recorded when they are made (`SOURCES.md` `never_automated`).
