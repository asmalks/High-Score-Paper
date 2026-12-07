import {
  getPublishedNotifications,
  getAllStatesAndUts,
  getJobTaxonomies,
  getActiveAdvertisement,
  type NotificationFilterParams,
} from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { type BreadcrumbItem } from "@/components/public/Breadcrumb";
import { FilterSidebar } from "@/components/public/FilterSidebar";
import { NotificationCard, type NotificationCardData } from "@/components/public/NotificationCard";
import { Pagination } from "@/components/public/Pagination";
import { AdSlot } from "@/components/public/AdSlot";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";

export async function JobsListingTemplate({
  title,
  description,
  basePath,
  breadcrumbs,
  filters,
}: {
  title: string;
  description: string;
  basePath: string;
  breadcrumbs: BreadcrumbItem[];
  filters: NotificationFilterParams;
}) {
  const [{ items, total, page, pageSize }, { states }, { categories, qualifications }, listingAd] =
    await Promise.all([
      getPublishedNotifications(filters),
      getAllStatesAndUts(),
      getJobTaxonomies(),
      getActiveAdvertisement("listing_page_ad"),
    ]);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Recruitment Directory"
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-slate-600 tabular-nums">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
          {total} verified notification(s) found
        </div>
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <FilterSidebar
              basePath={basePath}
              currentFilters={{
                jurisdiction: filters.jurisdiction,
                state: filters.stateSlug,
                category: filters.categorySlug,
                qualification: filters.qualificationSlug,
                status: filters.lifecycleStatus,
                q: filters.q,
              }}
              states={states}
              categories={categories}
              qualifications={qualifications}
            />
            <AdSlot ad={listingAd} />
          </div>

          <div className="lg:col-span-3 space-y-8">
            {items.length === 0 ? (
              <div className="bento-card p-10 text-center space-y-2">
                <p className="text-base font-bold text-slate-800">No matching notifications available right now.</p>
                <p className="text-sm text-slate-500">
                  Try clearing filters or browse our permanent exam directory and study resources.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {items.map((item) => (
                  <NotificationCard key={item.id} item={item as unknown as NotificationCardData} />
                ))}
              </div>
            )}

            <Pagination currentPage={page} totalItems={total} pageSize={pageSize} basePath={basePath} />

            <div className="pt-2">
              <LeadCaptureForm compact heading="Need help choosing the right government exam?" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
