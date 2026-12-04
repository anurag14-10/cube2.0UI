import { listTeams, saveTeam, type AiMember } from "@/lib/db";

const COLORS = new Set(["sage", "clay", "ink"]);
const SLUG = /^[a-z0-9-]{0,64}$/;

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
function slugs(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && /^[a-z0-9:-]{1,128}$/.test(x)).slice(0, 100) : [];
}

export async function GET() {
  return Response.json({ teams: listTeams() }, { headers: { "cache-control": "no-store" } });
}

/** Saves the setup wizard: a new team, or an update when `id` names a saved one. */
export async function POST(request: Request) {
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return Response.json({ error: "The request was not valid JSON." }, { status: 400 });
  const name = text(b.name, 120);
  if (!name) return Response.json({ error: "Give the team a name." }, { status: 400 });
  const organisation = text(b.organisation, 64);
  if (!SLUG.test(organisation)) return Response.json({ error: "Unknown organisation." }, { status: 400 });
  const ai = (b.ai_member ?? {}) as Record<string, unknown>;
  const aiName = text(ai.name, 60);
  if (!aiName) return Response.json({ error: "Give the AI member a name." }, { status: 400 });
  const member: AiMember = {
    name: aiName,
    color: COLORS.has(String(ai.color)) ? (ai.color as AiMember["color"]) : "sage",
    introduction: text(ai.introduction, 600),
    use_case: SLUG.test(text(ai.use_case, 64)) ? text(ai.use_case, 64) : "",
    knows: slugs(ai.knows),
    jobs: slugs(ai.jobs),
    character: Array.isArray(ai.character) ? ai.character.map((c) => text(c, 40)).filter(Boolean).slice(0, 10) : [],
  };
  const people = (Array.isArray(b.people) ? b.people : [])
    .map((p) => ({ name: text((p as Record<string, unknown>)?.name, 80), role: text((p as Record<string, unknown>)?.role, 80) }))
    .filter((p) => p.name)
    .slice(0, 50);
  const id = typeof b.id === "string" && /^[A-Za-z0-9-]{8,64}$/.test(b.id) ? b.id : crypto.randomUUID();
  const team = saveTeam({ id, name, organisation: organisation || null, ai_member: member, people });
  return Response.json({ team }, { status: 201 });
}
