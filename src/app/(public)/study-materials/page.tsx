import Link from "next/link";
import { getPublishedStudyMaterials } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowUpRight } from "lucide-react";

export const revalidate = 300;

export async function generateMetadata() {
  const materials = await getPublishedStudyMaterials(1);
  return buildPageMetadata({
    title: "Free Study Materials & Resource Library",
    description: "Access free revision notes, formula sheets, static GK, government schemes, and subject-wise PDFs.",
    path: "/study-materials",
    // An empty library shouldn't be indexed.
    noIndex: materials.length === 0,
  });
}

const WHILE_EMPTY = [
  { href: "/previous-papers", label: "Previous papers", text: "Question papers and answer keys, by exam and year." },
  { href: "/exams", label: "Syllabus", text: "Open an exam to see its full syllabus, topic by topic." },
  { href: "/gk", label: "GK Library", text: "Short revision notes for India and each state." },
];

export default async function StudyMaterialsPage() {
  const materials = await getPublishedStudyMaterials(40);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title="Study Materials &amp; Resource Library"
        description="Free educational notes, formula sheets, static GK, and downloadable revision resources."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Study Materials", path: "/study-materials" },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {materials.length === 0 ? (
          <div className="space-y-5">
            <p className="text-sm text-slate-600">
              Notes and practice sets are being prepared. Until then, these are ready to use:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {WHILE_EMPTY.map((item) => (
                <Link key={item.href} href={item.href} className="bento-card p-5 group hover:border-emerald-200">
                  <span className="flex items-center justify-between text-sm font-bold text-slate-900">
                    {item.label}
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#059669] transition" />
                  </span>
                  <span className="block mt-1.5 text-xs text-slate-500 leading-relaxed">{item.text}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {materials.map((m: {
              id: string;
              title: string;
              slug: string;
              description: string;
              resource_category: string;
              file_type?: string | null;
              file_size_label?: string | null;
            }) => (
              <article key={m.id} className="bento-card p-6 flex flex-col justify-between space-y-5 group hover:border-emerald-200">
                <div className="space-y-2.5">
                  <span className="inline-block rounded-full bg-[#eff6ff] text-[#1e3a8a] px-3 py-1 text-[11px] font-semibold">
                    {m.resource_category}
                  </span>
                  <h2 className="text-base font-bold text-slate-900 leading-snug">
                    <Link href={`/study-materials/${m.slug}`} className="hover:text-[#059669] transition">
                      {m.title}
                    </Link>
                  </h2>
                  <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">{m.description}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">
                    {m.file_type || "Guide"} {m.file_size_label ? `· ${m.file_size_label}` : ""}
                  </span>
                  <Link
                    href={`/study-materials/${m.slug}`}
                    aria-label={`Open ${m.title}`}
                    className="h-8 w-8 rounded-full bg-[#dcfce7] text-[#15803d] group-hover:bg-[#10b981] group-hover:text-white flex items-center justify-center transition"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
