import { notFound } from "next/navigation";
import { INDIA_STATES } from "@/lib/constants/india-geography";
import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { hasActiveListingQuery, type RawSearchParams } from "@/lib/notifications/listing-params";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ "state-slug": string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { "state-slug": slug } = await params;
  const state = INDIA_STATES.find((s) => s.slug === slug);
  if (!state) return {};

  return buildPageMetadata({
    title: `${state.name} Government Jobs & ${state.authority} Notifications`,
    description: `Latest ${state.name} government job notifications, ${state.authority} vacancies, department recruitment, and exam updates.`,
    path: `/government-jobs/states/${state.slug}`,
    noIndex: hasActiveListingQuery(await searchParams),
  });
}

export default async function StateJobsPage({
  params,
  searchParams,
}: {
  params: Promise<{ "state-slug": string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { "state-slug": slug } = await params;
  const state = INDIA_STATES.find((s) => s.slug === slug);
  if (!state) notFound();

  return (
    <JobsListingTemplate
      title={`${state.name} Government Jobs`}
      description={`Recruitment notifications for ${state.name}, including ${state.authority}, state departments, police, teaching, and local bodies.`}
      basePath={`/government-jobs/states/${state.slug}`}
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
        { name: "States", path: "/government-jobs/states" },
        { name: state.name, path: `/government-jobs/states/${state.slug}` },
      ]}
      searchParams={await searchParams}
      fixedFilters={{ stateSlug: state.slug }}
      locked={["state", "jurisdiction"]}
    />
  );
}
