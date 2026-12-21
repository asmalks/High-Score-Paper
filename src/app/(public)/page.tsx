import Link from "next/link";
import {
  getSiteSettings,
  getHomepageSections,
  getPublishedNotifications,
  getJobTaxonomies,
  getPublishedCurrentAffairs,
  getPublishedArticles,
  getActivePromotionalBanner,
  getActiveAdvertisement,
  getHomepageFaqs,
} from "@/lib/data/public-queries";
import { buildPageMetadata, buildJsonLdOrganization, buildJsonLdWebSite } from "@/lib/seo/metadata";
import { SearchBar } from "@/components/public/SearchBar";
import { LatestNotificationsBoard } from "@/components/public/LatestNotificationsBoard";
import { HomeFaqAccordion } from "@/components/public/HomeFaqAccordion";
import { QuickAlertsCard } from "@/components/public/QuickAlertsCard";
import { type NotificationCardData } from "@/components/public/NotificationCard";
import { PromoBanner } from "@/components/public/PromoBanner";
import { AdSlot } from "@/components/public/AdSlot";
import { getLiveBoard, type BoardBucket } from "@/lib/data/live-board";
import { formatDisplayDate } from "@/lib/notifications/status";
import {
  ArrowRight,
  ArrowUpRight,
  Landmark,
  MapPin,
  Sparkles,
} from "lucide-react";

export const revalidate = 300;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  const title = `${settings.site_name} — ${settings.site_tagline}`;
  return buildPageMetadata({ title, description: settings.site_description, path: "/", siteName: settings.site_name });
}

const DEFAULT_FAQS = [
  {
    id: "faq-1",
    question: "Where do the job details come from?",
    answer:
      "From the official notification PDF published by the recruiting body. Every listing links to that PDF and to the official website, so you can check any detail yourself before you apply. Always apply on the official site.",
  },
  {
    id: "faq-2",
    question: "What does “Checked against the official notification” mean?",
    answer:
      "An editor opened the official PDF and confirmed each key detail on our page: dates, vacancies, fees, age limit, qualification and links. The date shown is when that check was done. If something changes later, the change is listed in the page’s update history.",
  },
  {
    id: "faq-3",
    question: "Which states do you cover?",
    answer:
      "We’re starting with Kerala and central government recruitments (UPSC, SSC, railways, banking, defence). Other states are added one at a time, and each state’s page shows what is listed so far.",
  },
  {
    id: "faq-4",
    question: "I found a mistake. What should I do?",
    answer:
      "Use “Report incorrect information” on the page. An editor checks it against the official source and fixes it, and the fix is shown in the page’s update history.",
  },
];

