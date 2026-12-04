/** Shared by the server (what is saved) and the browser (what is shown while streaming). */

const NEXT_RE = /```next[^\n]*\n([\s\S]*?)(```|$)/;

/** Splits the trailing ```next block (follow-up buttons) off an answer. */
export function splitNext(text: string): { body: string; next: string[] } {
  const m = text.match(NEXT_RE);
  if (!m) return { body: text.trim(), next: [] };
  const next = m[1]
    .split("\n")
    .map((l) => l.replace(/^[-*\d.)\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 3);
  return { body: text.replace(NEXT_RE, "").trim(), next };
}

/** While streaming, hide a ```next block that has started but not finished. */
export function visibleWhileStreaming(text: string): string {
  return text.split("```next")[0];
}

// Files that tell the companion how to read and answer, not facts it answered from.
const META = /^(CONVENTIONS|INDEX|README|SCHEMA|MASTERS|SOURCES|SOURCE-SEMANTICS)\.(md|yml)$|^personas\/|^[a-z-]+\.md$/;

export function answerSources(filesRead: string[]): string[] {
  return filesRead.filter((p) => !META.test(p)).slice(0, 40);
}

/** `jobs/x.md`, `journeys/x/index.md`, `journeys/x/job-records/x--job.md` → "<type> · <name>". */
export function sourceLabel(path: string) {
  const parts = path.replace(/\.md$/, "").split("/");
  if (parts.length > 2 && parts[parts.length - 1] === "index") parts.pop();
  if (parts.length < 2) return path;
  const [folder, file] = parts.slice(-2);
  return `${folder.replace(/-/g, " ")} · ${file.replace(/--/g, " · ").replace(/-/g, " ")}`;
}
