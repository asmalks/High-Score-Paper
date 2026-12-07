import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

function formatSlug(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: { params: Promise<{ "category-slug": string }> }) {
  const { "category-slug": slug } = await params;
  const name = formatSlug(slug);
  return buildPageMetadata({
    title: `${name} Government Jobs & Notifications`,
    description: `Browse verified ${name} government recruitment notifications, eligibility criteria, and official application links.`,
    path: `/government-jobs/category/${slug}`,
  });
}

export default async function CategoryJobsPage({ params }: { params: Promise<{ "category-slug": string }> }) {
  const { "category-slug": slug } = await params;
  const name = formatSlug(slug);
  return (
    <JobsListingTemplate
      title={`${name} Government Jobs`}
      description={`Latest verified recruitment notifications under the ${name} category.`}
      basePath={`/government-jobs/category/${slug}`}
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
        { name, path: `/government-jobs/category/${slug}` },
      ]}
      filters={{ categorySlug: slug }}
    />
  );
}
