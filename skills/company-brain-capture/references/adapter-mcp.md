# Storage adapter — GitHub connector

Use this when there is no shell: Claude web, mobile, Desktop, Cowork.

Everything happens through connector calls against the GitHub API. The
consequences differ from a local clone in three ways that matter, all covered
below.

## Check it works before promising anything

Confirm you can both read and write before proposing to log anything —
fetching file contents and pushing files are separate permissions and either
can be missing.

If a call fails with a permissions error or a 404 on a repo you expect to
exist, the likely cause is a missing organization OAuth approval or a token
without `repo` scope. **Name that specifically.** "It didn't work" sends the
user hunting; "your GitHub org needs to approve this connector" does not.

If you cannot write, say so plainly, do not claim anything was saved, and offer
the drafted markdown inline for manual pasting. Never write local files as a
fallback — on these surfaces they vanish silently and the user believes the
knowledge was captured.

## No working copy

There is no clone, so there is no local state and nothing to pull. Every read
is a fresh fetch from the branch, which is good — you cannot be stale — but it
means you must fetch a file immediately before merging into it, not earlier in
the conversation.

## Writing — one call, not several

Push every file belonging to one logging event in a **single** multi-file push,
with the commit message beginning with the configured prefix.

This matters more here than with a shell. Several separate pushes produce
several commits, an unreadable history, and a real possibility of half-written
state where the entity landed but the activity-log line did not.

## Stale writes

If a write is rejected because the file changed underneath you, somebody else
committed first. Re-fetch, re-merge your change into what is now there, and
retry **once**. Never force-overwrite. If it fails again, tell the user rather
than looping.

## Deletes are often unavailable

The delete operation is frequently gated even when reads and writes work.

If a delete is refused, **do not retry repeatedly.** Overwrite the file with a
short deprecation note explaining what it was, why it is no longer valid, and
what supersedes it — then tell the user it needs manual removal.

A tombstone is not equivalent to a delete: the file still exists and other
entries may still reference it. Note that explicitly rather than implying the
entity is gone.

## Running the bundled scripts

You usually cannot. The scripts assume a filesystem and a Python runtime; these
surfaces generally have neither, and no access to the private repo from any
sandbox that might exist.

So the checks they perform must be done by reasoning instead — which is slower,
costs tokens, and is less reliable. Be correspondingly more careful about
duplicate detection, and lean on searching the repo for an entity's name and
likely slug variants before creating anything.

This asymmetry is worth saying out loud when it matters: the same capture is
better checked on a runtime with a shell.

## Verify before reporting

Report success only against an actual successful result, and name what was
written. A failed push that goes unmentioned is the worst outcome this skill
can produce.
