import { documented, journeyView, type Entry, type Journey } from "@/lib/brain";
import { t, type Lang } from "@/lib/i18n";
import { Card, Chip, Eyebrow, href, NotDocumented } from "./ui";
import Link from "next/link";

/** A journey as the brain records it: stage, status, the jobs lived and the ones with no record yet. */
export default function JourneyPanel({
  slug,
  journeys,
  lang,
  path,
  keep,
}: {
  slug: string;
  journeys: Entry<Journey>[];
  lang: Lang;
  path: string;
  keep: Record<string, string | undefined>;
}) {
  const s = t(lang);
  const view = journeyView(slug);
  if (!view) return null;
  const { journey, records, notYetRecorded, organizations } = view;
  const d = journey.data;
  const place = [d.context?.place?.district, d.context?.place?.state].filter(Boolean).join(", ");
  return (
    <Card className="flex flex-col gap-2.5">
      <Eyebrow>{s.yourJourney}</Eyebrow>
      {journeys.length > 1 && (
        <nav aria-label={s.yourJourney} className="flex flex-wrap gap-1.5">
          {journeys.map((j) => (
            <Link
              key={j.slug}
              href={href(path, { ...keep, journey: j.slug })}
              scroll={false}
              aria-current={j.slug === slug ? "page" : undefined}
              className={
                j.slug === slug
                  ? "rounded-full bg-sage-soft px-2.5 py-1 text-xs text-sage-ink no-underline"
                  : "rounded-full border border-line-2 px-2.5 py-1 text-xs text-ink-2 no-underline"
              }
            >
              {j.data.name.split(":")[0]}
            </Link>
          ))}
        </nav>
      )}
      <div className="font-semibold">{d.name}</div>
      {documented(d.summary) && <p className="m-0 text-sm">{d.summary}</p>}
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-muted">{s.stage}</dt>
        <dd>{documented(d.stage) ? d.stage : <NotDocumented label={s.notDocumented} />}</dd>
        <dt className="text-muted">{s.status}</dt>
        <dd>{documented(d.status) ? d.status : <NotDocumented label={s.notDocumented} />}</dd>
        {place && (
          <>
            <dt className="text-muted">Place</dt>
            <dd>{place}</dd>
          </>
        )}
      </dl>

      <div className="mt-1 text-[13px] text-muted">
        {s.lived} ({records.length})
      </div>
      {records.length === 0 ? (
        <NotDocumented label={s.notDocumented} />
      ) : (
        <ul className="flex flex-col gap-1.5 text-sm">
          {records.map((r) => (
            <li key={r.slug} className="flex flex-col">
              <span>{r.jobName}</span>
              <span className="text-xs text-muted">
                {r.data.name} ·{" "}
                {documented(r.data.status) ? r.data.status : <NotDocumented label={s.notDocumented.toLowerCase()} />}
              </span>
            </li>
          ))}
        </ul>
      )}

      <details className="mt-1 text-sm">
        <summary className="cursor-pointer text-[13px] text-muted">
          {s.notYetRecorded} ({notYetRecorded.length})
        </summary>
        <ul className="mt-1.5 flex flex-col gap-1">
          {notYetRecorded.map((j) => (
            <li key={j.slug}>{j.name}</li>
          ))}
        </ul>
      </details>

      {organizations.length > 0 && (
        <>
          <div className="mt-1 text-[13px] text-muted">{s.organisations}</div>
          <div className="flex flex-wrap gap-1.5">
            {organizations.map((o) => (
              <Chip key={o.slug}>
                {o.name}
                {o.roles?.length ? ` · ${o.roles.join(", ")}` : ""}
              </Chip>
            ))}
          </div>
        </>
      )}
      <div className="text-xs text-muted">From {journey.file}</div>
    </Card>
  );
}
