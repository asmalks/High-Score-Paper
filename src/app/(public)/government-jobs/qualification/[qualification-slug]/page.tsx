import { notFound } from "next/navigation";
import { DEFAULT_QUALIFICATIONS } from "@/lib/constants/india-geography";
import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { hasActiveListingQuery, type RawSearchParams } from "@/lib/notifications/listing-params";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ "qualification-slug": string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { "qualification-slug": slug } = await params;
  const q = DEFAULT_QUALIFICATIONS.find((item) => item.slug === slug);
  const label = q?.name ?? slug;
  return buildPageMetadata({
    title: `${label} Government Jobs`,
    description: `Central and state government job notifications open to ${label} candidates.`,
    path: `/government-jobs/qualification/${slug}`,
    noIndex: hasActiveListingQuery(await searchParams),
  });
}

export default async function QualificationJobsPage({
  params,
  searchParams,
}: {
  params: Promise<{ "qualification-slug": string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { "qualification-slug": slug } = await params;
  const q = DEFAULT_QUALIFICATIONS.find((item) => item.slug === slug);
  if (!q) notFound();
  const label = q.name;

  return (
    <JobsListingTemplate
      title={`Government Jobs for ${label}`}
      description={`Explore Central and State government recruitment notifications open to ${label} qualified candidates.`}
      basePath={`/government-jobs/qualification/${slug}`}
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
        { name: label, path: `/government-jobs/qualification/${slug}` },
      ]}
      searchParams={await searchParams}
      fixedFilters={{ qualificationSlug: slug }}
      locked={["qualification"]}
    />
  );
}
