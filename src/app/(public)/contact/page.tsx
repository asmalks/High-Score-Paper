import { getSiteSettings } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Mail, Phone, MapPin } from "lucide-react";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Contact Us & Free Mentor Consultation",
  description: "Contact our editorial and academic mentorship team for exam guidance, coaching enquiries, or correction reports.",
  path: "/contact",
});

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Guidance & Support"
        title="Contact &amp; Free Mentor Consultation"
        description="Have a question about an examination, syllabus roadmap, or official correction? Reach out to our academic team."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <LeadCaptureForm
              heading="Book a Free Mentor Consultation"
              subheading="Share your target exam and background below. Our academic team replies with a clear guidance plan."
            />
          </div>

          <aside className="bento-card p-6 sm:p-7 space-y-5 h-fit">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">Contact Details</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Reach out for editorial corrections, official source updates, or educational partnership inquiries.
              </p>
            </div>
            <div className="space-y-3.5 text-sm text-slate-700">
              {settings.contact_email && (
                <div className="flex items-center gap-3 rounded-xl bg-[#f8fafc] p-3">
                  <Mail className="h-4 w-4 text-[#059669] shrink-0" />
                  <span className="truncate">{settings.contact_email}</span>
                </div>
              )}
              {settings.contact_phone && (
                <div className="flex items-center gap-3 rounded-xl bg-[#f8fafc] p-3">
                  <Phone className="h-4 w-4 text-[#059669] shrink-0" />
                  <span>{settings.contact_phone}</span>
                </div>
              )}
              {settings.contact_address && (
                <div className="flex items-start gap-3 rounded-xl bg-[#f8fafc] p-3">
                  <MapPin className="h-4 w-4 text-[#059669] shrink-0 mt-0.5" />
                  <span>{settings.contact_address}</span>
                </div>
              )}
              {!settings.contact_email && !settings.contact_phone && !settings.contact_address && (
                <p className="text-xs text-slate-500">
                  Public contact details can be configured in Website Settings inside the Admin CMS.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
