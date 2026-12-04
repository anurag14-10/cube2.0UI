# Schema migration

The schema changes. Data written under an older version does not migrate
itself, and a wiki where the spec and the data disagree is worse than either
alone — the spec promises fields the data does not have.

Every entity file carries `schema_version`. `CONVENTIONS.md` carries the
current version and a version history with the field-level mapping for each
bump. That mapping is what makes migration mechanical instead of guesswork.

## Opportunistic — always on

A file you are already reading or updating for a normal capture, which is
behind the current version, gets migrated **as part of that same commit**.

Do not leave a file you just touched at an old version. Mention it in one
clause — "logged X, also brought two files up to schema v4" — without turning
the response into a migration report.

## Deliberate — when asked

When the user asks to migrate, upgrade or validate the wiki after a schema
change:

**1. Survey first.** Run `scripts/validate_wiki.py <repo>`. It reports every
file's schema version, dangling references and vocabulary violations in one
pass. Report what you found — how many files, at which versions, what the gap
is — *before* changing anything.

**2. Check for a migration script.** `scripts/migrate_vN_to_vM.py` may already
exist for this hop. Read it: it documents exactly which parts are mechanical
and which need judgment. If a shell is available, running it is the reliable
path for the mechanical part. If not, do that part by reasoning, following the
same field mapping the script and the version history describe.

**3. Do the mechanical part faithfully.** Renames, wrapping flat fields into
typed structures, adding the version. This part has a right answer.

**4. Do the judgment part honestly.** New fields needing real information —
classifications, roles, vocabulary tags, dates — cannot be derived
mechanically. Fill only what the existing content or a reliable source actually
supports. **Leave the rest blank.**

This is the single most important rule in a migration. A migration touches
hundreds of files at once, and the pressure to make them all look complete is
strongest exactly when the cost of a plausible guess is highest. A blank field
can be filled by anyone later. A confident guess is never questioned again.

**5. Do not convert an absent value into a present one.** A blank field usually
means nobody decided, and that is information. Turning it into an empty
structure says somebody decided nothing, which is a different and false claim.
This matters most for permission fields, where absence must keep meaning *not
cleared*.

**6. Commit in coherent batches** — by entity type, or by logical group. Not
one giant commit, not one per file.

**7. Keep schema changes and data fixes in separate commits.** A migration diff
that also corrects values cannot be reviewed: nobody can tell mechanical from
judgment. Migrate, then correct, as two commits.

**8. Verify.** Re-run the validator. Every file at the current version, no
dangling references, no vocabulary violations introduced.

**9. Report what needs human input.** Every field deliberately left blank,
every classification you were unsure of, every entity created that nobody asked
for. Migrations are where silent fabrication does the most damage, so name the
uncertainty explicitly rather than presenting a clean summary.

## When the schema itself needs to change

If a conversation reveals the schema cannot represent something real — a
relationship with nowhere to live, an attribute doing two jobs at once —
propose a schema change rather than distorting the data to fit.

That means:

1. Bump the version in `CONVENTIONS.md`.
2. **Add a version-history entry stating the field-level mapping from the
   previous version.** This is what makes the next migration possible. Never
   bump a version without recording the mapping.
3. Add `scripts/migrate_vN_to_vM.py` for the mechanical part.
4. Then migrate the data.

Propose it and get agreement first. A schema change affects every contributor
and every tool reading the repo, and it is not a decision to take inside one
conversation on one person's say-so unless they own the schema.

## Retiring a field

Do not delete a field in the same version that replaces it. Keep the old one
populated as an alias for one version so anything still reading it keeps
working, and remove it in the following version once nothing does.

Several tools and people read this repo, and not all of them update at once.
