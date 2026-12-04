import Link from "next/link";
import { Suspense } from "react";
import Chat from "@/components/Chat";
import UnderDevelopment from "@/components/UnderDevelopment";
import ViewBar from "@/components/ViewBar";
import { Card, href, PageSkeleton, TopBar } from "@/components/ui";
import { journeyView } from "@/lib/brain";
import { chatCompanion, pageContext, personaOptions } from "@/lib/context";
import { t } from "@/lib/i18n";

/** 6 · Decision card for a senior adopter (canvas board "Decision card for a Collector"), in the web workspace. */
export default function Page(props: PageProps<"/[companion]/decision">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Decision {...props} />
    </Suspense>
  );
}

async function Decision(props: PageProps<"/[companion]/decision">) {
  const ctx = await pageContext(props, { persona: "adopter", lang: "en" });
  const { companion: c, persona, lang, journey } = ctx;
  const s = t(lang);
  const view = journey ? journeyView(journey.slug) : null;
  const pick = typeof ctx.search.job === "string" ? ctx.search.job : undefined;
  const path = `/${c.slug}/decision`;

  if (persona !== "pmu") {
    const roleName = ctx.personas.find((p) => p.slug === persona)?.data.name ?? persona;
    return (
      <div className="flex min-h-screen flex-col">
        <TopBar crumb={s.decisionTitle}>
          <ViewBar path={path} persona={persona} lang={lang} personas={personaOptions(ctx.personas)} keep={{ journey: journey?.slug, job: pick }} />
        </TopBar>
        <UnderDevelopment companion={c} roleName={roleName} backPath={path} />
      </div>
    );
  }

  // Open jobs, as the brain shows them: records not done, then use-case jobs with no record yet.
  const open = view
    ? [
        ...view.records
          .filter((r) => r.data.status !== "done")
          .map((r) => ({ slug: r.data.job, name: r.jobName, note: r.data.name })),
        ...view.notYetRecorded.map((j) => ({ slug: j.slug, name: j.name, note: "" })),
      ]
    : [];
  const chosen = open.find((o) => o.slug === pick);
  const starter = chosen && view
    ? `Draft a decision card for the District Collector on the job "${chosen.name}" in the journey ${view.journey.data.name}. One decision needed, phrased as a question; why now; what usually works, and whether that is observed in a journey or predicted by the package; what is not known yet. Keep it short enough to read on one screen. Put two or three decision options (short imperative phrases the Collector could choose) in the 'next' block.`
    : null;

  return (
    <div className="min-h-screen">
      <TopBar crumb={`${s.team(c.team)}${journey ? ` · ${journey.data.name.split(":")[0]}` : ""}`}>
        <ViewBar
          path={path}
          persona={persona}
          lang={lang}
          personas={personaOptions(ctx.personas)}
          keep={{ journey: journey?.slug, job: pick }}
        />
      </TopBar>
      {!ctx.brainOk && <p className="bg-clay-soft px-8 py-3 text-sm text-clay-dark">{s.brainMissing}</p>}

      <main className="mx-auto flex max-w-[960px] flex-col gap-4 px-4 py-6 sm:px-8">
        <Link href={href(`/${c.slug}`, { as: persona, lang, journey: journey?.slug })} className="text-sm">
          ← {c.name}
        </Link>

        {!chosen || !starter ? (
          <>
            <h1 className="m-0 font-serif text-2xl font-semibold sm:text-3xl">{s.decisionTitle}</h1>
            <p className="m-0 text-ink-2">{s.decisionLead(c.name)}</p>
            <Card className="flex flex-col gap-3">
              <div className="text-[13px] font-semibold text-muted">{s.decisionPick}</div>
              {open.length === 0 && <p className="m-0 text-sm text-muted">{s.notDocumented}</p>}
              <ul className="grid gap-2 sm:grid-cols-2">
                {open.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={href(path, { as: persona, lang, journey: journey?.slug, job: o.slug })}
                      className="block h-full rounded-xl border border-line-2 bg-card px-4 py-3 text-ink no-underline hover:bg-clay-soft"
                    >
                      <span className="font-medium">{o.name}</span>
                      {o.note && <span className="block text-xs text-muted">{o.note}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        ) : (
          <Card className="flex h-[calc(100dvh-9.5rem)] min-h-[440px] flex-col overflow-hidden !p-0">
            <Chat
              key={`${chosen.slug}-${persona}`}
              companion={chatCompanion(c)}
              persona={persona}
              lang={lang}
              variant="decision"
              persist={false}
              autoStart={{ id: "prepare-for-a-conversation", label: chosen.name, starter }}
              intro={
                <div className="flex flex-col gap-1.5">
                  <Link href={href(path, { as: persona, lang, journey: journey?.slug })} className="text-sm">
                    ← {s.back}
                  </Link>
                  <h1 className="m-0 font-serif text-2xl font-semibold">{s.decisionTitle}</h1>
                  <div className="text-[13px] text-ink-2">
                    {s.basedOn} {journey?.file} · {c.name}
                  </div>
                  <p className="m-0 text-xs text-muted">{s.decisionRecorded}</p>
                </div>
              }
            />
          </Card>
        )}
      </main>
    </div>
  );
}
