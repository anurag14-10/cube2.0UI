import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AiTag, CompanionAvatar, Eyebrow, href, PageSkeleton, TopBar } from "@/components/ui";
import { brainAvailable, orgName, personas } from "@/lib/brain";
import { companions } from "@/lib/companions";
import { t } from "@/lib/i18n";

/** 3 · Entry point: the companion directory (canvas board "Entry points"). No sign-in yet: you pick who you are. */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Directory />
    </Suspense>
  );
}

async function Directory() {
  await connection(); // read the brain and companion files on every request
  const s = t("en");
  const list = companions();
  const people = personas();
  return (
    <div className="min-h-screen">
      <TopBar>
        <span className="hidden text-sm text-ink-2 sm:inline">{s.tagline}</span>
      </TopBar>
      {!brainAvailable() && <p className="bg-clay-soft px-8 py-3 text-sm text-clay-dark">{s.brainMissing}</p>}
      <main className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-6 sm:p-8">
        <div>
          <Eyebrow>Discover</Eyebrow>
          <h1 className="m-0 mt-1 font-serif text-[28px] font-semibold leading-tight sm:text-[34px]">{s.companionsTitle}</h1>
          <p className="m-0 mt-1.5 max-w-[680px] text-ink-2">{s.companionsLead}</p>
        </div>
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <article key={c.slug} className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5">
              <div className="flex items-center gap-3">
                <CompanionAvatar letter={c.avatar.letter} color={c.avatar.color} size={48} />
                <div>
                  <div className="flex items-center gap-1.5 text-lg font-semibold">
                    {c.name} <AiTag />
                  </div>
                  <div className="text-[13px] text-muted">
                    {c.team} · {orgName(c.organisation)}
                  </div>
                </div>
              </div>
              <p className="m-0 text-sm">{c.introduction.en}</p>
              <div className="text-[13px] text-ink-2">{c.jobs.map((j) => j.name.en).join(" · ")}</div>
              <div className="mt-1 text-[13px] font-semibold text-muted">{s.talkTo(c.name)}, as:</div>
              <ul className="flex flex-col gap-2">
                {people.map((p) => {
                  const to = href(`/${c.slug}`, { as: p.slug, lang: "en" });
                  return (
                    <li key={p.slug}>
                      <Link
                        href={to}
                        className="block rounded-xl border border-line-2 px-3.5 py-2.5 text-ink no-underline hover:bg-clay-soft"
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-medium">{p.data.name}</span>
                          {p.slug !== "pmu" && (
                            <span className="flex-none rounded-md bg-line-3 px-2 py-0.5 text-[11px] text-muted">Under development</span>
                          )}
                        </span>
                        {p.data.onboarding_option && (
                          <span className="block text-[13px] text-ink-2">{p.data.onboarding_option}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="text-xs text-muted">Roles and their wording from personas/ in the brain.</div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
