import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const admin = await requireAdmin();

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="faqs"
        title="FAQs Management"
        subtitle="Manage verified FAQs for global pages, notifications, exams, articles, and courses."
        displayColumns={[
          { key: "question", label: "Question" },
          { key: "entity_type", label: "Scope" },
          { key: "is_published", label: "Published" },
          { key: "sort_order", label: "Order" },
        ]}
        fields={[
          {
            key: "entity_type",
            label: "Scope",
            type: "select",
            options: [
              { value: "global", label: "Global / General" },
              { value: "notification", label: "Notification" },
              { value: "exam", label: "Exam" },
              { value: "syllabus_topic", label: "Syllabus Topic" },
              { value: "article", label: "Article" },
              { value: "course", label: "Course" },
            ],
          },
          { key: "entity_id", label: "Target Entity UUID (optional for global)", type: "text" },
          { key: "question", label: "Question", type: "text", required: true },
          { key: "answer_html", label: "Verified Answer", type: "richtext", required: true },
          { key: "sort_order", label: "Sort Order", type: "number" },
          { key: "is_published", label: "Published", type: "checkbox" },
        ]}
      />
    </AdminShell>
  );
}
