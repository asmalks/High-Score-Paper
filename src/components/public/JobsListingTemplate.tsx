import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import {
  getPublishedNotifications,
  getAllStatesAndUts,
  getJobTaxonomies,
  getActiveAdvertisement,
  getNotificationStatusCounts,
  type NotificationFilterParams,
} from "@/lib/data/public-queries";
import { StatusTabs } from "@/components/public/StatusTabs";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { type BreadcrumbItem } from "@/components/public/Breadcrumb";
import { ListingFilters } from "@/components/public/ListingFilters";
import { ListingToolbar, type ActiveFilterChip } from "@/components/public/ListingToolbar";
import { NotificationListItem, type NotificationListItemData } from "@/components/public/NotificationListItem";
import { Pagination } from "@/components/public/Pagination";
import { AdSlot } from "@/components/public/AdSlot";
import {
  readListingQuery,
  readPage,
  toFilterParams,
  toQueryString,
  type ListingKey,
  type ListingQuery,
  type RawSearchParams,
} from "@/lib/notifications/listing-params";
import { todayInIndia } from "@/lib/notifications/status";

const JURISDICTION_LABEL: Record<string, string> = { central: "Central", state: "State", ut: "Union Territory" };
export async function JobsListingTemplate({
  title,
  description,
  basePath,
  breadcrumbs,
  searchParams = {},
  fixedFilters = {},
  locked = [],
}: {
  title: string;
  description: string;
  basePath: string;
  breadcrumbs: BreadcrumbItem[];
  /** The page's URL query; filters, sort and page are read from it. */
  searchParams?: RawSearchParams;
  /** Filters implied by the route itself (e.g. the state on a state page). They always win. */
  fixedFilters?: Partial<NotificationFilterParams>;
  /** Query keys the route already fixes, hidden from the filter panel. */
  locked?: ListingKey[];
}) {
  const query: ListingQuery = readListingQuery(searchParams);
  for (const key of locked) delete query[key];
  const page = readPage(searchParams);

  const filters: NotificationFilterParams = { ...toFilterParams(query, page), ...fixedFilters };

  const [{ items, total, pageSize }, statusCounts, { states }, { categories, qualifications }, listingAd] = await Promise.all([
    getPublishedNotifications(filters),
    getNotificationStatusCounts(filters),
    getAllStatesAndUts(),
    getJobTaxonomies(),
    getActiveAdvertisement("listing_page_ad"),
  ]);

  const today = todayInIndia();
  const nameOf = (list: { slug: string; name: string }[], slug?: string) =>
    list.find((x) => x.slug === slug)?.name ?? slug ?? "";

  const chipDefs: Array<[ListingKey, string | undefined]> = [
    ["q", query.q ? `“${query.q}”` : undefined],
    ["jurisdiction", query.jurisdiction ? JURISDICTION_LABEL[query.jurisdiction] : undefined],
    ["state", query.state ? nameOf(states, query.state) : undefined],
    ["qualification", query.qualification ? nameOf(qualifications, query.qualification) : undefined],
    ["category", query.category ? nameOf(categories, query.category) : undefined],
    ["closing", query.closing ? `Closing within ${query.closing} days` : undefined],
  ];
  const chips: ActiveFilterChip[] = chipDefs
    .filter((entry): entry is [ListingKey, string] => Boolean(entry[1]))
    .map(([key, label]) => ({ label, href: `${basePath}${toQueryString({ ...query, [key]: undefined })}` }));

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader title={title} description={description} breadcrumbs={breadcrumbs} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="lg:col-span-1 space-y-6">
            <ListingFilters
              basePath={basePath}
              query={query}
              locked={locked}
              total={total}
              states={states}
              categories={categories}
              qualifications={qualifications}
            />

            <div className="hidden lg:block rounded-[1.25rem] border border-emerald-200/70 bg-[#ecfdf5] p-5 space-y-3">
              <p className="text-sm font-bold text-slate-900 leading-snug">Not sure which of these you qualify for?</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Share your qualification and state. A mentor will suggest exams that fit.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2 text-xs font-semibold transition"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Get free guidance
              </Link>
            </div>

            <div className="hidden lg:block">
              <AdSlot ad={listingAd} />
            </div>
          </div>

          <section aria-label="Results" className="lg:col-span-3 space-y-5">
            <StatusTabs basePath={basePath} query={query} counts={statusCounts} />
            <ListingToolbar basePath={basePath} query={query} total={total} chips={chips} />

            {items.length === 0 ? (
              <div className="bento-card p-10 text-center space-y-3">
                {chips.length > 0 || query.status ? (
                  <>
                    <p className="text-base font-bold text-slate-800">
                      {chips.length > 0 ? "No notifications match these filters." : "Nothing in this section right now."}
                    </p>
                    <p className="text-sm text-slate-500">Try removing a filter or widening the closing date.</p>
                    <Link
                      href={basePath}
                      className="inline-flex rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
                    >
                      Clear all filters
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="text-base font-bold text-slate-800">No notifications published here yet.</p>
                    <p className="text-sm text-slate-500">
                      New recruitment notices appear here once we have checked them against the official notification. Meanwhile, explore exam profiles and
                      preparation resources.
                    </p>
                    <Link
                      href="/exams"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline"
                    >
                      Browse exams <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <NotificationListItem
                    key={item.id}
                    item={item as unknown as NotificationListItemData}
                    today={today}
                  />
                ))}
              </div>
            )}

            <Pagination currentPage={page} totalItems={total} pageSize={pageSize} basePath={basePath} query={query} />

            <div className="lg:hidden rounded-[1.25rem] border border-emerald-200/70 bg-[#ecfdf5] p-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-slate-900">Not sure which exam fits you?</p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2 text-xs font-semibold transition"
              >
                Get free guidance
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
