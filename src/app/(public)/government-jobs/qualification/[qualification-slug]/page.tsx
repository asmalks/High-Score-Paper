import { DEFAULT_QUALIFICATIONS } from "@/lib/constants/india-geography";
import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ "qualification-slug": string }> }) {
  const { "qualification-slug": slug } = await params;
  const q = DEFAULT_QUALIFICATIONS.find((item) => item.slug === slug);
  const label = q?.name ?? slug;
  return buildPageMetadata({
    title: `${label} Government Jobs`,
    description: `Verified Central and State government job notifications for ${label} candidates.`,
    path: `/government-jobs/qualification/${slug}`,
  });
}

export default async function QualificationJobsPage({ params }: { params: Promise<{ "qualification-slug": string }> }) {
  const { "qualification-slug": slug } = await params;
  const q = DEFAULT_QUALIFICATIONS.find((item) => item.slug === slug);
  const label = q?.name ?? slug;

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
      filters={{ qualificationSlug: slug }}
    />
  );
}
