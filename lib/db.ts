import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { DATA_DIR } from "./paths";

/**
 * The app's SQLite database (Node's built-in `node:sqlite`, no native build).
 *
 * What it keeps:
 * - conversations: who talked to which companion, in which role and language, with which model;
 * - messages: what the chat shows (question, answer, sources, follow-ups, errors);
 * - transcript: the exact Claude API messages of each conversation (thinking, tool calls and
 *   results included), so a follow-up question continues with full context;
 * - turns: one row per answer, with tokens, tool calls, duration and outcome;
 * - teams and team_members: what the setup wizard saves;
 * - memory_summaries: the short "what the companion remembers" note, per companion and role.
 *
 * The brain itself is never stored here: it is read in place on every request.
 */

// On Vercel the project folder is read-only and only the temp folder can be written, so the
// database lives there by default. It is per server instance and is lost when the instance
// stops: conversations there are temporary. Set DATABASE_PATH to choose another place.
const DEFAULT_DB = process.env.VERCEL ? path.join(os.tmpdir(), "cube.db") : path.join(DATA_DIR, "cube.db");

const DB_PATH = path.resolve((process.env.DATABASE_PATH || DEFAULT_DB).replace(/^~(?=\/)/, os.homedir()));

const MIGRATIONS: string[] = [
  /* 1 */ `
  CREATE TABLE conversations (
    id          TEXT PRIMARY KEY,
    companion   TEXT NOT NULL,
    persona     TEXT NOT NULL,
    lang        TEXT NOT NULL,
    job         TEXT,
    model       TEXT NOT NULL,
    title       TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  );
  CREATE INDEX conversations_recent ON conversations (companion, updated_at DESC);

  CREATE TABLE messages (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id  TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role             TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'error')),
    text             TEXT NOT NULL,
    sources          TEXT NOT NULL DEFAULT '[]',
    next             TEXT NOT NULL DEFAULT '[]',
    stopped          INTEGER NOT NULL DEFAULT 0,
    created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  );
  CREATE INDEX messages_by_conversation ON messages (conversation_id, id);

  CREATE TABLE transcript (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id  TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role             TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content          TEXT NOT NULL
  );
  CREATE INDEX transcript_by_conversation ON transcript (conversation_id, id);

  CREATE TABLE turns (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id     TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    model               TEXT NOT NULL,
    status              TEXT NOT NULL CHECK (status IN ('done', 'stopped', 'error')),
    input_tokens        INTEGER NOT NULL DEFAULT 0,
    output_tokens       INTEGER NOT NULL DEFAULT 0,
    cache_read_tokens   INTEGER NOT NULL DEFAULT 0,
    cache_write_tokens  INTEGER NOT NULL DEFAULT 0,
    tool_calls          INTEGER NOT NULL DEFAULT 0,
    duration_ms         INTEGER NOT NULL DEFAULT 0,
    created_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  );

  CREATE TABLE teams (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    organisation  TEXT,
    ai_member     TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  );

  CREATE TABLE team_members (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    team_id  TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    name     TEXT NOT NULL,
    role     TEXT NOT NULL DEFAULT ''
  );
  `,
  /* 2 */ `
  CREATE TABLE memory_summaries (
    companion    TEXT NOT NULL,
    persona      TEXT NOT NULL,
    fingerprint  TEXT NOT NULL,
    summary      TEXT NOT NULL,
    updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    PRIMARY KEY (companion, persona)
  );
  `,
];

