import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "All Government Job Notifications",
  description: "Browse active, upcoming, exam-scheduled, and archived Central and State government recruitment notifications.",
  path: "/notifications",
});

export default async function NotificationsIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  return (
    <JobsListingTemplate
      title="Latest Government Recruitment Notifications"
      description="Comprehensive directory of verified Central Government, State PSC, Railway, Banking, and Defence notifications."
      basePath="/notifications"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Notifications", path: "/notifications" },
      ]}
      filters={{
        jurisdiction: typeof sp.jurisdiction === "string" ? (sp.jurisdiction as "central" | "state" | "ut") : undefined,
        stateSlug: typeof sp.state === "string" ? sp.state : undefined,
        categorySlug: typeof sp.category === "string" ? sp.category : undefined,
        qualificationSlug: typeof sp.qualification === "string" ? sp.qualification : undefined,
        lifecycleStatus: typeof sp.status === "string" ? sp.status : undefined,
        q: typeof sp.q === "string" ? sp.q : undefined,
        page: typeof sp.page === "string" ? Number(sp.page) : 1,
      }}
    />
  );
}
