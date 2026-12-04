import Link from "next/link";
import type { ReactNode } from "react";

const AVATAR_BG = { sage: "bg-sage", clay: "bg-clay", ink: "bg-ink" } as const;

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/** An AI member: square avatar. People get round ones (PersonAvatar). */
export function CompanionAvatar({
  letter,
  color = "sage",
  size = 56,
  className,
}: {
  letter: string;
  color?: keyof typeof AVATAR_BG;
  size?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cx("flex flex-none items-center justify-center font-serif font-semibold text-card", AVATAR_BG[color], className)}
      style={{ width: size, height: size, borderRadius: size / 4, fontSize: size * 0.46 }}
    >
      {letter}
    </div>
  );
}

export function AiTag() {
  return <span className="rounded bg-ink px-1.5 py-px text-[11px] font-semibold text-card">AI</span>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx("rounded-2xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(31,27,22,0.04),0_8px_24px_-16px_rgba(31,27,22,0.12)]", className)}>{children}</section>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-xs font-semibold uppercase tracking-[.06em] text-muted">{children}</div>;
}

export function Chip({ children, tone = "line" }: { children: ReactNode; tone?: "line" | "sage" | "clay" }) {
  const tones = {
    line: "border border-line-2 text-ink-2",
    sage: "bg-sage-soft text-sage-ink",
    clay: "bg-clay-soft text-clay-dark",
  };
  return <span className={cx("inline-block rounded-md px-2.5 py-0.5 text-xs", tones[tone])}>{children}</span>;
}

export function NotDocumented({ label = "Not documented" }: { label?: string }) {
  return <span className="text-muted italic">{label}</span>;
}

/** The app's header: stays at the top while the page scrolls, and always fits on one row. */
export function TopBar({ crumb, children }: { crumb?: ReactNode; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-4 sm:px-8">
        <Link href="/" className="flex-none font-serif text-[22px] font-semibold text-clay no-underline">
          Cube
        </Link>
        {crumb && (
          <>
            <span aria-hidden className="flex-none text-muted">
              /
            </span>
            <span className="min-w-0 truncate font-semibold">{crumb}</span>
          </>
        )}
        <span className="grow" />
        {children && <div className="flex flex-none items-center gap-2">{children}</div>}
      </div>
    </header>
  );
}

/** Shown while a page reads the brain: the header plus placeholders, so nothing jumps. */
export function PageSkeleton() {
  return (
    <div className="min-h-screen" aria-busy="true">
      <div className="sticky top-0 z-30 h-14 border-b border-line bg-card" />
      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="hidden h-72 animate-pulse rounded-2xl bg-line-3 lg:block" />
        <div className="h-[60vh] animate-pulse rounded-2xl bg-line-3" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/** Pill links that set one query parameter, keeping the others. */
export function PillLinks({
  label,
  items,
}: {
  label: string;
  items: { href: string; text: string; active: boolean; title?: string }[];
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1.5 text-[13px]">
      <span className="text-muted">{label}</span>
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          title={i.title}
          aria-current={i.active ? "page" : undefined}
          className={cx(
            "rounded-full px-3 py-1.5 no-underline",
            i.active ? "bg-sage-soft text-sage-ink" : "border border-line-2 text-ink-2 hover:bg-paper",
          )}
        >
          {i.text}
        </Link>
      ))}
    </nav>
  );
}

export function href(path: string, params: Record<string, string | undefined>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
  const s = q.toString();
  return s ? `${path}?${s}` : path;
}
