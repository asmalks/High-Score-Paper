import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { hasActiveListingQuery, type RawSearchParams } from "@/lib/notifications/listing-params";

export const dynamic = "force-dynamic";

type SearchParams = Promise<RawSearchParams>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  return buildPageMetadata({
    title: "Latest Government Jobs Across India",
    description: "Central government, State PSC, railway, banking, defence and union territory recruitment notifications, with last dates and official links.",
    path: "/government-jobs",
    noIndex: hasActiveListingQuery(await searchParams),
  });
}

export default async function GovernmentJobsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <JobsListingTemplate
      title="Government Jobs Directory"
      description="Central, state and union territory recruitments with last dates and the official notification for each."
      basePath="/government-jobs"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
      ]}
      searchParams={await searchParams}
    />
  );
}
