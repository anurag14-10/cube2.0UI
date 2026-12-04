import Link from "next/link";
import { Construction } from "lucide-react";
import { href } from "./ui";

/** Shown in place of a companion's pages for every role but PMU, while those views are being built. */
export default function UnderDevelopment({
  companion,
  roleName,
  backPath,
}: {
  companion?: { name: string };
  roleName?: string;
  /** Where "Switch to PMU" goes (the same page as PMU). */
  backPath?: string;
}) {
  return (
    <main className="mx-auto flex w-full max-w-[640px] grow flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-clay-soft text-clay-dark">
        <Construction size={30} aria-hidden />
      </div>
      <div className="text-xs font-semibold uppercase tracking-[.06em] text-muted">Under development</div>
      <h1 className="m-0 font-serif text-[28px] font-semibold leading-tight sm:text-[34px]">
        {roleName ? `The ${roleName} view is on its way` : "This page is on its way"}
      </h1>
      <p className="m-0 max-w-[480px] text-ink-2">
        {companion ? `${companion.name} is available to PMUs for now. ` : ""}
        We&apos;re building this experience and it will open here soon.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {backPath && (
          <Link
            href={href(backPath, { as: "pmu", lang: "en" })}
            className="rounded-[10px] bg-clay px-4 py-2.5 text-sm font-semibold !text-white no-underline hover:bg-clay-dark"
          >
            Continue as PMU
          </Link>
        )}
        <Link href="/" className="rounded-[10px] border border-line-2 px-4 py-2.5 text-sm font-medium text-ink no-underline hover:bg-paper">
          All companions
        </Link>
      </div>
    </main>
  );
}
