import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { invoke, TOOLS, type ToolContext } from "./tools";

/**
 * One chat turn on the Claude Messages API: stream the answer, run the brain tools the model
 * asks for, loop until it is done. The conversation's earlier API messages come from the
 * database, so follow-ups keep their context (thinking blocks included, passed back unchanged).
 */

export type Model = { id: string; label: string };
/** A user or assistant message of the transcript (this app never stores system messages). */
export type Param = { role: "user" | "assistant"; content: Anthropic.Beta.Messages.BetaMessageContentParam };

function parseModels(raw: string): Model[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const [id, label] = item.split("|").map((s) => s.trim());
      return { id, label: label || id };
    });
}

export const MODELS: Model[] = parseModels(
  process.env.CLAUDE_MODELS ||
    "claude-opus-5-5|Claude Opus 5.5,claude-sonnet-5-5|Claude Sonnet 5.5,claude-haiku-5-5|Claude Haiku 5.5",
);
const configuredDefault = (process.env.DEFAULT_MODEL || "claude-sonnet-5-5").trim();
export const DEFAULT_MODEL = MODELS.some((m) => m.id === configuredDefault) ? configuredDefault : (MODELS[0]?.id ?? "");

const MAX_STEPS = Number(process.env.AGENT_MAX_TURNS) || 30;
const EFFORT = (["low", "medium", "high", "xhigh", "max"] as const).find((e) => e === process.env.AGENT_EFFORT) ?? "medium";
const MAX_TOKENS = 64_000;
/** Server-side refusal fallback: these models accept `fallbacks: "default"`. */
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5", "claude-fable-5-2", "claude-fable-5-1", "claude-opus-5"]);

/** Whether the SDK will find credentials: an API key, a token, or an `ant auth login` profile. */
export function credentialsReason(): string | null {
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE) return null;
  if (fs.existsSync(path.join(os.homedir(), ".config", "anthropic"))) return null;
  return "No Claude credentials: set ANTHROPIC_API_KEY in .env.local (or run `ant auth login`).";
}

let client: Anthropic | null = null;
function anthropic(): Anthropic {
  if (!client) client = new Anthropic({ maxRetries: 2 });
  return client;
}

export type TurnResult = {
  status: "done" | "stopped" | "error";
  text: string;
  error?: string;
  /** New API messages for the transcript; empty unless the turn completed. */
  added: Param[];
  usage: { input: number; output: number; cacheRead: number; cacheWrite: number };
};

/** A message a person can act on. Never raw SDK output. */
function explain(e: unknown, model: string): string {
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError)
    return "The Claude API key was rejected. Check ANTHROPIC_API_KEY in .env.local.";
  if (e instanceof Anthropic.NotFoundError) return `The model '${model}' isn't available for this API key. Start a new conversation with another model.`;
  if (e instanceof Anthropic.RateLimitError) return "Claude is rate-limited or out of quota right now. Wait a minute and try again.";
  if (e instanceof Anthropic.BadRequestError) {
    if (/too long|context|token/i.test(e.message)) return "This conversation has become too long for the model. Start a new conversation.";
    return "Claude rejected the request. Try rephrasing, or start a new conversation.";
  }
  if (e instanceof Anthropic.InternalServerError) return "Claude's service is busy or down. Try again in a minute.";
  if (e instanceof Anthropic.APIConnectionTimeoutError) return "Claude took too long to respond. Try again.";
  if (e instanceof Anthropic.APIConnectionError) return "The server couldn't reach Claude. Check the internet connection and try again.";
  return "Something went wrong while the companion was working. Send your message again.";
}

