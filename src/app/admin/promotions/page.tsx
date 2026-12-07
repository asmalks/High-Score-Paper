import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminPromotionsPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="courses"
          title="Courses & Coaching Programs"
          subtitle="Manage EdTech coaching offerings promoted across the portal."
          displayColumns={[
            { key: "title", label: "Course Title" },
            { key: "delivery_mode", label: "Mode" },
            { key: "publication_status", label: "Status" },
            { key: "is_featured", label: "Featured" },
          ]}
          fields={[
            { key: "title", label: "Course Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            {
              key: "exam_id",
              label: "Target Exam",
              type: "select",
              options: [{ value: "", label: "— Multi-Exam —" }, ...tax.exams.map((e) => ({ value: e.id, label: e.name }))],
            },
            { key: "short_description", label: "Short Description", type: "textarea", required: true },
            { key: "full_description_html", label: "Full Course Details", type: "richtext" },
            { key: "delivery_mode", label: "Delivery Mode", type: "text" },
            { key: "duration_label", label: "Duration", type: "text" },
            { key: "cta_label", label: "CTA Label", type: "text" },
            { key: "cta_url", label: "CTA URL (leave blank for lead form)", type: "text" },
            { key: "is_featured", label: "Featured", type: "checkbox" },
            {
              key: "publication_status",
              label: "Status",
              type: "select",
              options: [
                { value: "draft", label: "Draft" },
                { value: "published", label: "Published" },
                { value: "archived", label: "Archived" },
              ],
            },
          ]}
        />

        <GenericCrudManager
          entityKey="promotional_banners"
          title="Promotional Banners & Mentor CTAs"
          subtitle="Configure contextual banners displayed on homepage, notifications, exams, and articles."
          displayColumns={[
            { key: "title", label: "Headline" },
            { key: "placement_context", label: "Context" },
            { key: "primary_cta_label", label: "Primary CTA" },
            { key: "is_active", label: "Active" },
          ]}
          fields={[
            { key: "title", label: "Banner Headline", type: "text", required: true },
            { key: "subtitle", label: "Supporting Text", type: "textarea" },
            {
              key: "placement_context",
              label: "Placement Context",
              type: "select",
              options: [
                { value: "global", label: "Global Fallback" },
                { value: "homepage", label: "Homepage" },
                { value: "notification", label: "Notification Detail" },
                { value: "exam", label: "Exam Detail" },
                { value: "syllabus", label: "Syllabus Pages" },
                { value: "article", label: "Articles" },
                { value: "current_affairs", label: "Current Affairs" },
              ],
            },
            { key: "primary_cta_label", label: "Primary CTA Label", type: "text", required: true },
            { key: "primary_cta_url", label: "Primary CTA Path/URL", type: "text", required: true },
            { key: "secondary_cta_label", label: "Secondary CTA Label", type: "text" },
            { key: "secondary_cta_url", label: "Secondary CTA Path/URL", type: "text" },
            { key: "priority", label: "Priority", type: "number" },
            { key: "is_active", label: "Active", type: "checkbox" },
          ]}
        />
      </div>
    </AdminShell>
  );
}
