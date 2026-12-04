import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Lang } from "./i18n";
import type { PersonaSlug } from "./brain";
import { COMPANIONS_DIR } from "./paths";

/** Companion configurations: companions/*.json in the project folder (version-controlled design config). */
const DIR = COMPANIONS_DIR;

export type CompanionJob = {
  id: string;
  name: Record<Lang, string>;
  actions: string[];
  offered_to: PersonaSlug[];
  lead_for?: PersonaSlug[];
  skills: string[];
  may: "Answer" | "Draft" | "Propose";
  starter: Record<Lang, string>;
};

export type Companion = {
  slug: string;
  name: string;
  avatar: { letter: string; color: "sage" | "clay" | "ink" };
  team: string;
  organisation: string;
  source: string;
  introduction: Record<Lang, string>;
  character: string[];
  knowledge: { use_case: string; package: string; journeys: string; organizations: string; other_initiatives: boolean };
  jobs: CompanionJob[];
};

export function companions(): Companion[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Companion);
}

export function companion(slug: string): Companion | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return companions().find((c) => c.slug === slug) ?? null;
}

/** The jobs offered to a persona, its lead job first. */
export function jobsFor(c: Companion, persona: PersonaSlug): CompanionJob[] {
  const leads = (j: CompanionJob) => (j.lead_for?.includes(persona) ? 0 : 1);
  return c.jobs.filter((j) => j.offered_to.includes(persona)).sort((a, b) => leads(a) - leads(b));
}
