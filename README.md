# Cube 2.0 · Companion UI

The web UI for Cube 2.0's AI Adoption Companions, starting with **Vaani** (Low Resource Language
AI team). It follows the "Cube Companions: first-cut UX" canvas and the "surfaces, conversation and
memory" doc. Local only.

- **Knowledge:** the Cube 2.0 brain, as a snapshot in `brain/` that ships with the app (copied from
  `~/Desktop/cube 2.0/cube2-brain` on 4 Dec 2026, uncommitted restructure included). Refresh it by copying again. Nothing is mocked:
  where the brain has no value, the UI says "Not documented".
- **Chat:** runs inside Next.js (`app/api/chat`) on the Claude Messages API. The agent has read-only
  brain tools (`lib/agent/tools.ts`, ported from Brain-Agnost with the same names and output), the
  brain-reading system prompt, and a Vaani layer for the companion's introduction, character, persona
  and language. When the brain has no skill of its own, the generic playbook in
  `skills/company-brain-capture` is served. No separate API server.
- **Database:** SQLite at `data/cube.db` (Node's built-in `node:sqlite`, one file). It keeps conversations
  (what the chat shows, plus the exact model transcript so follow-ups keep context), per-answer usage,
  and teams saved by the setup wizard. The brain itself is never copied into it.
- "Viewing as" (a persona from `personas/` in the brain) and the language are URL parameters; there is
  no sign-in. The open conversation is `?c=<id>` in the URL, so a reload reopens it.

## Run

```bash
npm install      # once
npm run dev      # Next.js on localhost:3000
```

Settings live in `.env.local`:

| Variable | Default | What |
|---|---|---|
| `ANTHROPIC_API_KEY` | (none) | Claude credentials (or sign in once with `ant auth login`). Chat is off without them. |
| `BRAIN_PATH` | `brain` | The brain folder; relative to the project, or `~/...`. Point it at a local clone to read a live brain |
| `DEFAULT_MODEL` | `claude-sonnet-5-5` | Model for a new conversation |
| `CLAUDE_MODELS` | Opus 5.5, Sonnet 5.5, Haiku 5.5 | `id\|Label,...` offered in the picker |
| `AGENT_EFFORT` | `medium` | `low` to `max`: how hard the model works per answer |
| `AGENT_MAX_TURNS` | `30` | Most tool steps in one answer |
| `DATABASE_PATH` | `data/cube.db` | The SQLite file |

## Screens

| Path | Canvas board |
|---|---|
| `/` | 3 · Directory: pick a companion and who you are |
| `/vaani` | 1 · Vaani's home on the web (jobs by persona, chat, journey, memory) |
| `/setup` | 2 · Team onboarding: team, people, AI member, review |
| `/vaani/ask` | Retired: forwards to `/vaani` (the web workspace has the mic) |
| `/vaani/decision` | 6 · Decision card for a Collector |
| `/vaani/profile` | "How Vaani talks to you" and "What Vaani remembers" |

`/setup?team=<id>` edits a saved team. Not built: board 4 (Vaani inside an agentic tool: that is the
MCP/skills route), sign-in by invite link, review queue, portfolio and package editor.

## Layout

One folder: the Next.js 16 app (App Router, Cache Components, Tailwind 4) with its configuration,
playbook and database beside it.

```
app/                           pages and API routes
  api/chat                     one chat turn, streamed as server-sent events, saved when it ends
  api/conversations            saved conversations: list, open, delete
  api/teams                    teams from the setup wizard
  api/health                   brain, database, credentials and models
components/                    UI (Chat.tsx: streaming chat, sources, follow-ups, voice, saved conversations)
lib/
  agent/                       tools, system prompt, brain profile, the agent loop
  db.ts                        database schema (versioned migrations) and queries
  brain.ts                     brain reader for the pages (frontmatter via gray-matter)
  paths.ts                     where companions/, skills/ and data/ are
brain/                         snapshot of the Cube 2.0 brain (no .git); next.config.ts ships it with every server function
companions/vaani.json          Vaani's configuration, as agreed in the design docs (kept in git)
skills/company-brain-capture/  generic brain-reading playbook (served when the brain has no skill of its own)
data/cube.db                   SQLite database (created on first run, not committed)
```
