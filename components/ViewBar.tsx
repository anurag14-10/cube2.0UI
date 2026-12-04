"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { t, type Lang } from "@/lib/i18n";
import { cx } from "./ui";

type PersonaOption = { slug: string; name: string; description?: string };

/**
 * "Viewing as" (a persona from the brain), in the header. Stands in for sign-in.
 * Changing role starts a new conversation.
 */
export default function ViewBar({
  path,
  persona,
  lang,
  personas,
  keep = {},
}: {
  path: string;
  persona: string;
  lang: Lang;
  personas: PersonaOption[];
  keep?: Record<string, string | undefined>;
}) {
  const s = t(lang);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [target, setTarget] = useState<"persona" | null>(null);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const current = personas.find((p) => p.slug === persona);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    const i = Math.max(0, personas.findIndex((p) => p.slug === persona));
    items.current[i]?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, personas, persona]);

  function go(params: Record<string, string | undefined>, which: "persona") {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...keep, ...params })) if (v) q.set(k, v);
    setTarget(which);
    start(() => router.push(q.size ? `${path}?${q}` : path, { scroll: false }));
  }

  function pickPersona(slug: string) {
    setOpen(false);
    if (slug !== persona) go({ as: slug, lang }, "persona");
  }

  return (
    <div className="flex items-center gap-2" ref={root}>
      <div className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
            }
          }}
          className="flex h-9 items-center gap-1.5 rounded-full border border-line-2 bg-card pl-3 pr-2 text-[13px] text-ink hover:bg-paper"
        >
          <span className="hidden text-muted sm:inline">{s.viewingAs}</span>
          <span className="max-w-[9rem] truncate font-medium">{current?.name ?? persona}</span>
          {pending && target === "persona" ? (
            <Loader2 size={14} className="animate-spin text-muted" aria-hidden />
          ) : (
            <ChevronDown size={14} className={cx("text-muted transition-transform", open && "rotate-180")} aria-hidden />
          )}
        </button>
        {open && (
          <div
            role="menu"
            aria-label={s.changeRole}
            className="absolute right-0 top-[calc(100%+6px)] z-40 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-line bg-card p-1.5 shadow-lg"
            onKeyDown={(e) => {
              const n = personas.length;
              const i = items.current.findIndex((el) => el === document.activeElement);
              if (e.key === "ArrowDown") {
                e.preventDefault();
                items.current[(i + 1) % n]?.focus();
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                items.current[(i - 1 + n) % n]?.focus();
              } else if (e.key === "Tab") setOpen(false);
            }}
          >
            {personas.map((p, i) => (
              <button
                key={p.slug}
                ref={(el) => {
                  items.current[i] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={p.slug === persona}
                onClick={() => pickPersona(p.slug)}
                className={cx(
                  "flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left outline-offset-0 hover:bg-paper focus-visible:bg-paper",
                  p.slug === persona && "bg-sage-softer",
                )}
              >
                <Check size={15} aria-hidden className={cx("mt-0.5 flex-none", p.slug === persona ? "text-sage" : "invisible")} />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">{p.name}</span>
                  {p.description && <span className="block text-xs text-ink-2">{p.description}</span>}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
