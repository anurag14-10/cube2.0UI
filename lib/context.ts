import "server-only";
import { notFound } from "next/navigation";
import { brainAvailable, isPersona, journeysFor, journeyView, personas, type Entry, type Persona, type PersonaSlug } from "./brain";
import { companion as loadCompanion, jobsFor, type Companion } from "./companions";
import { isLang, type Lang } from "./i18n";
import type { ChatJob } from "@/components/Chat";

type Props = {
  params: Promise<{ companion: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

/** Who is looking (persona, language) and at which companion: from the URL, since there is no sign-in. */
export async function pageContext(props: Props, defaults: { persona: PersonaSlug; lang: Lang }) {
  const { companion: slug } = await props.params;
  const sp = await props.searchParams;
  const companion = loadCompanion(slug);
  if (!companion) notFound();
  const as = one(sp.as);
  const lg = one(sp.lang);
  const persona: PersonaSlug = isPersona(as) ? as : defaults.persona;
  const lang: Lang = isLang(lg) ? lg : defaults.lang;
  const journeys = journeysFor(companion.knowledge.use_case);
  const journeySlug = one(sp.journey);
  // Default: the journey the brain knows most about (most job records).
  const recordCount = (slug: string) => journeyView(slug)?.records.length ?? 0;
  const richest = [...journeys].sort((a, b) => recordCount(b.slug) - recordCount(a.slug))[0];
  const journey = journeys.find((j) => j.slug === journeySlug) ?? richest ?? null;
  return {
    companion,
    persona,
    lang,
    journeys,
    journey,
    personas: personas(),
    brainOk: brainAvailable(),
    jobs: chatJobs(companion, persona, lang),
    search: sp,
  };
}

export function chatJobs(c: Companion, persona: PersonaSlug, lang: Lang): ChatJob[] {
  return jobsFor(c, persona).map((j) => ({ id: j.id, label: j.name[lang] ?? j.name.en, starter: j.starter[lang] ?? j.starter.en }));
}

export function chatCompanion(c: Companion) {
  return { slug: c.slug, name: c.name, letter: c.avatar.letter, color: c.avatar.color };
}

/** Personas as the header's role menu shows them. */
export function personaOptions(list: Entry<Persona>[]) {
  return list.map((p) => ({ slug: p.slug, name: p.data.name, description: p.data.onboarding_option }));
}
