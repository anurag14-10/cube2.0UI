# Storage adapter — shell and Git

Use this when a shell is available: Claude Code, Codex, Copilot CLI, Gemini
CLI, Antigravity, Pi. Prefer it over the connector when both work — deletes
behave properly, and a whole logging event is one atomic commit.

Command names below are Git and `gh`. How you *run* a command differs by
runtime; what you run does not.

## Check it works before promising anything

```bash
gh auth status                    # authenticated, and with repo scope?
git ls-remote <repo-url> HEAD     # can you actually reach this repo?
```

A shell existing does not mean the repo is reachable. Check the repo, not the
tool. If authentication is missing or the repo 404s for a private repo, the
usual cause is a token without `repo` scope or an unapproved org
authorization — name that specifically rather than reporting a generic failure.

## Working copy

Keep one clone and reuse it, rather than cloning per session.

```bash
git clone <repo-url> <workdir>          # first time
git -C <workdir> pull --ff-only         # every session, and before every write
```

**Pull before writing, every time.** Several people and processes commit here.
A stale working copy produces a conflict at best, and silently reverts someone
else's work at worst.

## Reading

Ordinary file reads. Prefer the bundled scripts over reading entries one by
one — they answer questions about the whole wiki in one pass:

```bash
python3 scripts/validate_wiki.py <workdir> --stats
python3 scripts/find_duplicates.py <workdir>
```

## Writing

Read the file, merge into it, write it back. Never write a file you have not
read.

Stage everything belonging to one logging event and commit once:

```bash
git -C <workdir> add <files>
git -C <workdir> commit -m "brain: <short summary>"
git -C <workdir> push
```

The commit is authored by whoever's Git identity is configured, which is what
makes the history show who logged what. Do not override it.

## Conflicts

If the push is rejected because the remote moved:

```bash
git -C <workdir> pull --rebase
```

Re-check that your change still applies and still makes sense against what
arrived, then push again. **Retry once.** If it fails a second time, stop and
tell the user — a loop here can quietly mangle someone else's commit.

Never force-push. Never `git reset --hard` on a working copy that has
uncommitted changes you did not make.

## Deletes

Real deletes work here, unlike through the connector:

```bash
git -C <workdir> rm <file>
```

Deleting an entity breaks anything referencing it. Run `validate_wiki.py`
afterwards and fix the dangling references in the same commit.

Where an entity should stop being used but its history matters, a deprecation
note in the file is better than removal.

## Verify before reporting

```bash
git -C <workdir> log --oneline -1
git -C <workdir> status
```

Report success only against an actual result. A commit that was never pushed is
not saved.
