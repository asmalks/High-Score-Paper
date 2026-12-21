import { notFound } from "next/navigation";
import { INDIA_UNION_TERRITORIES } from "@/lib/constants/india-geography";
import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { hasActiveListingQuery, type RawSearchParams } from "@/lib/notifications/listing-params";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ "ut-slug": string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { "ut-slug": slug } = await params;
  const ut = INDIA_UNION_TERRITORIES.find((u) => u.slug === slug);
  if (!ut) return {};

  return buildPageMetadata({
    title: `${ut.name} Government Jobs & ${ut.authority} Notifications`,
    description: `Latest ${ut.name} government recruitment notifications, ${ut.authority} vacancies, and official exam notices.`,
    path: `/government-jobs/union-territories/${ut.slug}`,
    noIndex: hasActiveListingQuery(await searchParams),
  });
}

export default async function UtJobsPage({
  params,
  searchParams,
}: {
  params: Promise<{ "ut-slug": string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { "ut-slug": slug } = await params;
  const ut = INDIA_UNION_TERRITORIES.find((u) => u.slug === slug);
  if (!ut) notFound();

  return (
    <JobsListingTemplate
      title={`${ut.name} Government Jobs`}
      description={`Official government recruitment notifications for the Union Territory of ${ut.name} (${ut.authority}).`}
      basePath={`/government-jobs/union-territories/${ut.slug}`}
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
        { name: "States & UTs", path: "/government-jobs/states" },
        { name: ut.name, path: `/government-jobs/union-territories/${ut.slug}` },
      ]}
      searchParams={await searchParams}
      fixedFilters={{ utSlug: ut.slug }}
      locked={["state", "jurisdiction"]}
    />
  );
}
