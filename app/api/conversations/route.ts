import { isPersona } from "@/lib/brain";
import { listConversations } from "@/lib/db";

/** Recent conversations with a companion, newest first; optionally only those in one role. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const companion = url.searchParams.get("companion") ?? "";
  if (!/^[a-z0-9-]{1,64}$/.test(companion)) return Response.json({ error: "Unknown companion." }, { status: 400 });
  const as = url.searchParams.get("as");
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 20, 1), 100);
  const rows = listConversations(companion, isPersona(as) ? as : undefined, limit);
  return Response.json(
    { conversations: rows.map(({ id, title, persona, lang, model, questions, updated_at }) => ({ id, title, persona, lang, model, questions, updated_at })) },
    { headers: { "cache-control": "no-store" } },
  );
}
