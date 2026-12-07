import { notFound } from "next/navigation";
import { INDIA_UNION_TERRITORIES } from "@/lib/constants/india-geography";
import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ "ut-slug": string }> }) {
  const { "ut-slug": slug } = await params;
  const ut = INDIA_UNION_TERRITORIES.find((u) => u.slug === slug);
  if (!ut) return {};

  return buildPageMetadata({
    title: `${ut.name} Government Jobs & ${ut.authority} Notifications`,
    description: `Latest ${ut.name} government recruitment notifications, ${ut.authority} vacancies, and official exam notices.`,
    path: `/government-jobs/union-territories/${ut.slug}`,
  });
}

export default async function UtJobsPage({ params }: { params: Promise<{ "ut-slug": string }> }) {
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
      filters={{ utSlug: ut.slug }}
    />
  );
}
