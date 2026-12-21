import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { hasActiveListingQuery, type RawSearchParams } from "@/lib/notifications/listing-params";

export const dynamic = "force-dynamic";

type SearchParams = Promise<RawSearchParams>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  return buildPageMetadata({
    title: "All Government Job Notifications",
    description: "Browse active, upcoming, exam-scheduled, and archived Central and State government recruitment notifications.",
    path: "/notifications",
    noIndex: hasActiveListingQuery(await searchParams),
  });
}

export default async function NotificationsIndexPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <JobsListingTemplate
      title="Latest Government Recruitment Notifications"
      description="Central government, State PSC, railway, banking and defence notifications, each linked to its official PDF."
      basePath="/notifications"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Notifications", path: "/notifications" },
      ]}
      searchParams={await searchParams}
    />
  );
}