export async function runTurn(opts: {
  model: string;
  system: string;
  history: Param[];
  question: string;
  ctx: ToolContext;
  signal: AbortSignal;
  onText: (delta: string) => void;
}): Promise<TurnResult> {
  const { model, system, ctx, signal } = opts;
  const added: Param[] = [{ role: "user", content: opts.question }];
  const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  const texts: string[] = [];
  let wrote = false; // text already streamed in an earlier step: separate the next one
  const fallback = FALLBACK_MODELS.has(model);

  try {
    for (let step = 0; step < MAX_STEPS; step++) {
      let stepStarted = false;
      const stream = anthropic().beta.messages.stream(
        {
          model,
          max_tokens: MAX_TOKENS,
          system,
          tools: TOOLS,
          messages: [...opts.history, ...added],
          cache_control: { type: "ephemeral" },
          output_config: { effort: EFFORT },
          ...(fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
        },
        { signal },
      );
      stream.on("text", (delta) => {
        if (!stepStarted && wrote) opts.onText("\n\n");
        stepStarted = true;
        wrote = true;
        opts.onText(delta);
      });
      const msg = await stream.finalMessage();
      usage.input += msg.usage.input_tokens ?? 0;
      usage.output += msg.usage.output_tokens ?? 0;
      usage.cacheRead += msg.usage.cache_read_input_tokens ?? 0;
      usage.cacheWrite += msg.usage.cache_creation_input_tokens ?? 0;

      for (const b of msg.content) if (b.type === "text" && b.text.trim()) texts.push(b.text);

      if (msg.stop_reason === "refusal") {
        return { status: "error", text: texts.join("\n\n"), error: "The model declined to answer this. Try asking it another way.", added: [], usage };
      }
      const calls = msg.content.filter((b): b is Anthropic.Beta.Messages.BetaToolUseBlock => b.type === "tool_use");
      added.push({ role: "assistant", content: msg.content as Anthropic.Beta.Messages.BetaContentBlockParam[] });
      if (msg.stop_reason === "pause_turn") continue;
      if (!calls.length) return { status: "done", text: texts.join("\n\n"), added, usage };
      if (msg.stop_reason === "max_tokens") {
        return { status: "error", text: texts.join("\n\n"), error: "The answer got too long and was cut off. Ask for a shorter answer.", added: [], usage };
      }

      const results: Anthropic.Beta.Messages.BetaToolResultBlockParam[] = calls.map((call) => {
        const { text, isError } = invoke(ctx, call.name, call.input);
        return { type: "tool_result", tool_use_id: call.id, content: text, ...(isError ? { is_error: true } : {}) };
      });
      added.push({ role: "user", content: results });
      if (signal.aborted) throw new Anthropic.APIUserAbortError();
    }
    texts.push("_(I reached the step limit for one answer. Ask me to continue.)_");
    opts.onText("\n\n" + texts[texts.length - 1]);
    return { status: "done", text: texts.join("\n\n"), added, usage };
  } catch (e) {
    if (e instanceof Anthropic.APIUserAbortError || signal.aborted) {
      return { status: "stopped", text: texts.join("\n\n"), added: [], usage };
    }
    console.error("chat turn failed:", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return { status: "error", text: texts.join("\n\n"), error: explain(e, model), added: [], usage };
  }
}

/**
 * A short note on what a person has worked on with the companion, written from their recent
 * questions. One plain request: no tools, low effort. Returns null if Claude can't write it.
 */
export async function summariseMemory(opts: {
  model: string;
  companionName: string;
  items: { title: string; questions: string[] }[];
}): Promise<string | null> {
  const { model, companionName, items } = opts;
  const fallback = FALLBACK_MODELS.has(model);
  const transcript = items
    .map((c, i) => `Conversation ${i + 1}: ${c.title}\n${c.questions.map((q) => `- ${q.replace(/\s+/g, " ").slice(0, 400)}`).join("\n")}`)
    .join("\n\n");
  try {
    const msg = await anthropic().beta.messages.create({
      model,
      max_tokens: 4000,
      output_config: { effort: "low" },
      system:
        `You are ${companionName}, an AI adoption companion. Write what you remember about the person you have been ` +
        "talking with, from the questions they asked you. Write 2 or 3 short sentences, 50 words at most, in the " +
        'second person ("You are working on…", "You asked about…"): what they are working towards and the topics ' +
        "they come back to. Plain text only: no heading, no list, no markdown. Do not invent facts that the " +
        "questions do not show, and do not mention conversation numbers.",
      messages: [{ role: "user", content: `The person's recent questions, oldest first:\n\n${transcript}` }],
      ...(fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    });
    if (msg.stop_reason === "refusal") return null;
    const text = msg.content
      .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return text || null;
  } catch (e) {
    console.error("memory summary failed:", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return null;
  }
}
