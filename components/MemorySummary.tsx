"use client";

import { useEffect, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { useChatState } from "./chat-store";

type Memory = { summary: string | null; state: "empty" | "ready" | "unavailable" };

/** A short note, written by Claude from the person's recent questions, of what the companion remembers. */
export default function MemorySummary({ companion, persona, lang }: { companion: string; persona: string; lang: Lang }) {
  const s = t(lang);
  const { version, busy } = useChatState();
  const [loaded, setLoaded] = useState<{ key: string; memory: Memory } | null>(null);
  const key = `${companion}|${persona}|${version}`;
  // Showing the note for an earlier state of the conversations while the new one is written.
  const refreshing = loaded !== null && loaded.key !== key;
  const memory = loaded?.memory ?? null;

  useEffect(() => {
    if (busy) return; // wait until the answer is saved
    const ctrl = new AbortController();
    fetch(`/api/memory?companion=${companion}&as=${persona}`, { signal: ctrl.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((d: Memory) => setLoaded({ key, memory: { summary: d.summary ?? null, state: d.state ?? "unavailable" } }))
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setLoaded((l) => ({ key, memory: l?.memory ?? { summary: null, state: "unavailable" } }));
      });
    return () => ctrl.abort();
  }, [companion, persona, key, busy]);

  if (memory === null) return <div className="h-14 animate-pulse rounded-lg bg-line-3" />;
  if (!memory.summary) {
    return <p className="m-0 rounded-xl bg-paper px-3.5 py-3 text-[13px] leading-relaxed text-muted">{memory.state === "empty" ? s.memoryEmpty : s.memoryUnavailable}</p>;
  }
  return (
    <div className="flex flex-col gap-1">
      <p className={`m-0 text-sm leading-relaxed text-ink-2 transition-opacity ${refreshing ? "opacity-60" : ""}`}>{memory.summary}</p>
      <p className="m-0 text-xs text-muted">{refreshing ? s.memoryUpdating : s.memoryFrom}</p>
    </div>
  );
}
