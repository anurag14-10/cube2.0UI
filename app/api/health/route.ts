import { connection } from "next/server";
import { brainAvailable } from "@/lib/brain";
import { dbAvailable } from "@/lib/db";
import { credentialsReason, DEFAULT_MODEL, MODELS } from "@/lib/agent/run";

/** What the chat needs to work: the brain, the database, Claude credentials, and the models. */
export async function GET() {
  await connection(); // checked on every request, never prerendered
  const reason = credentialsReason();
  const brain = brainAvailable();
  const database = dbAvailable();
  return Response.json(
    {
      ok: brain && database && !reason,
      brain,
      database,
      credentials: reason === null,
      reason,
      models: MODELS.map((m) => ({ ...m, available: reason === null, reason })),
      default_model: reason === null ? DEFAULT_MODEL : null,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
