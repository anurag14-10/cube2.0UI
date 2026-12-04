import { deleteTeam, getTeam } from "@/lib/db";

export async function GET(_request: Request, ctx: RouteContext<"/api/teams/[id]">) {
  const { id } = await ctx.params;
  const team = getTeam(id);
  return team ? Response.json({ team }) : Response.json({ error: "Team not found." }, { status: 404 });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/teams/[id]">) {
  const { id } = await ctx.params;
  return deleteTeam(id) ? new Response(null, { status: 204 }) : Response.json({ error: "Team not found." }, { status: 404 });
}
