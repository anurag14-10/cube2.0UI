import { conversationMessages, deleteConversation, getConversation } from "@/lib/db";
import { MODELS } from "@/lib/agent/run";

/** One saved conversation with its messages, as the chat shows them. */
export async function GET(_request: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  const { id } = await ctx.params;
  const conversation = getConversation(id);
  if (!conversation) return Response.json({ error: "Conversation not found." }, { status: 404 });
  return Response.json(
    {
      conversation: {
        ...conversation,
        model_label: MODELS.find((m) => m.id === conversation.model)?.label ?? conversation.model,
      },
      messages: conversationMessages(id),
    },
    { headers: { "cache-control": "no-store" } },
  );
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  const { id } = await ctx.params;
  return deleteConversation(id) ? new Response(null, { status: 204 }) : Response.json({ error: "Conversation not found." }, { status: 404 });
}
