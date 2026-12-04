import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import Chat from "@/components/Chat";
import RecentConversations from "@/components/RecentConversations";
import { AiTag, Card, CompanionAvatar, cx, Eyebrow, href, PageSkeleton, TopBar } from "@/components/ui";
import { brainAvailable, orgName, readEntry, type Persona } from "@/lib/brain";
import { companion as loadCompanion, companions } from "@/lib/companions";
import { chatCompanion, chatJobs } from "@/lib/context";
import { t } from "@/lib/i18n";

/** PMU chat: a PMU first picks a companion, then talks to it. The role is fixed to PMU. */
export default function Page(props: PageProps<"/chat">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PmuChat {...props} />
    </Suspense>
  );
}

const PERSONA = "pmu" as const;
const LANG = "en" as const;

async function PmuChat(props: PageProps<"/chat">) {
  await connection();
  const sp = await props.searchParams;
  const s = t(LANG);
  const list = companions();
  const slug = typeof sp.companion === "string" ? sp.companion : undefined;
  const c = slug ? loadCompanion(slug) : null;
  const pmuName = readEntry<Persona>("personas", PERSONA)?.data.name ?? "PMU";

  return (
    <div className="min-h-screen">
      <TopBar crumb="PMU chat">
        <span className="flex h-9 items-center gap-1.5 rounded-full border border-line-2 bg-card px-3 text-[13px]">
          <span className="hidden text-muted sm:inline">{s.viewingAs}</span>
          <span className="font-medium">{pmuName}</span>
        </span>
      </TopBar>
      {!brainAvailable() && <p className="bg-clay-soft px-8 py-3 text-sm text-clay-dark">{s.brainMissing}</p>}

      {!c ? (
        <main className="mx-auto flex max-w-[960px] flex-col gap-5 px-4 py-8 sm:px-8">
          <div>
            <Eyebrow>Step 1 · Pick a companion</Eyebrow>
            <h1 className="m-0 mt-1 font-serif text-[28px] font-semibold leading-tight sm:text-[34px]">Who do you want to talk to?</h1>
            <p className="m-0 mt-1.5 text-ink-2">Pick a companion to start a PMU conversation. You can switch companions later.</p>
          </div>
          {slug && <p className="m-0 text-sm text-clay-dark">No companion called “{slug}”. Pick one below.</p>}
          <ul className="grid gap-3 sm:grid-cols-2">
            {list.map((x) => (
              <li key={x.slug}>
                <Link
                  href={href("/chat", { companion: x.slug })}
                  className="flex h-full items-start gap-3 rounded-2xl border border-line bg-card p-4 text-ink no-underline hover:bg-clay-soft"
                >
                  <CompanionAvatar letter={x.avatar.letter} color={x.avatar.color} size={44} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 font-semibold">
                      {x.name} <AiTag />
                    </span>
                    <span className="block text-[13px] text-muted">
                      {x.team} · {orgName(x.organisation)}
                    </span>
                    <span className="mt-1.5 block text-sm text-ink-2">{x.introduction[LANG] ?? x.introduction.en}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </main>
      ) : (
        <div className="mx-auto grid max-w-[1440px] items-start gap-5 px-4 py-5 sm:px-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[260px_minmax(0,1fr)_300px]">
          <aside className="flex flex-col gap-4 lg:sticky lg:top-[4.5rem]">
            <Card className="flex flex-col gap-2">
              <Eyebrow>Companion</Eyebrow>
              <ul className="flex flex-col gap-1.5">
                {list.map((x) => (
                  <li key={x.slug}>
                    <Link
                      href={href("/chat", { companion: x.slug })}
                      aria-current={x.slug === c.slug ? "page" : undefined}
                      className={cx(
                        "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-ink no-underline",
                        x.slug === c.slug ? "bg-sage-softer" : "hover:bg-paper",
                      )}
                    >
                      <CompanionAvatar letter={x.avatar.letter} color={x.avatar.color} size={30} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{x.name}</span>
                        <span className="block truncate text-xs text-muted">{x.team}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="flex flex-col gap-2">
              <Eyebrow>Full workspace</Eyebrow>
              <Link href={href(`/${c.slug}`, { as: PERSONA, lang: LANG })} className="text-sm">
                Open {c.name}&apos;s home
              </Link>
            </Card>
          </aside>

          <main className="order-first flex min-w-0 flex-col gap-3 lg:order-none">
            <h1 className="m-0 font-serif text-2xl font-semibold sm:text-3xl">{s.greeting(c.name)}</h1>
            <Card className="flex h-[calc(100dvh-8.5rem)] min-h-[440px] flex-col overflow-hidden !p-0 sm:h-[calc(100dvh-10rem)]">
              <Chat key={c.slug} companion={chatCompanion(c)} persona={PERSONA} lang={LANG} jobs={chatJobs(c, PERSONA, LANG)} />
            </Card>
          </main>

          <aside className="flex flex-col gap-4 lg:col-start-2 xl:sticky xl:top-[4.5rem] xl:col-start-auto">
            <Card>
              <RecentConversations companion={c.slug} persona={PERSONA} lang={LANG} />
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