export default async function HomePage() {
  const [
    settings,
    sections,
    { items: latestNotifications },
    { categories },
    currentAffairs,
    articles,
    promoBanner,
    homeAd,
    cmsFaqs,
    board,
  ] = await Promise.all([
    getSiteSettings(),
    getHomepageSections(),
    getPublishedNotifications({ pageSize: 12 }),
    getJobTaxonomies(),
    getPublishedCurrentAffairs({ limit: 3 }),
    getPublishedArticles(undefined, 3),
    getActivePromotionalBanner("homepage"),
    getActiveAdvertisement("homepage_banner"),
    getHomepageFaqs(5),
    getLiveBoard(),
  ]);

  const sectionMap = new Map(sections.map((s) => [s.section_key, s]));
  const hero = sectionMap.get("hero");
  const faqItems = cmsFaqs.length > 0 ? cmsFaqs : DEFAULT_FAQS;

  const featuredResources: Array<{
    id: string;
    title: string;
    href: string;
    kind: string;
    cardStyle: string;
    pillStyle: string;
    accentShape: string;
  }> = [
    ...articles.slice(0, 2).map((a, idx) => ({
      id: `art-${a.id}`,
      title: a.title,
      href: `/articles/${a.slug}`,
      kind: idx === 0 ? "Exam Strategy" : "Preparation Guide",
      cardStyle:
        idx === 0
          ? "bg-gradient-to-br from-[#ecfdf5] to-[#d1fae5]/60 border-emerald-200/60"
          : "bg-gradient-to-br from-[#eff6ff] to-[#dbeafe]/60 border-blue-200/60",
      pillStyle: idx === 0 ? "bg-white text-emerald-800" : "bg-white text-[#1e3a8a]",
      accentShape: idx === 0 ? "bg-emerald-400/20" : "bg-blue-400/20",
    })),
    ...currentAffairs.slice(0, 1).map((ca) => ({
      id: `ca-${ca.id}`,
      title: ca.title,
      href: `/current-affairs/${ca.slug}`,
      kind: "Current Affairs",
      cardStyle: "bg-gradient-to-br from-[#fefce8] to-[#fef08a]/50 border-amber-200/60",
      pillStyle: "bg-white text-amber-800",
      accentShape: "bg-amber-400/20",
    })),
  ];

  const featuredCats =
    categories.length > 0
      ? categories.filter((c) => c.is_featured).slice(0, 5)
      : [
          { name: "UPSC", slug: "upsc" },
          { name: "SSC", slug: "ssc" },
          { name: "Railways", slug: "railways" },
          { name: "Banking", slug: "banking" },
          { name: "State PSC", slug: "state-psc" },
        ];

  const LEGACY_TITLES = ["Your Government Exam Journey Starts Here."];
  const DEFAULT_TITLE = "Government job notifications, checked against the official PDF.";
  // The old stock headline is replaced even where it is still stored in the CMS.
  const rawTitle = hero?.title && !LEGACY_TITLES.includes(String(hero.title)) ? String(hero.title) : DEFAULT_TITLE;
  const LEGACY_SUBTITLE = /minus the noise|Discover the latest government job notifications/i;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildJsonLdOrganization(settings.site_name, settings.site_description)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildJsonLdWebSite(settings.site_name)),
        }}
      />

      {/* Clean Spacious Hero */}
      {(!hero || hero.is_enabled) && (
        <section className="bg-white pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#ecfdf5] border border-emerald-200/70 text-[#059669] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Kerala &amp; central government jobs · more states being added
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-slate-900 tracking-[-0.035em] leading-[1.06]">
              {rawTitle === DEFAULT_TITLE ? (
                <>
                  Government job notifications,{" "}
                  <span className="relative inline-block z-10">
                    checked
                    <span aria-hidden="true" className="absolute left-0 right-0 bottom-1 h-3 bg-[#bbf7d0] -z-10 rounded-full" />
                  </span>{" "}
                  against the official PDF.
                </>
              ) : (
                rawTitle
              )}
            </h1>

            <p className="text-base sm:text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
              {hero?.subtitle && !LEGACY_SUBTITLE.test(String(hero.subtitle))
                ? String(hero.subtitle)
                : "Last dates, vacancies, fees and eligibility for each recruitment, with the official links, the syllabus and previous papers on the same page."}
            </p>

            <div className="max-w-xl mx-auto pt-2">
              <SearchBar large placeholder="Search exam, post, state, or syllabus..." />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/government-jobs"
                className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-6 py-3 text-xs sm:text-sm font-semibold transition shadow-sm"
              >
                See open jobs <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/government-jobs/states/kerala"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:border-emerald-300 text-slate-700 px-6 py-3 text-xs sm:text-sm font-semibold transition"
              >
                Kerala jobs
              </Link>
            </div>

            {sectionMap.get("browse_category")?.is_enabled !== false && (
              <div className="pt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
                <span>Popular:</span>
                {featuredCats.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/government-jobs/category/${cat.slug}`}
                    className="rounded-full bg-slate-100/80 hover:bg-[#ecfdf5] hover:text-[#059669] text-slate-600 px-3 py-1 font-medium transition"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}

            <p className="pt-2 text-xs text-slate-400">
              {board.openNow} {board.openNow === 1 ? "application" : "applications"} open now
              {board.lastAddedOn && <> &middot; last notification added {formatDisplayDate(board.lastAddedOn)}</>}
            </p>
          </div>
        </section>
      )}

      {/* Band 1: This week, from live data (P0.3) */}
      {sectionMap.get("syllabus_resources")?.is_enabled !== false && (
        <section className="bg-[#f8fafc] py-20 sm:py-24" aria-labelledby="this-week-heading">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
            <div className="text-center space-y-3">
              <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                This week
              </span>
              <h2 id="this-week-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                What changed in government recruitment
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {board.buckets.map((b) => (
                <LiveCard key={b.key} bucket={b} />
              ))}
            </div>
            <div className="text-center pt-2">
              <Link
                href="/exam-calendar"
                className="inline-flex items-center gap-2 rounded-full bg-[#10b981] hover:bg-[#059669] text-white px-6 py-2.5 text-xs font-semibold transition shadow-xs"
              >
                See every date on the exam calendar <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Band 2: Matte Dark Showcase with Subtle Depth & Corner Watermarks */}
      <section className="relative overflow-hidden bg-[#111315] text-white py-20 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-3xl rotate-12 bg-white/[0.03] border border-white/[0.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-3xl -rotate-12 bg-white/[0.03] border border-white/[0.04]"
        />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center space-y-3">
            <span className="inline-block rounded-full bg-white/10 text-slate-300 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              Browse by recruiter
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Central and state recruitments
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              href="/government-jobs/central"
              className="relative overflow-hidden rounded-3xl bg-[#fefce8] text-slate-900 p-8 sm:p-9 flex flex-col justify-between space-y-8 hover:-translate-y-1 transition-transform group"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 rounded-2xl rotate-12 bg-amber-300/35"
              />
              <div className="relative space-y-3">
                <span className="inline-flex h-10 w-10 rounded-2xl bg-amber-100 text-amber-800 items-center justify-center">
                  <Landmark className="h-5 w-5" />
                </span>
                <h3 className="text-xl font-bold leading-snug">
                  Central government
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  UPSC, SSC, railway boards, public sector banks, defence and central ministries.
                </p>
              </div>
              <div className="relative flex flex-wrap gap-2">
                {["UPSC", "SSC", "RRB", "IBPS", "Defence"].map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-2xs"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    {tag}
                  </span>
                ))}
              </div>
            </Link>

            <Link
              href="/government-jobs/states"
              className="relative overflow-hidden rounded-3xl bg-[#eff6ff] text-slate-900 p-8 sm:p-9 flex flex-col justify-between space-y-8 hover:-translate-y-1 transition-transform group"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 rounded-2xl -rotate-12 bg-blue-300/35"
              />
              <div className="relative space-y-3">
                <span className="inline-flex h-10 w-10 rounded-2xl bg-blue-100 text-[#1e3a8a] items-center justify-center">
                  <MapPin className="h-5 w-5" />
                </span>
                <h3 className="text-xl font-bold leading-snug">
                  States and union territories
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  We&rsquo;re starting with Kerala. Other states are added one at a time, and each state page shows what&rsquo;s listed so far.
                </p>
              </div>
              <div className="relative flex flex-wrap gap-2">
                {["Kerala PSC", "Kerala Devaswom Board", "KSEB", "Kerala HC"].map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-2xs"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          </div>

          <div className="text-center">
            <Link
              href="/government-jobs/states"
              className="inline-flex items-center gap-2 rounded-full bg-[#10b981] hover:bg-[#059669] text-white px-6 py-2.5 text-xs font-semibold transition"
            >
              All states and UTs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Band 3: Calm Recruitment Feed */}
      {sectionMap.get("latest_notifications")?.is_enabled !== false && (
        <section className="bg-white py-20 sm:py-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
            <AdSlot ad={homeAd} />
            <LatestNotificationsBoard
              items={latestNotifications as unknown as NotificationCardData[]}
              title={
                sectionMap.get("latest_notifications")?.title
                  ? String(sectionMap.get("latest_notifications")?.title)
                  : "Latest Government Notifications"
              }
              subtitle="Newest first. Each one links to the official notification."
            />
          </div>
        </section>
      )}

      {/* Band 4: Latest Guides & Resources with Crafted Editorial Cover Cards */}
      {(sectionMap.get("latest_articles")?.is_enabled !== false ||
        sectionMap.get("current_affairs")?.is_enabled !== false) && (
        <section className="bg-[#f8fafc] py-20 sm:py-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
            <div className="text-center space-y-3">
              <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                Resources
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Latest Guides &amp; Current Affairs
              </h2>
            </div>

            {featuredResources.length === 0 ? (
              <div className="bento-card p-8 text-center text-sm text-slate-500 max-w-xl mx-auto">
                Published preparation guides and current affairs summaries will appear here.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {featuredResources.map((res) => (
                  <Link key={res.id} href={res.href} className="group space-y-4">
                    <div
                      className={`relative overflow-hidden h-44 rounded-2xl border p-6 flex flex-col justify-between ${res.cardStyle}`}
                    >
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 rounded-3xl rotate-12 ${res.accentShape}`}
                      />
                      <span className={`relative w-fit rounded-full px-3 py-1 text-[11px] font-semibold shadow-2xs ${res.pillStyle}`}>
                        {res.kind}
                      </span>
                      <div className="relative flex items-center gap-2 text-xs font-semibold text-slate-700/80">
                        <Sparkles className="h-4 w-4" />
                        <span>Read Article</span>
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#059669] transition">
                      {res.title}
                    </h3>
                    <span className="inline-flex h-8 w-8 rounded-full bg-[#dcfce7] text-[#15803d] group-hover:bg-[#10b981] group-hover:text-white items-center justify-center transition">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </Link>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/articles"
                className="rounded-full border border-slate-200 bg-white hover:border-slate-300 px-5 py-2 text-xs font-semibold text-slate-700 transition"
              >
                All Guides
              </Link>
              <Link
                href="/current-affairs"
                className="rounded-full border border-slate-200 bg-white hover:border-slate-300 px-5 py-2 text-xs font-semibold text-slate-700 transition"
              >
                Daily Current Affairs
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Band 5: Quick Alerts + Got Questions? Accordion + Mint Promo Card */}
      <section className="bg-white py-20 sm:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-20">
          <QuickAlertsCard />

          <div className="space-y-8">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                FAQs
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Got Questions?
              </h2>
              <p className="text-sm text-slate-500">Clear answers for every stage of your preparation.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-24 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#eff6ff] to-[#e0e7ff]/60 border border-blue-100 p-7 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-2">
                    <span className="h-9 w-9 rounded-full bg-[#1e3a8a] text-white text-xs font-bold flex items-center justify-center ring-2 ring-white">
                      AS
                    </span>
                    <span className="h-9 w-9 rounded-full bg-[#10b981] text-white text-xs font-bold flex items-center justify-center ring-2 ring-white">
                      RK
                    </span>
                    <span className="h-9 w-9 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center ring-2 ring-white">
                      PM
                    </span>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#1e3a8a] shadow-2xs">
                    Academic Team
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900">
                    Need help choosing an exam?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Share your qualification and target state. Get a clear syllabus roadmap and guidance in 24 hours.
                  </p>
                </div>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-xs font-semibold transition shadow-xs"
                >
                  Request Free Guidance <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="lg:col-span-7">
                <HomeFaqAccordion items={faqItems} />
              </div>
            </div>
          </div>

          {sectionMap.get("course_promotion")?.is_enabled !== false && (
            <PromoBanner
              title={
                promoBanner?.title
                  ? String(promoBanner.title)
                  : sectionMap.get("course_promotion")?.title
                  ? String(sectionMap.get("course_promotion")?.title)
                  : undefined
              }
              subtitle={
                promoBanner?.subtitle
                  ? String(promoBanner.subtitle)
                  : sectionMap.get("course_promotion")?.subtitle
                  ? String(sectionMap.get("course_promotion")?.subtitle)
                  : undefined
              }
              primaryLabel={promoBanner?.primary_cta_label ? String(promoBanner.primary_cta_label) : "Explore Courses"}
              primaryUrl={promoBanner?.primary_cta_url ? String(promoBanner.primary_cta_url) : "/courses"}
              secondaryLabel={promoBanner?.secondary_cta_label ? String(promoBanner.secondary_cta_label) : "Talk to a Mentor"}
              secondaryUrl={promoBanner?.secondary_cta_url ? String(promoBanner.secondary_cta_url) : "/contact"}
            />
          )}
        </div>
      </section>
    </>
  );
}

const BUCKET_COPY: Record<BoardBucket["key"], { title: string; empty: string; datePrefix: string; tone: string }> = {
  new: { title: "New this week", empty: "No new notifications in the last 7 days.", datePrefix: "Added", tone: "bg-[#ecfdf5] text-[#059669]" },
  closing: { title: "Last date in the next 7 days", empty: "No applications close in the next 7 days.", datePrefix: "Closes", tone: "bg-red-50 text-red-700" },
  admit: { title: "Admit cards out", empty: "No admit cards released right now.", datePrefix: "Updated", tone: "bg-blue-50 text-[#1e3a8a]" },
  result: { title: "Results out", empty: "No results published right now.", datePrefix: "Updated", tone: "bg-amber-50 text-amber-800" },
};

function LiveCard({ bucket }: { bucket: BoardBucket }) {
  const copy = BUCKET_COPY[bucket.key];
  return (
    <div className="bento-card p-7 sm:p-8 flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold text-slate-900">{copy.title}</h3>
        <span className={`tabular-nums rounded-full px-3 py-1 text-sm font-extrabold ${copy.tone}`}>{bucket.count}</span>
      </div>
      {bucket.items.length === 0 ? (
        <p className="text-sm text-slate-500 flex-1">{copy.empty}</p>
      ) : (
        <ul className="space-y-3 flex-1">
          {bucket.items.map((item) => (
            <li key={item.slug}>
              <Link href={`/notifications/${item.slug}`} className="group block">
                <span className="block text-sm font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#059669] transition">
                  {item.title}
                </span>
                {item.date && (
                  <span className="text-xs text-slate-500">
                    {copy.datePrefix} {formatDisplayDate(item.date)}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {bucket.count > 0 && (
        <Link href={bucket.href} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] hover:underline">
          See all {bucket.count} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
