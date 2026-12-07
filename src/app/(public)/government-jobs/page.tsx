import { JobsListingTemplate } from "@/components/public/JobsListingTemplate";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" && val.trim() ? val.trim() : undefined;
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const hasFilters = Boolean(sp.jurisdiction || sp.state || sp.category || sp.qualification || sp.status || sp.q || sp.page);
  return buildPageMetadata({
    title: "Latest Government Jobs Across India",
    description: "Explore verified Central Government, State PSC, Railway, Banking, Defence, and Union Territory recruitment notifications.",
    path: "/government-jobs",
    noIndex: hasFilters,
  });
}

export default async function GovernmentJobsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  return (
    <JobsListingTemplate
      title="Government Jobs Directory"
      description="Discover verified Central, State, and Union Territory government recruitment notifications with official sources and closing dates."
      basePath="/government-jobs"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Government Jobs", path: "/government-jobs" },
      ]}
      filters={{
        jurisdiction: pick(sp.jurisdiction) as "central" | "state" | "ut" | undefined,
        stateSlug: pick(sp.state),
        categorySlug: pick(sp.category),
        qualificationSlug: pick(sp.qualification),
        lifecycleStatus: pick(sp.status),
        q: pick(sp.q),
        page: Number(pick(sp.page) ?? 1),
      }}
    />
  );
}
