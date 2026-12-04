import Link from "next/link";
import { Suspense } from "react";
import Chat from "@/components/Chat";
import JobButton from "@/components/JobButton";
import JourneyPanel from "@/components/JourneyPanel";
import RecentConversations from "@/components/RecentConversations";
import UnderDevelopment from "@/components/UnderDevelopment";
import ViewBar from "@/components/ViewBar";
import { AiTag, Card, CompanionAvatar, Eyebrow, href, PageSkeleton, TopBar } from "@/components/ui";
import { chatCompanion, pageContext, personaOptions } from "@/lib/context";
import { t } from "@/lib/i18n";

/** 1 · The companion's home on the web workspace (canvas board "Vaani home, PMU on web"). */
export default function Page(props: PageProps<"/[companion]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Home {...props} />
    </Suspense>
  );
}

const STICKY = "lg:sticky lg:top-[4.5rem] lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain";

async function Home(props: PageProps<"/[companion]">) {
  const ctx = await pageContext(props, { persona: "pmu", lang: "en" });
  const { companion: c, persona, lang, jobs, journey } = ctx;
  const s = t(lang);
  const path = `/${c.slug}`;
  const keep = { as: persona, lang, journey: journey?.slug };
  const personaName = ctx.personas.find((p) => p.slug === persona)?.data.name ?? persona;

  // Only the PMU view is ready; every other role sees the under-development page.
  if (persona !== "pmu") {
    return (
      <div className="flex min-h-screen flex-col">
        <TopBar crumb={s.team(c.team)}>
          <ViewBar path={path} persona={persona} lang={lang} personas={personaOptions(ctx.personas)} keep={{ journey: journey?.slug }} />
        </TopBar>
        <UnderDevelopment companion={c} roleName={personaName} backPath={path} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <TopBar crumb={s.team(c.team)}>
        <ViewBar path={path} persona={persona} lang={lang} personas={personaOptions(ctx.personas)} keep={{ journey: journey?.slug }} />
      </TopBar>
      {!ctx.brainOk && <p className="bg-clay-soft px-8 py-3 text-sm text-clay-dark">{s.brainMissing}</p>}

      <div className="mx-auto grid max-w-[1440px] items-start gap-5 px-4 py-5 sm:px-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <aside className={`flex flex-col gap-4 ${STICKY}`}>
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <CompanionAvatar letter={c.avatar.letter} color={c.avatar.color} />
              <div className="min-w-0">
                <div className="font-serif text-[22px] font-semibold">{c.name}</div>
                <div className="flex items-start gap-1.5 text-[13px] leading-snug text-muted">
                  <span className="mt-px">
                    <AiTag />
                  </span>
                  {s.aiMemberOf(c.team)}
                </div>
              </div>
            </div>
            <p className="m-0 text-sm">{c.introduction[lang] ?? c.introduction.en}</p>
            <Eyebrow>{s.whatICanDo}</Eyebrow>
            {jobs.map((j, i) => (
              <JobButton key={j.id} job={j} primary={i === 0} />
            ))}
            <p className="m-0 text-xs text-muted">
              {s.jobsDependOnRole} {personaName}.
            </p>
          </Card>

          <Card className="flex flex-col gap-2">
            <Eyebrow>{s.team(c.team)}</Eyebrow>
            <p className="m-0 text-sm text-muted">{s.noPeopleYet}</p>
            <div className="flex items-center gap-2.5">
              <CompanionAvatar letter={c.avatar.letter} color={c.avatar.color} size={32} />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium">
                  {c.name} <AiTag />
                </div>
                <div className="text-xs text-muted">AI member</div>
              </div>
            </div>
            <p className="m-0 mt-1 text-xs text-muted">{s.avatarLegend}</p>
          </Card>
        </aside>

        {/* The chat comes first on phones and tablets: it is what people come for. */}
        <main className="order-first flex min-w-0 flex-col gap-3 lg:order-none">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="m-0 font-serif text-2xl font-semibold sm:text-3xl">{s.greeting(c.name)}</h1>
          </div>
          <p className="m-0 -mt-1 hidden text-sm text-ink-2 sm:block">{s.intro}</p>
          <Card className="flex h-[calc(100dvh-8.5rem)] min-h-[440px] flex-col overflow-hidden !p-0 sm:h-[calc(100dvh-11rem)] lg:h-[calc(100dvh-12.75rem)]">
            <Chat key={persona} companion={chatCompanion(c)} persona={persona} lang={lang} jobs={jobs} />
          </Card>
        </main>

        <aside className="flex flex-col gap-4 lg:col-start-2 xl:sticky xl:top-[4.5rem] xl:col-start-auto xl:max-h-[calc(100dvh-6.5rem)] xl:overflow-y-auto xl:overscroll-contain">
          <Card>
            <RecentConversations companion={c.slug} persona={persona} lang={lang} />
          </Card>
          {journey && <JourneyPanel slug={journey.slug} journeys={ctx.journeys} lang={lang} path={path} keep={keep} />}
          <Card className="flex flex-col gap-2">
            <Eyebrow>{s.whatRemembers(c.name)}</Eyebrow>
            <p className="m-0 text-sm">{s.memoryOff}</p>
            <Link href={href(`${path}/profile`, { as: persona, lang })} className="text-sm font-medium">
              {s.seeHowTalks(c.name)}
            </Link>
          </Card>
          <Card className="flex flex-col gap-2">
            <Eyebrow>{s.surfaces}</Eyebrow>
            <Link href={href(`${path}/decision`, { as: persona, lang, journey: journey?.slug })} className="text-sm">
              {s.surfaceDecision}
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  );
}
