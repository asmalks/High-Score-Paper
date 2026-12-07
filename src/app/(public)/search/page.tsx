import Link from "next/link";
import { runGlobalSearch } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { SearchBar } from "@/components/public/SearchBar";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Search Government Jobs, Exams, Syllabus & Resources",
  description: "Search across government notifications, permanent exams, syllabus topics, PYQs, study materials, current affairs, and articles.",
  path: "/search",
  noIndex: true,
});

export default async function GlobalSearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const results = q.length >= 2 ? await runGlobalSearch(q) : [];

  const grouped = new Map<string, typeof results>();
  results.forEach((r) => {
    const arr = grouped.get(r.result_group) ?? [];
    arr.push(r);
    grouped.set(r.result_group, arr);
  });

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Search Platform"
        title="Search Jobs, Exams &amp; Resources"
        description="Search notifications, permanent exam profiles, syllabus topics, previous papers, current affairs, and guides."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Search", path: "/search" },
        ]}
      >
        <div className="max-w-2xl pt-2">
          <SearchBar initialQuery={q} large />
        </div>
      </PageHeroHeader>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        {q.length > 0 && q.length < 2 && (
          <p className="text-sm text-slate-500">Please enter at least 2 characters to search.</p>
        )}

        {q.length >= 2 && results.length === 0 && (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            No published records matched &ldquo;{q}&rdquo;. Try searching by exam acronym (UPSC, SSC, RRB, PSC) or state name.
          </div>
        )}

        <div className="space-y-6">
          {Array.from(grouped.entries()).map(([groupName, groupItems]) => (
            <section key={groupName} className="bento-card p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">{groupName}</h2>
                <span className="rounded-full bg-[#ecfdf5] text-[#059669] px-2.5 py-0.5 text-xs font-bold tabular-nums">
                  {groupItems.length}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {groupItems.map((item) => (
                  <Link
                    key={`${item.result_group}-${item.id}`}
                    href={item.url_path}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 group"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 group-hover:text-[#059669] transition">
                        {item.title}
                      </div>
                      {item.subtitle && <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{item.subtitle}</p>}
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#059669] shrink-0 transition" />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
