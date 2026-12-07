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
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Landmark,
  MapPin,
  FileText,
  BookOpen,
  Sparkles,
} from "lucide-react";

export const revalidate = 300;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildPageMetadata({
    title: `${settings.site_name} — ${settings.site_tagline}`,
    description: settings.site_description,
    path: "/",
    siteName: settings.site_name,
  });
}

const DEFAULT_FAQS = [
  {
    id: "faq-1",
    question: "Are all job notifications linked to official government portals?",
    answer:
      "Yes. Every notification on High Score Paper includes direct attribution to the issuing commission, ministry, or State PSC portal so you can verify dates and apply safely.",
  },
  {
    id: "faq-2",
    question: "How are syllabuses and previous-year papers organized?",
    answer:
      "Each examination has a permanent profile page connecting its latest cycle, stage-wise pattern, topic-by-topic syllabus breakdown, and year-wise PYQ archive.",
  },
  {
    id: "faq-3",
    question: "Can I filter openings by 10th, 12th, or Graduate eligibility?",
    answer:
      "Yes. Use Government Jobs filters to narrow active Central and State openings by educational qualification, state/UT, or board.",
  },
  {
    id: "faq-4",
    question: "Is mentorship or exam guidance free to request?",
    answer:
      "Yes. You can submit a free academic guidance request via the Contact page for personalized syllabus roadmaps and preparation advice.",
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

  const rawTitle = hero?.title ? String(hero.title) : "Your Government Exam Journey Starts Here.";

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
              Verified Govt Jobs · 28 States &amp; 8 UTs
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-slate-900 tracking-[-0.035em] leading-[1.06]">
              {rawTitle === "Your Government Exam Journey Starts Here." ? (
                <>
                  Your Government Exam{" "}
                  <span className="relative inline-block z-10">
                    Journey
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-1 h-3 bg-[#bbf7d0] -z-10 rounded-full"
                    />
                  </span>{" "}
                  Starts Here.
                </>
              ) : (
                rawTitle
              )}
            </h1>

            <p className="text-base sm:text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
              {hero?.subtitle
                ? String(hero.subtitle)
                : "Verified recruitment notices, structured syllabuses, and previous-year papers — minus the noise."}
            </p>

            <div className="max-w-xl mx-auto pt-2">
              <SearchBar large placeholder="Search exam, post, state, or syllabus..." />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/government-jobs"
                className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-6 py-3 text-xs sm:text-sm font-semibold transition shadow-sm"
              >
                Explore Government Jobs <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/government-jobs/states"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:border-emerald-300 text-slate-700 px-6 py-3 text-xs sm:text-sm font-semibold transition"
              >
                28 States &amp; 8 UTs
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
              Updated daily &middot; 28 States &amp; 8 UTs &middot; 100% official portal links
            </p>
          </div>
        </section>
      )}

      {/* Band 1: 4 Simple Paths with Crafted Mini-UI Visual Previews (Pay4Me Card Style) */}
      {sectionMap.get("syllabus_resources")?.is_enabled !== false && (
        <section className="bg-[#f8fafc] py-20 sm:py-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
            <div className="text-center space-y-3">
              <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                How It Works
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                4 Simple Paths to Stay Prepared
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1 — WhatsForm-style Layered Live Notice Card Stack */}
              <Link href="/notifications" className="bento-card p-7 sm:p-8 flex flex-col justify-between space-y-7 group">
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-[#059669]">01</span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#059669] transition">
                    Verified Job Notifications
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Track Central &amp; State PSC openings with direct official portal links and closing dates.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#f1f5f9]/80 p-5 flex items-center justify-center">
                  <div className="w-full max-w-[260px] rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_10px_28px_-10px_rgba(15,23,42,0.12)] space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">Official Portal</span>
                      <span className="rounded-full bg-[#111315] text-white px-2.5 py-0.5 text-[10px] font-semibold">
                        Verified ✓
                      </span>
                    </div>
                    <div className="border-t border-slate-100 pt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Closing dates &amp; fees</span>
                      <span className="font-bold text-[#059669]">Open</span>
                    </div>
                  </div>
                </div>
              </Link>

              {/* Card 2 — SoFi-inspired Syllabus Card with Floating Lime Metric Pill */}
              <Link href="/exams" className="bento-card p-7 sm:p-8 flex flex-col justify-between space-y-7 group">
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-[#059669]">02</span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#059669] transition">
                    Exam Patterns &amp; Syllabuses
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Explore permanent examination profiles with subject, unit, and topic breakdowns.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#ecfdf5]/80 p-5 flex flex-col items-center justify-center gap-2.5">
                  <div className="w-full max-w-[260px] rounded-xl border border-emerald-100 bg-white p-3 shadow-xs space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                      <span>Syllabus Breakdown</span>
                      <BookOpen className="h-3.5 w-3.5 text-[#059669]" />
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full w-4/5 bg-[#10b981] rounded-full" />
                    </div>
                  </div>
                  <div className="w-full max-w-[260px] rounded-full bg-[#111315] text-white px-3 py-1.5 flex items-center gap-2.5 shadow-sm">
                    <span className="rounded-full bg-[#bef264] text-slate-900 px-2 py-0.5 text-[10px] font-extrabold">
                      100%
                    </span>
                    <span className="text-[11px] font-medium text-slate-200">
                      Prelims · Mains · Official PDF
                    </span>
                  </div>
                </div>
              </Link>

              {/* Card 3 — Dashed Year-to-Answer Connector Preview */}
              <Link href="/previous-papers" className="bento-card p-7 sm:p-8 flex flex-col justify-between space-y-7 group">
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-[#059669]">03</span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#059669] transition">
                    Previous-Year Papers (PYQs)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Practice authentic question papers and official answer keys sorted by exam and year.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#eff6ff]/80 p-6 flex items-center justify-center gap-3">
                  <span className="h-12 w-12 rounded-xl bg-[#111315] text-white flex items-center justify-center shadow-sm">
                    <FileText className="h-5 w-5" />
                  </span>
                  <span className="w-14 border-t-2 border-dashed border-[#10b981]" />
                  <span className="rounded-xl bg-[#10b981] text-white px-3.5 py-2.5 font-bold text-xs shadow-sm">
                    PYQ Keys
                  </span>
                </div>
              </Link>

              {/* Card 4 — WhatsForm-style Floating Briefing Toast Visual */}
              <Link href="/study-materials" className="bento-card p-7 sm:p-8 flex flex-col justify-between space-y-7 group">
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-[#059669]">04</span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#059669] transition">
                    Free Study Notes &amp; Daily CA
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Revise with concise formula sheets, static GK, and exam-relevant current affairs.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#fefce8]/80 p-5 flex items-center justify-center gap-3">
                  <div className="w-full max-w-[260px] rounded-2xl bg-white border border-amber-100 p-3.5 shadow-[0_10px_28px_-10px_rgba(15,23,42,0.1)] flex items-center gap-3">
                    <span className="h-9 w-9 rounded-full bg-[#10b981] text-white flex items-center justify-center shrink-0">
                      <Check className="h-4.5 w-4.5 stroke-[2.5]" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">Daily Notes &amp; Static GK</div>
                      <div className="text-[11px] text-slate-500">Free PDF &amp; formula sheets</div>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            <div className="text-center pt-2">
              <Link
                href="/exams"
                className="inline-flex items-center gap-2 rounded-full bg-[#10b981] hover:bg-[#059669] text-white px-6 py-2.5 text-xs font-semibold transition shadow-xs"
              >
                Explore Exam Profiles <ArrowRight className="h-3.5 w-3.5" />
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
              All-India Coverage
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Simplified Discovery for Central &amp; State Exams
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
                  Central Govt &amp; National Commissions
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Direct listings across Ministries, UPSC, SSC, Railways, Public Sector Banks, and Defence recruitments.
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
                  All 28 States &amp; 8 Union Territories
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Dedicated regional job portals covering every State Public Service Commission and UT administration.
                </p>
              </div>
              <div className="relative flex flex-wrap gap-2">
                {["MPSC", "KPSC", "UPPSC", "BPSC", "TNPSC"].map((tag) => (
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
              Browse All States &amp; UTs <ArrowRight className="h-3.5 w-3.5" />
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
              subtitle="Verified recruitment cycles with official closing dates."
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
