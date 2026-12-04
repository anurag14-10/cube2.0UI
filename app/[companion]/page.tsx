import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Suspense } from "react";
import Chat from "@/components/Chat";
import MemorySummary from "@/components/MemorySummary";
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

const BANNER = {
  sage: "from-sage-soft via-sage-softer to-card",
  clay: "from-clay-soft via-clay-soft/60 to-card",
  ink: "from-line-2 via-line-3 to-card",
} as const;

const STICKY = "lg:sticky lg:top-[4.5rem] lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:overscroll-contain";

async function Home(props: PageProps<"/[companion]">) {
  const ctx = await pageContext(props, { persona: "pmu", lang: "en" });
  const { companion: c, persona, lang, jobs, journey } = ctx;
  const s = t(lang);
  const path = `/${c.slug}`;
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

      <div className="mx-auto grid max-w-[1440px] items-start gap-5 px-4 py-5 sm:px-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[300px_minmax(0,1fr)_320px]">
        <h1 className="sr-only">{s.greeting(c.name)}</h1>

        <aside className={`flex flex-col gap-4 ${STICKY}`}>
          <Card className="overflow-hidden !p-0">
            <div aria-hidden className={`h-16 bg-linear-to-br ${BANNER[c.avatar.color]}`} />
            <div className="-mt-8 flex flex-col gap-3 px-5 pb-5">
              <CompanionAvatar letter={c.avatar.letter} color={c.avatar.color} size={64} className="ring-4 ring-card" />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="m-0 font-serif text-[24px] font-semibold leading-tight">{c.name}</h2>
                  <AiTag />
                </div>
                <div className="mt-0.5 text-[13px] leading-snug text-muted">{s.aiMemberOf(c.team)}</div>
              </div>
              <p className="m-0 text-sm leading-relaxed text-ink-2">{c.introduction[lang] ?? c.introduction.en}</p>
            </div>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Sparkles size={14} aria-hidden className="flex-none text-clay" />
              <Eyebrow>{s.memoryTitle}</Eyebrow>
            </div>
            <MemorySummary companion={c.slug} persona={persona} lang={lang} />
            {/* Hidden for now: link to "How Vaani talks to you" (the profile page).
            <Link
              href={href(`${path}/profile`, { as: persona, lang })}
              className="group inline-flex items-center gap-1 self-start text-sm font-medium no-underline"
            >
              {s.seeHowTalks(c.name)}
              <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            */}
          </Card>
        </aside>

        {/* The chat comes first on phones and tablets: it is what people come for. */}
        <main className="order-first flex min-w-0 flex-col lg:order-none">
          <Card className="flex h-[calc(100dvh-6rem)] min-h-[520px] flex-col overflow-hidden !p-0">
            <Chat key={persona} companion={chatCompanion(c)} persona={persona} lang={lang} jobs={jobs} />
          </Card>
        </main>

        <aside className="flex flex-col gap-4 lg:col-start-2 xl:sticky xl:top-[4.5rem] xl:col-start-auto xl:max-h-[calc(100dvh-6.5rem)] xl:overflow-y-auto xl:overscroll-contain">
          <Card>
            <RecentConversations companion={c.slug} persona={persona} lang={lang} />
          </Card>
        </aside>
      </div>
    </div>
  );
}
