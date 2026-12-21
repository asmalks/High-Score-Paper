import Link from "next/link";
import { ArrowRight, Landmark, MapPin } from "lucide-react";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { GkNoteCard } from "@/components/public/GkNoteList";
import { CommunityCard } from "@/components/public/CommunityCard";
import { getGkCoverage, getGkPlaces, getRecentGkNotes } from "@/lib/data/gk";
import { getPublishedExams } from "@/lib/data/public-queries";
import { getCommunityChannels, pickRelevantChannels } from "@/lib/data/community";
import { GK_SUBJECTS } from "@/lib/gk/content";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "GK Library: India GK, State GK and UT GK Notes for Government Exams",
  description:
    "Short revision notes on Indian and state general knowledge: history, geography, polity, economy, culture, personalities and schemes for all 28 states and 8 union territories, with a quick check after every note.",
  path: "/gk",
});

export default async function GkLibraryPage() {
  const [coverage, recent, exams, channels] = await Promise.all([
    getGkCoverage(),
    getRecentGkNotes(6),
    getPublishedExams(),
    getCommunityChannels(),
  ]);
  const places = getGkPlaces();
  const states = places.filter((p) => p.scope === "state");
  const uts = places.filter((p) => p.scope === "ut");
  const indiaCount = coverage.get("india") ?? 0;

  const PlaceTile = ({ slug, name }: { slug: string; name: string }) => {
    const count = coverage.get(slug) ?? 0;
    return (
      <Link
        href={`/gk/${slug}`}
        className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-sm transition ${
          count > 0 ? "border-slate-200 bg-white hover:border-emerald-300 font-semibold text-slate-900" : "border-dashed border-slate-200 bg-slate-50/60 text-slate-500 hover:border-slate-300"
        }`}
      >
        <span className="truncate">{name}</span>
        {count > 0 ? (
          <span className="shrink-0 rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[10px] font-bold text-[#047857] tabular-nums">{count}</span>
        ) : (
          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Soon</span>
        )}
      </Link>
    );
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title="General knowledge, sorted by place and subject"
        description="Short revision notes for India, every state and every union territory. Each note ends with a quick check, and you can print or save any note as a PDF."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "GK library", path: "/gk" },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        <section aria-labelledby="india-heading" className="bento-card p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ecfdf5] text-[#059669]">
                <Landmark className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="india-heading" className="text-xl font-extrabold text-slate-900 tracking-tight">
                  India GK
                </h2>
                <p className="text-sm text-slate-500">Static GK asked in UPSC, SSC, banking, railways and every state PSC.</p>
              </div>
            </div>
            <Link
              href="/gk/india"
              className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2.5 text-xs font-semibold transition"
            >
              {indiaCount > 0 ? `Open ${indiaCount} ${indiaCount === 1 ? "note" : "notes"}` : "Open India GK"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="flex flex-wrap gap-2">
            {GK_SUBJECTS.filter((s) => s.key !== "other").map((s) => (
              <li key={s.key}>
                <Link
                  href={`/gk/india#s-${s.key}`}
                  className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="states-heading" className="space-y-4">
          <div>
            <h2 id="states-heading" className="flex items-center gap-2 text-xl font-extrabold text-slate-900 tracking-tight">
              <MapPin className="h-5 w-5 text-[#059669]" aria-hidden="true" /> State GK
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              History, geography, culture, economy, personalities and schemes of each state. Kerala comes first; other states are being added one by one.
            </p>
          </div>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {states.map((p) => (
              <li key={p.slug}>
                <PlaceTile slug={p.slug} name={p.name} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="uts-heading" className="space-y-4">
          <h2 id="uts-heading" className="text-xl font-extrabold text-slate-900 tracking-tight">
            Union territory GK
          </h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {uts.map((p) => (
              <li key={p.slug}>
                <PlaceTile slug={p.slug} name={p.name} />
              </li>
            ))}
          </ul>
        </section>

        {exams.length > 0 && (
          <section aria-labelledby="exam-gk-heading" className="space-y-4">
            <div>
              <h2 id="exam-gk-heading" className="text-xl font-extrabold text-slate-900 tracking-tight">
                GK by exam
              </h2>
              <p className="text-sm text-slate-500 mt-1">The notes that matter for one exam: its own picks, its state&rsquo;s GK and India GK.</p>
            </div>
            <ul className="flex flex-wrap gap-2">
              {exams.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/gk/exam/${e.slug}`}
                    className="inline-flex rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
                  >
                    GK for {e.short_name || e.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {recent.length > 0 && (
          <section aria-labelledby="recent-heading" className="space-y-4">
            <h2 id="recent-heading" className="text-xl font-extrabold text-slate-900 tracking-tight">
              Recently updated
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recent.map((n) => (
                <li key={n.id}>
                  <GkNoteCard note={n} showPlace />
                </li>
              ))}
            </ul>
          </section>
        )}

        <CommunityCard
          channels={pickRelevantChannels(channels, {}, 3)}
          heading="Daily GK and current affairs in our groups"
          text="We post daily notes in our Telegram and WhatsApp groups. Older notes stay here in the library."
        />
      </div>
    </div>
  );
}
