import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Central Government Jobs",
  description: "Latest Central Government recruitment notifications from UPSC, SSC, Railways, Banking, Defence, and PSUs.",
  path: "/government-jobs/central",
});

export default async function CentralJobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  return (
    <JobsListingTemplate
      title="Central Government Jobs"
      description="Verified Central Government recruitment opportunities across UPSC, SSC, RRB, Banking, Defence, and Central Ministries."
      basePath="/government-jobs/central"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
        { name: "Central Government", path: "/government-jobs/central" },
      ]}
      filters={{
        jurisdiction: "central",
        page: typeof sp.page === "string" ? Number(sp.page) : 1,
      }}
    />
  );
}
