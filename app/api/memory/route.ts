import { isPersona } from "@/lib/brain";
import { companion as loadCompanion } from "@/lib/companions";
import { credentialsReason, DEFAULT_MODEL, summariseMemory } from "@/lib/agent/run";
import { getMemorySummary, memorySource, saveMemorySummary } from "@/lib/db";

/**
 * What the companion remembers about the person in one role: a short summary of their recent
 * questions. Written by Claude, kept in the database, and rewritten only when the saved
 * conversations change.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("companion") ?? "";
  const as = url.searchParams.get("as");
  const companion = /^[a-z0-9-]{1,64}$/.test(slug) ? loadCompanion(slug) : null;
  if (!companion) return Response.json({ error: "Unknown companion." }, { status: 400 });
  if (!isPersona(as)) return Response.json({ error: "Unknown persona." }, { status: 400 });
  const headers = { "cache-control": "no-store" };

  const { items, fingerprint } = memorySource(companion.slug, as);
  if (!items.length) return Response.json({ summary: null, state: "empty" }, { headers });

  const cached = getMemorySummary(companion.slug, as);
  if (cached?.fingerprint === fingerprint) {
    return Response.json({ summary: cached.summary, updated_at: cached.updated_at, state: "ready" }, { headers });
  }
  if (credentialsReason() || !DEFAULT_MODEL) {
    return Response.json({ summary: cached?.summary ?? null, state: "unavailable" }, { headers });
  }

  const summary = await summariseMemory({ model: DEFAULT_MODEL, companionName: companion.name, items });
  if (!summary) return Response.json({ summary: cached?.summary ?? null, state: "unavailable" }, { headers });
  saveMemorySummary(companion.slug, as, fingerprint, summary);
  return Response.json({ summary, updated_at: new Date().toISOString(), state: "ready" }, { headers });
}
