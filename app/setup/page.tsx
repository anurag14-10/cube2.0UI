import { connection } from "next/server";
import { Suspense } from "react";
import SetupWizard from "@/components/SetupWizard";
import { orgName, readEntry, readFolder, type Journey, type Organisation, type Package, type UseCase } from "@/lib/brain";
import { companion } from "@/lib/companions";
import { getTeam } from "@/lib/db";
import { PageSkeleton } from "@/components/ui";

/** 2 · Team onboarding: add an AI member (canvas board "Team onboarding"). Saved to the database; ?team=<id> edits a saved team. */
export default function Page(props: PageProps<"/setup">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Setup {...props} />
    </Suspense>
  );
}

async function Setup(props: PageProps<"/setup">) {
  await connection();
  const { team: teamId } = await props.searchParams;
  const saved = typeof teamId === "string" ? getTeam(teamId) : null;
  const vaani = companion("vaani");
  const useCases = readFolder<UseCase>("use-cases").map((u) => ({ slug: u.slug, name: u.data.name }));
  const packages = readFolder<Package>("packages").map((p) => ({
    slug: p.slug,
    name: p.data.name,
    detail: [p.data.version, p.data.owner ? orgName(p.data.owner) : ""].filter(Boolean).join(" · "),
    useCase: p.data.use_case ?? "",
  }));
  const journeys = readFolder<Journey>("journeys").map((j) => ({
    slug: j.slug,
    name: j.data.name,
    detail: [j.data.stage, j.data.status].filter(Boolean).join(" · "),
    useCase: j.data.use_case ?? "",
  }));
  const organisations = readFolder<Organisation>("organizations").map((o) => ({ slug: o.slug, name: o.data.name }));
  const ownerUseCase = vaani ? readEntry<UseCase>("use-cases", vaani.knowledge.use_case)?.slug : undefined;
  return (
    <SetupWizard
      brain={{ useCases, packages, journeys, organisations }}
      preset={vaani ?? undefined}
      presetUseCase={ownerUseCase}
      saved={saved ?? undefined}
    />
  );
}
