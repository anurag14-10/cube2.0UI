import Link from "next/link";
import { Suspense } from "react";
import UnderDevelopment from "@/components/UnderDevelopment";
import ViewBar from "@/components/ViewBar";
import { Card, Chip, Eyebrow, href, NotDocumented, PageSkeleton, TopBar } from "@/components/ui";
import { documented, readEntry, type Persona } from "@/lib/brain";
import { pageContext, personaOptions } from "@/lib/context";
import { t } from "@/lib/i18n";

/** "How Vaani talks to me" and "What Vaani remembers": read from the reader's persona in the brain. */
export default function Page(props: PageProps<"/[companion]/profile">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Profile {...props} />
    </Suspense>
  );
}

function List({ items }: { items?: string[] }) {
  if (!items || items.length === 0) return <NotDocumented />;
  return (
    <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}

async function Profile(props: PageProps<"/[companion]/profile">) {
  const ctx = await pageContext(props, { persona: "pmu", lang: "en" });
  const { companion: c, persona, lang } = ctx;
  const s = t(lang);
  const p = readEntry<Persona>("personas", persona)?.data;

  if (persona !== "pmu") {
    return (
      <div className="flex min-h-screen flex-col">
        <TopBar crumb={s.seeHowTalks(c.name)}>
          <ViewBar path={`/${c.slug}/profile`} persona={persona} lang={lang} personas={personaOptions(ctx.personas)} />
        </TopBar>
        <UnderDevelopment companion={c} roleName={p?.name ?? persona} backPath={`/${c.slug}/profile`} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <TopBar crumb={s.seeHowTalks(c.name)}>
        <ViewBar path={`/${c.slug}/profile`} persona={persona} lang={lang} personas={personaOptions(ctx.personas)} />
      </TopBar>
      <main className="mx-auto flex max-w-[960px] flex-col gap-4 px-4 py-6 sm:px-8">
        <Link href={href(`/${c.slug}`, { as: persona, lang })} className="text-sm">
          ← {s.back}
        </Link>
        <h1 className="m-0 font-serif text-2xl font-semibold sm:text-3xl">{s.howTalks}</h1>
        <p className="m-0 max-w-[680px] text-ink-2">{s.howTalksLead(c.name)}</p>

        <Card className="flex flex-col gap-2">
          <Eyebrow>Character · fixed for everyone</Eyebrow>
          <div className="flex flex-wrap gap-2">
            {c.character.map((x) => (
              <span key={x} className="rounded-full bg-clay px-3.5 py-2 text-sm text-white">
                {x}
              </span>
            ))}
          </div>
          <div className="text-xs text-muted">From companions/{c.slug}.json · {c.source}</div>
        </Card>

        {!p ? (
          <Card>
            <NotDocumented />
          </Card>
        ) : (
          <Card className="flex flex-col gap-4">
            <div>
              <Eyebrow>You, as {p.name}</Eyebrow>
              {documented(p.summary) && <p className="m-0 mt-1 text-sm">{p.summary}</p>}
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-[13px] text-muted">{s.register}</dt>
                <dd className="m-0 text-sm">{p.answer_register ?? <NotDocumented />}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-muted">{s.confidence}</dt>
                <dd className="m-0 text-sm">{p.confidence ?? <NotDocumented />}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[13px] text-muted">{s.answerShape}</dt>
                <dd className="m-0 text-sm">{p.answer_shape ?? <NotDocumented />}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-muted">{s.leadWith}</dt>
                <dd className="m-0">
                  <List items={p.lead_with} />
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-muted">{s.offerNext}</dt>
                <dd className="m-0">
                  <List items={p.offer_next} />
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[13px] text-muted">{s.wantsToSee}</dt>
                <dd className="m-0">
                  <List items={p.wants_to_see?.map((w) => w.want)} />
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[13px] text-muted">{s.avoidTerms}</dt>
                <dd className="m-0 flex flex-wrap gap-1.5">
                  {p.avoid_terms?.length ? p.avoid_terms.map((a) => <Chip key={a}>{a}</Chip>) : <NotDocumented />}
                </dd>
              </div>
            </dl>
            <div className="text-xs text-muted">{s.fromPersona(persona)}</div>
          </Card>
        )}

        <Card className="flex flex-col gap-2">
          <Eyebrow>{s.whatRemembers(c.name)}</Eyebrow>
          <p className="m-0 text-sm">{s.memoryOff}</p>
        </Card>
      </main>
    </div>
  );
}
