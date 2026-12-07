import Link from "next/link";
import { getSiteSettings, getPublishedCourses } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { buildPageMetadata, buildJsonLdCourse, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Courses & Exam Coaching Programs",
  description: "Explore structured government exam coaching programs, mentor guidance, and exam preparation batches.",
  path: "/courses",
});

export default async function CoursesPage() {
  const [settings, courses] = await Promise.all([
    getSiteSettings(),
    getPublishedCourses(),
  ]);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Learning Programs"
        title="Courses &amp; Exam Coaching"
        description="Structured learning programs and mentor-led preparation tailored for Central and State government competitive examinations."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Courses & Coaching", path: "/courses" },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
        {(courses ?? []).length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            Course batches are managed in the CMS. Request a free mentor consultation below to receive upcoming batch schedules.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(courses ?? []).map((course: {
              id: string;
              title: string;
              slug: string;
              short_description: string;
              full_description_html: string;
              delivery_mode?: string | null;
              duration_label?: string | null;
              cta_label: string;
              cta_url?: string | null;
            }) => {
              const jsonLd = buildJsonLdCourse({
                name: course.title,
                description: course.short_description,
                providerName: settings.site_name,
                path: "/courses",
              });

              return (
                <article key={course.id} className="bento-card p-6 flex flex-col justify-between space-y-5 hover:border-emerald-200">
                  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1">
                        {course.delivery_mode || "Structured Program"}
                      </span>
                      {course.duration_label && <span className="text-slate-500">{course.duration_label}</span>}
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">{course.title}</h2>
                    <p className="text-sm text-slate-500 leading-relaxed">{course.short_description}</p>
                    {course.full_description_html && (
                      <div className="prose-editorial text-xs pt-2" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(course.full_description_html) }} />
                    )}
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    {course.cta_url && isSafeExternalUrl(course.cta_url) ? (
                      <a
                        href={course.cta_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block w-full text-center rounded-full bg-[#111315] hover:bg-[#10b981] text-white py-2.5 text-sm font-semibold transition"
                      >
                        {course.cta_label || "Explore Course"}
                      </a>
                    ) : (
                      <Link
                        href="#course-enquiry"
                        className="inline-block w-full text-center rounded-full bg-[#10b981] hover:bg-[#059669] text-white py-2.5 text-sm font-semibold transition"
                      >
                        {course.cta_label || "Enquire Now"}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <section id="course-enquiry" className="max-w-3xl">
          <LeadCaptureForm
            heading="Request Course Details & Free Mentor Consultation"
            subheading="Tell us which examination you are targeting and our academic counsellors will share batch details and a preparation roadmap."
          />
        </section>
      </div>
    </div>
  );
}
