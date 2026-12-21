import { notFound } from "next/navigation";
import { getJobTaxonomies } from "@/lib/data/public-queries";
import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { hasActiveListingQuery, type RawSearchParams } from "@/lib/notifications/listing-params";

export const dynamic = "force-dynamic";

function formatSlug(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ "category-slug": string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { "category-slug": slug } = await params;
  const name = formatSlug(slug);
  return buildPageMetadata({
    title: `${name} Government Jobs & Notifications`,
    description: `${name} government recruitment notifications with eligibility, last dates and official application links.`,
    path: `/government-jobs/category/${slug}`,
    noIndex: hasActiveListingQuery(await searchParams),
  });
}

export default async function CategoryJobsPage({
  params,
  searchParams,
}: {
  params: Promise<{ "category-slug": string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { "category-slug": slug } = await params;
  const { categories } = await getJobTaxonomies();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const name = category.name || formatSlug(slug);
  return (
    <JobsListingTemplate
      title={`${name} Government Jobs`}
      description={`Latest ${name} recruitment notifications.`}
      basePath={`/government-jobs/category/${slug}`}
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
        { name, path: `/government-jobs/category/${slug}` },
      ]}
      searchParams={await searchParams}
      fixedFilters={{ categorySlug: slug }}
      locked={["category"]}
    />
  );
}
