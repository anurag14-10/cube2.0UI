import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import matter from "gray-matter";
import { PROJECT_ROOT } from "./paths";

/**
 * Reads the Cube 2.0 brain in place: markdown entries with YAML frontmatter.
 * Read-only, and read fresh on each request, so the UI always shows the brain as it is now.
 *
 * Layout (CONVENTIONS.md, schema v2 as restructured 2026-12-04): most types are one file per
 * entry (`jobs/<slug>.md`); journeys and packages are one directory per entry
 * (`journeys/<slug>/index.md`), with their job records and package jobs nested inside
 * (`journeys/<slug>/job-records/<record>.md`, `packages/<slug>/package-jobs/<pjob>.md`).
 */

/**
 * The brain folder. Default: `brain/` in this project, a snapshot of the Cube 2.0 brain that ships
 * with the app (so a host such as Vercel has it). BRAIN_PATH overrides it; a relative path is read
 * from the project folder, and `~` is the home folder.
 */
export const BRAIN_PATH = path.resolve(
  PROJECT_ROOT,
  (process.env.BRAIN_PATH || "brain").replace(/^~(?=\/)/, os.homedir()),
);

export type Entry<T = Record<string, unknown>> = {
  slug: string;
  folder: string;
  /** Path of the file inside the brain, e.g. `journeys/nandurbar-dehwali-bhili/index.md`. */
  file: string;
  data: T;
  body: string;
};

/** Types stored one directory per entry, the entry in index.md (SCHEMA.yml `layout: dir`). */
const DIR_LAYOUT = new Set(["journeys", "packages"]);
const SLUG = /^[a-z0-9-]+$/;

function load<T>(folder: string, slug: string, rel: string): Entry<T> | null {
  const file = path.join(BRAIN_PATH, rel);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { slug, folder, file: rel, data: plain(data) as T, body: content };
}

/** YAML dates become strings so entries can cross to client components. */
function plain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export function brainAvailable(): boolean {
  return fs.existsSync(path.join(BRAIN_PATH, "CONVENTIONS.md"));
}

export function readEntry<T = Record<string, unknown>>(folder: string, slug: string): Entry<T> | null {
  if (!SLUG.test(folder) || !SLUG.test(slug)) return null;
  return load<T>(folder, slug, DIR_LAYOUT.has(folder) ? `${folder}/${slug}/index.md` : `${folder}/${slug}.md`);
}

function markdownSlugs(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "README.md" && f !== "index.md")
    .sort()
    .map((f) => f.slice(0, -3));
}

export function readFolder<T = Record<string, unknown>>(folder: string): Entry<T>[] {
  if (!SLUG.test(folder)) return [];
  const dir = path.join(BRAIN_PATH, folder);
  if (!fs.existsSync(dir)) return [];
  const slugs = DIR_LAYOUT.has(folder)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !d.name.startsWith(".") && !d.name.startsWith("_"))
        .map((d) => d.name)
        .sort()
    : markdownSlugs(dir);
  return slugs.map((slug) => readEntry<T>(folder, slug)).filter((e): e is Entry<T> => e !== null);
}

/** Entries nested inside a journey or package: `journeys/<slug>/job-records/`, `packages/<slug>/package-jobs/`. */
export function readNested<T = Record<string, unknown>>(
  parentFolder: "journeys" | "packages",
  parentSlug: string,
  sub: "job-records" | "package-jobs",
): Entry<T>[] {
  if (!SLUG.test(parentSlug)) return [];
  const rel = `${parentFolder}/${parentSlug}/${sub}`;
  return markdownSlugs(path.join(BRAIN_PATH, rel))
    .map((slug) => load<T>(sub, slug, `${rel}/${slug}.md`))
    .filter((e): e is Entry<T> => e !== null);
}

/** Unknowns are left blank in the brain; a blank value is not documented. */
export function documented(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.some(documented);
  return true;
}

// --- Typed views of the entities the UI shows -----------------------------------------

export type Persona = {
  name: string;
  summary?: string;
  confidence?: string;
  answer_register?: string;
  answer_shape?: string;
  avoid_terms?: string[];
  lead_with?: string[];
  wants_to_see?: { want: string; drawn_from: string }[];
  offer_next?: string[];
  onboarding_option?: string;
  likely_surface?: string;
  typical_roles?: string[];
};

export type Journey = {
  name: string;
  summary?: string;
  use_case?: string;
  follows_package?: string;
  stage?: string;
  status?: string;
  start_date?: string;
  documentation_maturity?: string;
  organizations?: { slug: string; roles?: string[]; note?: string }[];
  milestones?: { milestone: string; date?: string }[];
  insights?: string[];
  context?: { place?: { district?: string; state?: string; country?: string } };
};

export type UseCase = { name: string; purpose?: string; job_set?: string[]; state?: string };
export type Job = { name: string; work_area?: string; intended_result?: string; stages?: { stage: string }[] };
export type JobRecord = { name: string; job: string; journey: string; status?: string; result?: string };
export type Package = {
  name: string;
  version?: string;
  state?: string;
  owner?: string;
  use_case?: string;
  gates?: { id: string; name: string; criteria?: string }[];
};
export type Learning = { name: string; job?: string; strength?: string; statement?: string };
export type Organisation = { name: string };

export const PERSONA_SLUGS = ["pmu", "orchestrator", "adopter", "influencer"] as const;
export type PersonaSlug = (typeof PERSONA_SLUGS)[number];

export function isPersona(value: unknown): value is PersonaSlug {
  return typeof value === "string" && (PERSONA_SLUGS as readonly string[]).includes(value);
}

export function personas() {
  return PERSONA_SLUGS.map((slug) => readEntry<Persona>("personas", slug)).filter(
    (p): p is Entry<Persona> => p !== null,
  );
}

export function orgName(slug: string): string {
  return readEntry<Organisation>("organizations", slug)?.data.name ?? slug;
}

/** A journey with what the brain says about its jobs: records lived, and the use case's jobs with none yet. */
export function journeyView(slug: string) {
  const journey = readEntry<Journey>("journeys", slug);
  if (!journey) return null;
  const useCase = journey.data.use_case ? readEntry<UseCase>("use-cases", journey.data.use_case) : null;
  const records = readNested<JobRecord>("journeys", slug, "job-records");
  const lived = new Set(records.map((r) => r.data.job));
  const jobs = new Map(readFolder<Job>("jobs").map((j) => [j.slug, j]));
  const notYetRecorded = (useCase?.data.job_set ?? [])
    .filter((j) => !lived.has(j))
    .map((j) => ({ slug: j, name: jobs.get(j)?.data.name ?? j }));
  return {
    journey,
    useCase,
    records: records.map((r) => ({ ...r, jobName: jobs.get(r.data.job)?.data.name ?? r.data.job })),
    notYetRecorded,
    organizations: (journey.data.organizations ?? []).map((o) => ({ ...o, name: orgName(o.slug) })),
  };
}

export function journeysFor(useCase: string) {
  return readFolder<Journey>("journeys").filter((j) => j.data.use_case === useCase);
}

export function packagesFor(useCase: string) {
  return readFolder<Package>("packages").filter((p) => p.data.use_case === useCase);
}
