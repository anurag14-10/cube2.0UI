import path from "node:path";
import { answerSources, splitNext } from "@/lib/answer";
import { BRAIN_PATH, brainAvailable, isPersona } from "@/lib/brain";
import { companion as loadCompanion } from "@/lib/companions";
import {
  createConversation,
  getConversation,
  loadTranscript,
  saveTurn,
  updateConversation,
} from "@/lib/db";
import { BRAIN, LANGUAGES, systemPrompt, type PromptLang } from "@/lib/agent/prompts";
import { credentialsReason, DEFAULT_MODEL, MODELS, runTurn, type Param } from "@/lib/agent/run";
import { ToolContext } from "@/lib/agent/tools";
import { SKILLS_DIR } from "@/lib/paths";

/** One chat turn, streamed as server-sent events. The turn is saved to the database when it ends. */

const MAX_MESSAGE_CHARS = 8000;
const ID_RE = /^[A-Za-z0-9-]{8,64}$/;
const GENERIC_SKILL = {
  name: "company-brain-capture",
  root: path.join(SKILLS_DIR, "company-brain-capture"),
  filename: "SKILL.md",
  guard: null,
};

type Body = {
  message?: unknown;
  conversation_id?: unknown;
  companion?: unknown;
  persona?: unknown;
  lang?: unknown;
  job?: unknown;
  model?: unknown;
};

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Body | null;
  if (!body) return fail(400, "The request was not valid JSON.");
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > MAX_MESSAGE_CHARS) return fail(400, `Write a message of 1 to ${MAX_MESSAGE_CHARS} characters.`);
  const persona = body.persona;
  if (!isPersona(persona)) return fail(400, "Unknown persona.");
  const lang = body.lang;
  if (typeof lang !== "string" || !(lang in LANGUAGES)) return fail(400, "Unknown language.");
  const companion = typeof body.companion === "string" ? loadCompanion(body.companion) : null;
  if (!companion) return fail(404, "Unknown companion.");
  const job = typeof body.job === "string" && companion.jobs.some((j) => j.id === body.job) ? body.job : null;
  if (!brainAvailable()) return fail(503, "The brain folder was not found. Check BRAIN_PATH in .env.local.");
  const noKey = credentialsReason();
  if (noKey) return fail(503, noKey);

  // Continue a saved conversation (its model stays), or start a new one.
  const requestedId = typeof body.conversation_id === "string" && ID_RE.test(body.conversation_id) ? body.conversation_id : null;
  let conversation = requestedId ? getConversation(requestedId) : null;
  if (conversation && conversation.companion !== companion.slug) return fail(400, "That conversation belongs to another companion.");
  if (conversation) {
    updateConversation(conversation.id, { persona, lang, job: job ?? conversation.job });
  } else {
    const wanted = typeof body.model === "string" ? body.model : DEFAULT_MODEL;
    const model = MODELS.find((m) => m.id === wanted)?.id ?? DEFAULT_MODEL;
    if (!model) return fail(503, "No Claude model is configured (CLAUDE_MODELS).");
    const title = job ? (companion.jobs.find((j) => j.id === job)!.name[lang as PromptLang] ?? message) : message;
    conversation = createConversation({
      id: requestedId ?? crypto.randomUUID(),
      companion: companion.slug,
      persona,
      lang,
      job,
      model,
      title: title.replace(/\s+/g, " ").slice(0, 90),
    });
  }
  const conv = conversation;
  const modelLabel = MODELS.find((m) => m.id === conv.model)?.label ?? conv.model;

  const encoder = new TextEncoder();
  const abort = new AbortController();
  request.signal.addEventListener("abort", () => abort.abort());

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const send = (event: Record<string, unknown>) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          open = false;
        }
      };
      const ping = setInterval(() => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          open = false;
        }
      }, 15_000);

      const started = Date.now();
      let streamed = "";
      const ctx = new ToolContext({ ...BRAIN, root: BRAIN_PATH }, GENERIC_SKILL, send);
      send({ type: "start", conversation_id: conv.id, model: conv.model, model_label: modelLabel, title: conv.title });

      const result = await runTurn({
        model: conv.model,
        system: systemPrompt(companion, persona, lang as PromptLang, job ?? conv.job),
        history: loadTranscript<Param>(conv.id),
        question: message,
        ctx,
        signal: abort.signal,
        onText: (delta) => {
          streamed += delta;
          send({ type: "delta", text: delta });
        },
      });

      const { body: text, next } = splitNext(result.status === "done" ? result.text : streamed);
      const sources = answerSources(ctx.filesRead);
      try {
        saveTurn({
          conversationId: conv.id,
          model: conv.model,
          status: result.status,
          question: message,
          answer:
            result.status === "error"
              ? { role: "error", text: result.error ?? "Something went wrong." }
              : { role: "assistant", text, sources, next: result.status === "done" ? next : [] },
          transcript: result.added.map((m) => ({ role: m.role, content: m.content })),
          usage: result.usage,
          toolCalls: ctx.toolCalls,
          durationMs: Date.now() - started,
        });
      } catch (e) {
        console.error("could not save the turn:", e);
      }

      if (result.status === "done") send({ type: "done", text, next, sources, conversation_id: conv.id });
      else if (result.status === "error") send({ type: "error", message: result.error });
      clearInterval(ping);
      if (open) {
        open = false;
        try {
          controller.close();
        } catch {
          /* already closed by the client */
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache, no-transform", "x-accel-buffering": "no" },
  });
}
