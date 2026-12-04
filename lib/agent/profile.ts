import "server-only";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

/**
 * How the tools read a brain: which files explain it, where its own skill lives, which folders
 * hold no entries. Defaults below; a brain may override any key with a `brainsmriti.yml` at its
 * root (each key it sets replaces the default). Same format as Brain-Agnost's brain_profile.yml.
 */

export type KeyFile = { names: string[]; about: string; show: "sections" | "head" | "outline" | "list" };
export type BrainProfile = {
  skills: string[];
  keyFiles: KeyFile[];
  skipDirs: Set<string>;
  notes: string;
  origin: string;
  problem: string;
  overridden: string[];
};

export const DEFAULT_PROFILE: BrainProfile = {
  skills: ["skills/*/SKILL.md", ".claude/skills/*/SKILL.md"],
  keyFiles: [
    { names: ["INDEX.md"], about: "every entry's slug, name and aliases, grouped by type; search it first", show: "sections" },
    { names: ["README.md"], about: "what the brain is", show: "head" },
    { names: ["CONVENTIONS.md"], about: "the rules - entry types, slugs, how entries link, body layout", show: "head" },
    { names: ["SCHEMA.yml", "SCHEMA.yaml"], about: "the entry model - each type, its fields, and what they mean", show: "outline" },
    { names: ["MASTERS.md"], about: "controlled vocabularies - the allowed values of fields, and what each means", show: "outline" },
    { names: ["SOURCES.md"], about: "which systems and documents may corroborate an entry", show: "list" },
    { names: ["SOURCE-SEMANTICS.md"], about: "how to read each source's fields", show: "list" },
  ],
  skipDirs: new Set(["templates", "skills", "scripts", "site", "dist", "node_modules"]),
  notes: "",
  origin: "defaults",
  problem: "",
  overridden: [],
};

const BRAIN_FILES = ["brainsmriti.yml", "brainsmriti.yaml", ".brainsmriti.yml"];
const SHOW = new Set(["sections", "head", "outline", "list"]);

class ProfileError extends Error {}

function cleanRel(value: unknown, what: string): string {
  const text = String(value ?? "").trim().replace(/\\/g, "/");
  const parts = text.split("/").filter((p) => p !== "" && p !== ".");
  if (!parts.length || text.startsWith("/") || parts.some((p) => p === ".." || p === ".git")) {
    throw new ProfileError(`${what} ${JSON.stringify(value)} must be a path inside the brain.`);
  }
  return parts.join("/");
}

function strList(raw: unknown, what: string, limit: number): string[] {
  if (raw === null || raw === undefined) return [];
  const list = typeof raw === "string" ? [raw] : raw;
  if (!Array.isArray(list)) throw new ProfileError(`\`${what}\` must be a list.`);
  if (list.length > limit) throw new ProfileError(`\`${what}\` has more than ${limit} items.`);
  return list.map((v) => String(v).trim()).filter(Boolean);
}

function parse(data: unknown, base: BrainProfile, origin: string): BrainProfile {
  if (data === null || data === undefined) data = {};
  if (typeof data !== "object" || Array.isArray(data)) throw new ProfileError("The profile must be a YAML mapping.");
  const d = data as Record<string, unknown>;
  const unknown = Object.keys(d).filter((k) => !["skills", "key_files", "skip_dirs", "notes"].includes(k));
  if (unknown.length) throw new ProfileError(`Unknown key(s): ${unknown.sort().join(", ")}.`);
  const out: BrainProfile = { ...base, origin, problem: "", overridden: Object.keys(d).sort() };
  if ("skills" in d) out.skills = strList(d.skills, "skills", 10).map((p) => cleanRel(p, "skill pattern"));
  if ("key_files" in d) {
    const raw = d.key_files ?? [];
    if (!Array.isArray(raw)) throw new ProfileError("`key_files` must be a list.");
    out.keyFiles = raw.slice(0, 30).map((item) => {
      const it = typeof item === "string" ? { names: [item] } : (item as Record<string, unknown>);
      const names = strList(it.names ?? it.name, "names", 10).map((n) => cleanRel(n, "key file"));
      if (!names.length) throw new ProfileError("A `key_files` item has no `names`.");
      const show = String(it.show ?? "list").trim().toLowerCase();
      if (!SHOW.has(show)) throw new ProfileError(`\`show: ${show}\` is not one of sections, head, outline, list.`);
      return { names, about: String(it.about ?? "").split(/\s+/).join(" ").slice(0, 300).trim(), show: show as KeyFile["show"] };
    });
  }
  if ("skip_dirs" in d) out.skipDirs = new Set(strList(d.skip_dirs, "skip_dirs", 50).map((x) => x.replace(/^\/+|\/+$/g, "").toLowerCase()));
  if ("notes" in d) {
    out.notes = String(d.notes ?? "").trim();
    if (out.notes.length > 6000) throw new ProfileError("`notes` is longer than 6000 characters.");
  }
  return out;
}

/** The brain's profile: its own brainsmriti.yml over the defaults. A broken file never breaks a chat. */
export function profileFor(root: string): BrainProfile {
  const base = fs.realpathSync(root);
  for (const name of BRAIN_FILES) {
    const file = path.join(root, name);
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) continue;
    const real = fs.realpathSync(file);
    if (!real.startsWith(base + path.sep)) {
      return { ...DEFAULT_PROFILE, problem: `${name} points outside the brain; ignored.` };
    }
    try {
      if (fs.statSync(real).size > 64_000) throw new ProfileError(`${name} is larger than 64 KB.`);
      return parse(YAML.parse(fs.readFileSync(real, "utf8")), DEFAULT_PROFILE, name);
    } catch (e) {
      const why = e instanceof ProfileError ? e.message : `${name} is not valid YAML.`;
      return { ...DEFAULT_PROFILE, problem: `${why} The defaults were used.` };
    }
  }
  return DEFAULT_PROFILE;
}
