"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Plus, Trash2 } from "lucide-react";
import type { Companion } from "@/lib/companions";
import type { Team } from "@/lib/db";
import { AiTag, Card, CompanionAvatar, cx, Eyebrow, TopBar } from "./ui";

type Item = { slug: string; name: string; detail?: string; useCase?: string };
type Brain = { useCases: Item[]; packages: Item[]; journeys: Item[]; organisations: Item[] };
type Person = { name: string; role: string };

const STEPS = ["Team", "People", "AI member", "Review"] as const;
const COLORS = [
  { id: "sage", label: "Sage", cls: "bg-sage" },
  { id: "clay", label: "Clay", cls: "bg-clay" },
  { id: "ink", label: "Ink", cls: "bg-ink" },
] as const;
const TRAITS = ["Warm", "Plain-spoken", "Formal", "Honest about gaps"];

const input = "min-h-11 w-full min-w-0 rounded-[10px] border border-line-2 bg-card px-3 text-[15px] font-normal text-ink";
const btn = "min-h-11 rounded-[10px] px-[18px] text-sm";

export default function SetupWizard({
  brain,
  preset,
  presetUseCase,
  saved,
}: {
  brain: Brain;
  preset?: Companion;
  presetUseCase?: string;
  /** A team saved earlier, to edit. */
  saved?: Team;
}) {
  const ai = saved?.ai_member;
  const [step, setStep] = useState(0);
  const [teamId, setTeamId] = useState<string | null>(saved?.id ?? null);
  const [teamName, setTeamName] = useState(saved?.name ?? preset?.team ?? "");
  const [org, setOrg] = useState(saved ? (saved.organisation ?? "") : (preset?.organisation ?? ""));
  const [people, setPeople] = useState<Person[]>(saved?.people ?? []);
  const [name, setName] = useState(ai?.name ?? preset?.name ?? "");
  const [color, setColor] = useState<(typeof COLORS)[number]["id"]>(ai?.color ?? preset?.avatar.color ?? "sage");
  const [intro, setIntro] = useState(ai?.introduction ?? preset?.introduction.en ?? "");
  const [useCase, setUseCase] = useState(ai?.use_case || presetUseCase || brain.useCases[0]?.slug || "");
  const [knows, setKnows] = useState<Set<string>>(
    () =>
      ai ? new Set(ai.knows) : new Set([
        ...brain.packages.filter((p) => p.useCase === presetUseCase).map((p) => `package:${p.slug}`),
        ...brain.journeys.filter((j) => j.useCase === presetUseCase).map((j) => `journey:${j.slug}`),
        "organisations",
      ]),
  );
  const [jobs, setJobs] = useState<Set<string>>(() => new Set(ai?.jobs ?? preset?.jobs.map((j) => j.id) ?? []));
  const [traits, setTraits] = useState<Set<string>>(() => new Set(ai?.character ?? preset?.character ?? []));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedPayload, setSavedPayload] = useState<string | null>(null);
  const focusNewPerson = useRef(false);
  useEffect(() => {
    if (!focusNewPerson.current) return;
    focusNewPerson.current = false;
    const all = document.querySelectorAll<HTMLInputElement>("[data-person-name]");
    all[all.length - 1]?.focus();
  }, [people.length]);

  const toggle = (set: Set<string>, value: string, update: (s: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    update(next);
  };
  const letter = (name.trim()[0] ?? "?").toUpperCase();
  const pkgs = brain.packages.filter((p) => p.useCase === useCase);
  const jrns = brain.journeys.filter((j) => j.useCase === useCase);

  // A step can be left only when what it needs is filled in.
  const missing = [teamName.trim() ? null : "Give the team a name.", null, name.trim() ? null : "Give the AI member a name.", null];
  const reachable = (i: number) => missing.slice(0, i).every((m) => m === null);
  const goTo = (i: number) => {
    if (!reachable(i)) return;
    setStep(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const payload = useMemo(
    () =>
      JSON.stringify({
        name: teamName,
        organisation: org,
        people: people.filter((p) => p.name.trim()),
        ai_member: { name, color, introduction: intro, use_case: useCase, knows: [...knows], jobs: [...jobs], character: [...traits] },
        // Last, so the payload after the first save (with its id) compares equal to what was saved.
        id: teamId ?? undefined,
      }),
    [teamId, teamName, org, people, name, color, intro, useCase, knows, jobs, traits],
  );
  const savedNow = savedPayload !== null && savedPayload === payload;

  async function save() {
    setSaving(true);
    setSaveError(null);
    try {
      const r = await fetch("/api/teams", { method: "POST", headers: { "content-type": "application/json" }, body: payload });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "The team could not be saved.");
      setTeamId(d.team.id);
      setSavedPayload(JSON.stringify({ ...JSON.parse(payload), id: d.team.id }));
      const url = new URL(window.location.href);
      url.searchParams.set("team", d.team.id);
      window.history.replaceState(window.history.state, "", url);
    } catch (e) {
      setSaveError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen">
      <TopBar crumb={saved ? `Edit ${saved.name}` : "Set up your team"} />

      <div className="mx-auto grid max-w-[1440px] items-start gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <main className="flex min-w-0 flex-col gap-4">
          <nav aria-label="Setup steps" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <ol className="flex min-w-max gap-2 text-[13px]">
              {STEPS.map((label, i) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    disabled={!reachable(i)}
                    aria-current={i === step ? "step" : undefined}
                    className={cx(
                      "flex items-center gap-1.5 rounded-full px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-50",
                      i === step ? "bg-clay text-white" : i < step ? "bg-sage-soft text-sage-ink" : "border border-line-2 text-ink-2",
                    )}
                  >
                    {i < step ? <Check size={13} aria-hidden /> : <span>{i + 1}</span>} {label}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <p role="note" className="m-0 text-sm text-muted">
            The lists come from the Cube 2.0 brain. The team is saved when you press Save on the last step.
          </p>

          {step === 0 && (
            <>
              <h1 className="m-0 font-serif text-2xl font-semibold sm:text-3xl">Your team</h1>
              <Card className="grid gap-4 sm:grid-cols-2">
                <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold">
                  Team name <span className="sr-only">(required)</span>
                  <input className={input} required value={teamName} onChange={(e) => setTeamName(e.target.value)} />
                </label>
                <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold">
                  Organisation (from the brain)
                  <select className={input} value={org} onChange={(e) => setOrg(e.target.value)}>
                    <option value="">Choose…</option>
                    {brain.organisations.map((o) => (
                      <option key={o.slug} value={o.slug}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="m-0 text-xs font-normal text-muted sm:col-span-2">
                  For now an organisation equals a team; shared memory will live at the team level.
                </p>
              </Card>
            </>
          )}

          {step === 1 && (
            <>
              <h1 className="m-0 font-serif text-2xl font-semibold sm:text-3xl">People on the team</h1>
              <Card className="flex flex-col gap-3">
                {people.length === 0 && <p className="m-0 text-sm text-muted">No people added yet.</p>}
                {people.map((p, i) => (
                  <div key={i} className="flex flex-wrap items-end gap-2">
                    <label className="flex min-w-[10rem] flex-1 flex-col gap-1 text-sm font-semibold">
                      Name
                      <input
                        data-person-name
                        className={input}
                        value={p.name}
                        onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))}
                      />
                    </label>
                    <label className="flex min-w-[10rem] flex-1 flex-col gap-1 text-sm font-semibold">
                      Role in the team
                      <input
                        className={input}
                        value={p.role}
                        onChange={(e) => setPeople(people.map((x, k) => (k === i ? { ...x, role: e.target.value } : x)))}
                      />
                    </label>
                    <button
                      type="button"
                      aria-label={`Remove ${p.name || "person"}`}
                      onClick={() => setPeople(people.filter((_, k) => k !== i))}
                      className="flex h-11 w-11 flex-none items-center justify-center rounded-[10px] border border-line-2 hover:bg-clay-soft"
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    focusNewPerson.current = true;
                    setPeople([...people, { name: "", role: "" }]);
                  }}
                  className="flex items-center gap-1.5 self-start text-sm font-medium text-clay"
                >
                  <Plus size={16} aria-hidden /> Add a person
                </button>
                <p className="m-0 text-xs text-muted">
                  Adopters and influencers work with the companion without joining the team.
                </p>
              </Card>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h1 className="m-0 font-serif text-2xl font-semibold sm:text-3xl">Add an AI member to {teamName || "your team"}</h1>
                <p className="m-0 mt-1 text-ink-2">
                  Your AI member works alongside your people. Choose what it knows and which jobs it helps with; its
                  skills follow from the jobs.
                </p>
              </div>
              <Card className="grid gap-4 sm:grid-cols-2">
                <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold">
                  Name <span className="sr-only">(required)</span>
                  <input className={input} required value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <fieldset className="flex flex-col gap-1.5">
                  <legend className="text-sm font-semibold">Avatar</legend>
                  <div className="flex gap-2.5 pt-1.5">
                    {COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={`${c.label} avatar${color === c.id ? ", selected" : ""}`}
                        aria-pressed={color === c.id}
                        onClick={() => setColor(c.id)}
                        className={cx(
                          "h-11 w-11 rounded-xl font-serif text-lg font-semibold text-card",
                          c.cls,
                          color === c.id && "ring-[3px] ring-ink ring-offset-2",
                        )}
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold sm:col-span-2">
                  How {name || "it"} introduces itself
                  <textarea
                    rows={2}
                    className={cx(input, "py-2.5")}
                    value={intro}
                    onChange={(e) => setIntro(e.target.value)}
                  />
                </label>
              </Card>

              <Card className="flex flex-col gap-2.5">
                <h2 className="m-0 text-[17px] font-semibold">What {name || "it"} knows · from the Collective Brain</h2>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Use case
                  <select className={input} value={useCase} onChange={(e) => setUseCase(e.target.value)}>
                    {brain.useCases.map((u) => (
                      <option key={u.slug} value={u.slug}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </label>
                {[...pkgs.map((p) => ({ ...p, key: `package:${p.slug}`, kind: "Package" })),
                  ...jrns.map((j) => ({ ...j, key: `journey:${j.slug}`, kind: "Journey" }))].map((x) => (
                  <label key={x.key} className="flex items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      className="h-[18px] w-[18px] accent-clay"
                      checked={knows.has(x.key)}
                      onChange={() => toggle(knows, x.key, setKnows)}
                    />
                    <span>
                      {x.kind}: {x.name}
                      {x.detail && <span className="text-muted"> · {x.detail}</span>}
                    </span>
                  </label>
                ))}
                {pkgs.length + jrns.length === 0 && (
                  <p className="m-0 text-sm text-muted">The brain has no package or journey for this use case yet.</p>
                )}
                <label className="flex items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    className="h-[18px] w-[18px] accent-clay"
                    checked={knows.has("organisations")}
                    onChange={() => toggle(knows, "organisations", setKnows)}
                  />
                  Organisations on the package and its journeys
                </label>
                <label className="flex items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    className="h-[18px] w-[18px] accent-clay"
                    checked={knows.has("other")}
                    onChange={() => toggle(knows, "other", setKnows)}
                  />
                  Related know-how from other initiatives in the collective
                </label>
              </Card>

              {preset && (
                <Card className="flex flex-col gap-3">
                  <h2 className="m-0 text-[17px] font-semibold">Jobs {name || "it"} helps with</h2>
                  <p className="m-0 text-[13px] text-ink-2">
                    Who sees a job depends on their role. Skills come from the job; you approve what {name || "it"}{" "}
                    drafts until you choose otherwise.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-sm">
                      <thead>
                        <tr className="text-left text-xs uppercase tracking-[.05em] text-ink-2">
                          <th className="border-b border-line p-2">Job</th>
                          <th className="border-b border-line p-2">Actions</th>
                          <th className="border-b border-line p-2">Offered to</th>
                          <th className="border-b border-line p-2">Skills it brings</th>
                          <th className="border-b border-line p-2">May</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preset.jobs.map((j) => (
                          <tr key={j.id}>
                            <td className="border-b border-line-3 p-2 font-semibold">
                              <label className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  className="h-[18px] w-[18px] accent-clay"
                                  checked={jobs.has(j.id)}
                                  onChange={() => toggle(jobs, j.id, setJobs)}
                                />
                                {j.name.en}
                              </label>
                            </td>
                            <td className="border-b border-line-3 p-2">{j.actions.join(", ")}</td>
                            <td className="border-b border-line-3 p-2">{j.offered_to.join(", ")}</td>
                            <td className="border-b border-line-3 p-2">{j.skills.join("; ")}</td>
                            <td className="border-b border-line-3 p-2">{j.may}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="m-0 text-xs text-muted">
                    Skills are configured later; for now every job answers through the brain.
                  </p>
                </Card>
              )}

              <Card className="flex flex-col gap-2.5">
                <h2 className="m-0 text-[17px] font-semibold">Personality and style</h2>
                <div className="flex flex-wrap gap-2">
                  {TRAITS.map((x) => (
                    <button
                      key={x}
                      type="button"
                      aria-pressed={traits.has(x)}
                      onClick={() => toggle(traits, x, setTraits)}
                      className={cx(
                        "rounded-full px-3.5 py-2 text-sm",
                        traits.has(x) ? "bg-clay text-white" : "border border-line-2",
                      )}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <p className="m-0 text-[13px] text-ink-2">
                  {name || "Its"} character stays the same for everyone. How much it says, which words it uses and which
                  language it speaks adapt to each person.
                </p>
              </Card>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="m-0 font-serif text-2xl font-semibold sm:text-3xl">Review the team</h1>
              <Card className="flex flex-col gap-2 text-sm">
                <div>
                  <b>Team:</b> {teamName || "—"} · {brain.organisations.find((o) => o.slug === org)?.name ?? "no organisation"}
                </div>
                <div>
                  <b>People:</b> {people.filter((p) => p.name).map((p) => `${p.name} (${p.role || "role not set"})`).join(", ") || "none yet"}
                </div>
                <div>
                  <b>AI member:</b> {name || "—"} · {intro}
                </div>
                <div>
                  <b>Knows:</b> {brain.useCases.find((u) => u.slug === useCase)?.name}; {knows.size} sources selected
                </div>
                <div>
                  <b>Jobs:</b> {preset?.jobs.filter((j) => jobs.has(j.id)).map((j) => j.name.en).join(", ") || "none"}
                </div>
                <div>
                  <b>Character:</b> {[...traits].join(", ") || "—"}
                </div>
              </Card>
              {savedNow && (
                <p role="status" className="m-0 flex flex-wrap items-center gap-2 rounded-xl bg-sage-soft px-4 py-3 text-sm text-sage-ink">
                  <Check size={16} aria-hidden /> Saved. <Link href="/">See it with the companions</Link>
                </p>
              )}
              {saveError && (
                <p role="alert" className="m-0 rounded-xl bg-clay-soft px-4 py-3 text-sm text-clay-dark">
                  {saveError}
                </p>
              )}
              <p className="m-0 text-sm text-muted">Inviting people and switching the AI member on come later.</p>
            </>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2">
            {missing[step] && <span className="mr-auto text-sm text-clay-dark">{missing[step]}</span>}
            <button
              type="button"
              disabled={step === 0}
              onClick={() => goTo(step - 1)}
              className={cx(btn, "border border-line-2 bg-card font-medium disabled:opacity-40")}
            >
              Back
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                disabled={!!missing[step]}
                onClick={() => goTo(step + 1)}
                className={cx(btn, "bg-clay font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50")}
              >
                {step === 2 ? "Review the team" : "Next"}
              </button>
            ) : (
              <button
                type="button"
                disabled={saving || savedNow || missing.some(Boolean)}
                onClick={save}
                className={cx(btn, "flex items-center gap-2 bg-clay font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60")}
              >
                {saving && <Loader2 size={16} className="animate-spin" aria-hidden />}
                {savedNow ? "Saved" : teamId ? "Save changes" : "Save the team"}
              </button>
            )}
          </div>
        </main>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-[4.5rem]">
          <Card className="flex flex-col gap-2">
            <Eyebrow>{teamName || "Your"} team</Eyebrow>
            {people.filter((p) => p.name).map((p, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div
                  aria-hidden
                  className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-line text-xs font-semibold text-ink-2"
                >
                  {p.name
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-medium">{p.name}</div>
                  <div className="text-xs text-muted">{p.role}</div>
                </div>
              </div>
            ))}
            <div className="-mx-2 flex items-center gap-2.5 rounded-[10px] bg-sage-softer p-2">
              <CompanionAvatar letter={letter} color={color} size={36} />
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold">
                  {name || "AI member"} <AiTag />
                </div>
                <div className="text-xs text-sage-ink">AI member, being set up</div>
              </div>
            </div>
            <p className="m-0 mt-1 text-xs text-muted">
              Round avatars are people; a square with an AI tag is an AI member.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
