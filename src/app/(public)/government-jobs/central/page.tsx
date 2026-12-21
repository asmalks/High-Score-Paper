import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { hasActiveListingQuery, type RawSearchParams } from "@/lib/notifications/listing-params";

export const dynamic = "force-dynamic";

type SearchParams = Promise<RawSearchParams>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  return buildPageMetadata({
    title: "Central Government Jobs",
    description: "Latest Central Government recruitment notifications from UPSC, SSC, Railways, Banking, Defence, and PSUs.",
    path: "/government-jobs/central",
    noIndex: hasActiveListingQuery(await searchParams),
  });
}

export default async function CentralJobsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <JobsListingTemplate
      title="Central Government Jobs"
      description="Central government recruitments from UPSC, SSC, RRB, banking, defence and central ministries."
      basePath="/government-jobs/central"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
        { name: "Central Government", path: "/government-jobs/central" },
      ]}
      searchParams={await searchParams}
      fixedFilters={{ jurisdiction: "central" }}
      locked={["jurisdiction", "state"]}
    />
  );
}
