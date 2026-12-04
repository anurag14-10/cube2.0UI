"use client";

import { useEffect, useState } from "react";
import { History, MessageSquare, Plus, Trash2 } from "lucide-react";
import { t, type Lang } from "@/lib/i18n";
import { openConversation, useChatState } from "./chat-store";
import { cx } from "./ui";

type Item = { id: string; title: string; questions: number; updated_at: string };

function ago(iso: string, lang: Lang): string {
  const secs = (Date.now() - new Date(iso).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  if (secs < 60) return rtf.format(0, "second");
  if (secs < 3600) return rtf.format(-Math.round(secs / 60), "minute");
  if (secs < 86400) return rtf.format(-Math.round(secs / 3600), "hour");
  return rtf.format(-Math.round(secs / 86400), "day");
}

/** Saved conversations with this companion in the current role (from the database). */
export default function RecentConversations({ companion, persona, lang }: { companion: string; persona: string; lang: Lang }) {
  const s = t(lang);
  const { conversationId, version, busy } = useChatState();
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/conversations?companion=${companion}&as=${persona}&limit=12`, { signal: ctrl.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((d: { conversations: Item[] }) => setItems(d.conversations ?? []))
      .catch(() => {});
    return () => ctrl.abort();
  }, [companion, persona, version]);

  async function remove(item: Item) {
    if (!window.confirm(`${s.deleteConversation}: “${item.title}”?`)) return;
    const r = await fetch(`/api/conversations/${item.id}`, { method: "DELETE" });
    if (r.ok || r.status === 404) {
      setItems((xs) => xs?.filter((x) => x.id !== item.id) ?? null);
      if (item.id === conversationId) openConversation(null);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <History size={14} aria-hidden className="flex-none text-clay" />
        <div className="grow text-xs font-semibold uppercase tracking-[.06em] text-muted">{s.recent}</div>
        {conversationId && (
          <button
            type="button"
            onClick={() => openConversation(null)}
            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-clay hover:bg-clay-soft"
          >
            <Plus size={13} aria-hidden /> {s.newChat}
          </button>
        )}
      </div>
      {items === null ? (
        <div className="h-16 animate-pulse rounded-lg bg-line-3" />
      ) : items.length === 0 ? (
        <p className="m-0 rounded-xl bg-paper px-3.5 py-3 text-[13px] leading-relaxed text-muted">{s.noRecent}</p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {items.map((c) => (
            <li key={c.id} className="group relative">
              <button
                type="button"
                disabled={busy && c.id !== conversationId}
                onClick={() => c.id !== conversationId && openConversation(c.id)}
                aria-current={c.id === conversationId ? "true" : undefined}
                className={cx(
                  "flex w-full items-start gap-2.5 rounded-xl py-2.5 pl-2.5 pr-9 text-left transition-colors disabled:opacity-60",
                  c.id === conversationId ? "bg-sage-softer" : "hover:bg-paper",
                )}
              >
                <MessageSquare size={14} aria-hidden className="mt-[3px] flex-none text-muted" />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm font-medium leading-snug text-ink">{c.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {s.questions(c.questions)} · {ago(c.updated_at, lang)}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => remove(c)}
                aria-label={`${s.deleteConversation}: ${c.title}`}
                className="absolute right-1 top-1.5 flex h-7 w-7 items-center justify-center rounded-md text-muted opacity-100 hover:bg-clay-soft hover:text-clay-dark focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <Trash2 size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