function open(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  // Rollback-journal mode keeps the database in one file (WAL would add -wal and -shm files beside it).
  db.exec("PRAGMA journal_mode = DELETE; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  return db;
}

function migrate(db: DatabaseSync) {
  const { user_version: version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
  for (let v = version; v < MIGRATIONS.length; v++) {
    db.exec("BEGIN");
    try {
      db.exec(MIGRATIONS[v]);
      db.exec(`PRAGMA user_version = ${v + 1}`);
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
}

// One connection per server process (kept across dev hot reloads). Migrations run once per load
// of this module, so a migration added while the dev server runs applies on the next request.
const g = globalThis as unknown as { __cubeDb?: DatabaseSync };
let migrated = false;
export function db(): DatabaseSync {
  if (!g.__cubeDb) g.__cubeDb = open();
  if (!migrated) {
    migrate(g.__cubeDb);
    migrated = true;
  }
  return g.__cubeDb;
}

export function dbAvailable(): boolean {
  try {
    db().prepare("SELECT 1").get();
    return true;
  } catch {
    return false;
  }
}

function tx<T>(fn: () => T): T {
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const out = fn();
    d.exec("COMMIT");
    return out;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

/** node:sqlite returns null-prototype rows; React and some callers need plain objects. */
function plain<T>(row: unknown): T {
  return { ...(row as object) } as T;
}

function json<T>(text: unknown, fallback: T): T {
  try {
    return typeof text === "string" ? (JSON.parse(text) as T) : fallback;
  } catch {
    return fallback;
  }
}

// --- conversations -------------------------------------------------------------------

export type ConversationRow = {
  id: string;
  companion: string;
  persona: string;
  lang: string;
  job: string | null;
  model: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type StoredMessage = {
  id: number;
  role: "user" | "assistant" | "error";
  text: string;
  sources: string[];
  next: string[];
  stopped: boolean;
};

export function getConversation(id: string): ConversationRow | null {
  const row = db().prepare("SELECT * FROM conversations WHERE id = ?").get(id);
  return row ? plain<ConversationRow>(row) : null;
}

export function createConversation(c: Omit<ConversationRow, "created_at" | "updated_at">): ConversationRow {
  db()
    .prepare("INSERT INTO conversations (id, companion, persona, lang, job, model, title) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(c.id, c.companion, c.persona, c.lang, c.job, c.model, c.title);
  return getConversation(c.id)!;
}

export function updateConversation(id: string, patch: { persona: string; lang: string; job: string | null }) {
  db()
    .prepare(
      "UPDATE conversations SET persona = ?, lang = ?, job = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?",
    )
    .run(patch.persona, patch.lang, patch.job, id);
}

export function listConversations(companion: string, persona?: string, limit = 20) {
  const rows = persona
    ? db()
        .prepare(
          `SELECT c.*, (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.role = 'user') AS questions
           FROM conversations c WHERE companion = ? AND persona = ? ORDER BY updated_at DESC LIMIT ?`,
        )
        .all(companion, persona, limit)
    : db()
        .prepare(
          `SELECT c.*, (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.role = 'user') AS questions
           FROM conversations c WHERE companion = ? ORDER BY updated_at DESC LIMIT ?`,
        )
        .all(companion, limit);
  return rows.map((r) => plain<ConversationRow & { questions: number }>(r));
}

export function deleteConversation(id: string): boolean {
  return db().prepare("DELETE FROM conversations WHERE id = ?").run(id).changes > 0;
}

export function conversationMessages(id: string): StoredMessage[] {
  const rows = db()
    .prepare("SELECT id, role, text, sources, next, stopped FROM messages WHERE conversation_id = ? ORDER BY id")
    .all(id) as { id: number; role: StoredMessage["role"]; text: string; sources: string; next: string; stopped: number }[];
  return rows.map((r) => ({
    id: r.id,
    role: r.role,
    text: r.text,
    sources: json<string[]>(r.sources, []),
    next: json<string[]>(r.next, []),
    stopped: r.stopped === 1,
  }));
}

/** The Claude API messages of a conversation, oldest first. */
export function loadTranscript<T>(id: string): T[] {
  const rows = db()
    .prepare("SELECT role, content FROM transcript WHERE conversation_id = ? ORDER BY id")
    .all(id) as { role: string; content: string }[];
  return rows.map((r) => ({ role: r.role, content: json(r.content, []) }) as T); // new objects: plain
}

export type TurnRecord = {
  conversationId: string;
  model: string;
  status: "done" | "stopped" | "error";
  question: string;
  /** What the chat shows for the answer; for an error, the message. */
  answer: { role: "assistant" | "error"; text: string; sources?: string[]; next?: string[] } | null;
  /** New Claude API messages to append (only for a turn that completed). */
  transcript: { role: "user" | "assistant"; content: unknown }[];
  usage: { input: number; output: number; cacheRead: number; cacheWrite: number };
  toolCalls: number;
  durationMs: number;
};

/** Saves one turn atomically: the question, the answer, the transcript and the usage. */
export function saveTurn(t: TurnRecord) {
  tx(() => {
    const d = db();
    const msg = d.prepare(
      "INSERT INTO messages (conversation_id, role, text, sources, next, stopped) VALUES (?, ?, ?, ?, ?, ?)",
    );
    msg.run(t.conversationId, "user", t.question, "[]", "[]", 0);
    if (t.answer && (t.answer.text || t.answer.role === "error")) {
      msg.run(
        t.conversationId,
        t.answer.role,
        t.answer.text,
        JSON.stringify(t.answer.sources ?? []),
        JSON.stringify(t.answer.next ?? []),
        t.status === "stopped" ? 1 : 0,
      );
    }
    const tr = d.prepare("INSERT INTO transcript (conversation_id, role, content) VALUES (?, ?, ?)");
    for (const m of t.transcript) tr.run(t.conversationId, m.role, JSON.stringify(m.content));
    d.prepare(
      `INSERT INTO turns (conversation_id, model, status, input_tokens, output_tokens, cache_read_tokens,
         cache_write_tokens, tool_calls, duration_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      t.conversationId,
      t.model,
      t.status,
      t.usage.input,
      t.usage.output,
      t.usage.cacheRead,
      t.usage.cacheWrite,
      t.toolCalls,
      t.durationMs,
    );
    d.prepare("UPDATE conversations SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(
      t.conversationId,
    );
  });
}

// --- memory -------------------------------------------------------------------------

/**
 * What the memory summary is written from: the questions asked in a companion's most recent
 * conversations in one role, oldest first, with the conversation each belongs to. The
 * fingerprint changes whenever a question is added or a conversation is deleted.
 */
export function memorySource(companion: string, persona: string, conversations = 10, perConversation = 6) {
  const convs = db()
    .prepare("SELECT id, title FROM conversations WHERE companion = ? AND persona = ? ORDER BY updated_at DESC LIMIT ?")
    .all(companion, persona, conversations)
    .map((r) => plain<{ id: string; title: string }>(r))
    .reverse();
  const q = db().prepare(
    "SELECT id, text FROM messages WHERE conversation_id = ? AND role = 'user' ORDER BY id DESC LIMIT ?",
  );
  const items = convs.map((c) => {
    const rows = (q.all(c.id, perConversation) as { id: number; text: string }[]).reverse();
    return { title: c.title, questions: rows.map((r) => r.text), lastId: rows.at(-1)?.id ?? 0 };
  });
  const fingerprint = convs.map((c, i) => `${c.id}:${items[i].lastId}`).join(",");
  return { items: items.filter((i) => i.questions.length > 0), fingerprint };
}

export function getMemorySummary(companion: string, persona: string) {
  const row = db()
    .prepare("SELECT fingerprint, summary, updated_at FROM memory_summaries WHERE companion = ? AND persona = ?")
    .get(companion, persona);
  return row ? plain<{ fingerprint: string; summary: string; updated_at: string }>(row) : null;
}

export function saveMemorySummary(companion: string, persona: string, fingerprint: string, summary: string) {
  db()
    .prepare(
      `INSERT INTO memory_summaries (companion, persona, fingerprint, summary) VALUES (?, ?, ?, ?)
       ON CONFLICT(companion, persona) DO UPDATE SET fingerprint = excluded.fingerprint, summary = excluded.summary,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`,
    )
    .run(companion, persona, fingerprint, summary);
}

// --- teams ---------------------------------------------------------------------------

export type AiMember = {
  name: string;
  color: "sage" | "clay" | "ink";
  introduction: string;
  use_case: string;
  knows: string[];
  jobs: string[];
  character: string[];
};

export type Team = {
  id: string;
  name: string;
  organisation: string | null;
  ai_member: AiMember;
  people: { name: string; role: string }[];
  created_at: string;
  updated_at: string;
};

type TeamRow = Omit<Team, "ai_member" | "people"> & { ai_member: string };

function hydrate(row: TeamRow): Team {
  const people = db()
    .prepare("SELECT name, role FROM team_members WHERE team_id = ? ORDER BY id")
    .all(row.id)
    .map((p) => plain<{ name: string; role: string }>(p));
  return { ...row, ai_member: json<AiMember>(row.ai_member, {} as AiMember), people };
}

export function listTeams(): Team[] {
  return (db().prepare("SELECT * FROM teams ORDER BY updated_at DESC").all() as TeamRow[]).map(hydrate);
}

export function getTeam(id: string): Team | null {
  const row = db().prepare("SELECT * FROM teams WHERE id = ?").get(id) as TeamRow | undefined;
  return row ? hydrate(row) : null;
}

export function saveTeam(t: { id: string; name: string; organisation: string | null; ai_member: AiMember; people: { name: string; role: string }[] }): Team {
  tx(() => {
    const d = db();
    d.prepare(
      `INSERT INTO teams (id, name, organisation, ai_member) VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, organisation = excluded.organisation,
         ai_member = excluded.ai_member, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`,
    ).run(t.id, t.name, t.organisation, JSON.stringify(t.ai_member));
    d.prepare("DELETE FROM team_members WHERE team_id = ?").run(t.id);
    const add = d.prepare("INSERT INTO team_members (team_id, name, role) VALUES (?, ?, ?)");
    for (const p of t.people) add.run(t.id, p.name, p.role);
  });
  return getTeam(t.id)!;
}

export function deleteTeam(id: string): boolean {
  return db().prepare("DELETE FROM teams WHERE id = ?").run(id).changes > 0;
}
