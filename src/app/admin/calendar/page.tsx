import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="calendar_events"
        title="Exam Calendar Dates"
        subtitle="Dates from official annual calendars (UPSC, SSC, Kerala PSC programme and others) that have no notification yet. Notification dates appear on the calendar on their own, so don't repeat them here."
        displayColumns={[
          { key: "title", label: "Title" },
          { key: "event_type", label: "Type" },
          { key: "event_date", label: "Date" },
          { key: "jurisdiction_level", label: "Level" },
          { key: "publication_status", label: "Status" },
        ]}
        fields={[
          { key: "title", label: "Title (e.g. UPSC Civil Services Prelims 2027)", type: "text", required: true },
          {
            key: "event_type",
            label: "What happens on this date",
            type: "select",
            required: true,
            options: [
              { value: "examination", label: "Exam" },
              { value: "notification_release", label: "Notification out" },
              { value: "application_opening", label: "Applications open" },
              { value: "application_closing", label: "Last date to apply" },
              { value: "admit_card", label: "Admit card" },
              { value: "result", label: "Result" },
              { value: "other", label: "Other" },
            ],
          },
          { key: "event_date", label: "Date", type: "date", required: true },
          { key: "end_date", label: "Last day (if it runs over several days)", type: "date" },
          {
            key: "date_precision",
            label: "Is the date confirmed?",
            type: "select",
            options: [
              { value: "exact", label: "Confirmed date" },
              { value: "tentative", label: "Tentative (shown as tentative)" },
            ],
          },
          {
            key: "jurisdiction_level",
            label: "Level",
            type: "select",
            options: [
              { value: "central", label: "Central" },
              { value: "state", label: "State" },
              { value: "ut", label: "Union Territory" },
            ],
          },
          {
            key: "state_id",
            label: "State (if State)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.states.map((s) => ({ value: s.id, label: s.name }))],
          },
          {
            key: "ut_id",
            label: "Union Territory (if UT)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.uts.map((u) => ({ value: u.id, label: u.name }))],
          },
          {
            key: "job_category_id",
            label: "Job category (for the calendar filter)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.jobCategories.map((c) => ({ value: c.id, label: c.name }))],
          },
          {
            key: "exam_id",
            label: "Exam profile to link to",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.exams.map((e) => ({ value: e.id, label: e.title }))],
          },
          { key: "source_name", label: "Source (e.g. UPSC Annual Calendar 2027)", type: "text" },
          { key: "source_url", label: "Official source link", type: "url" },
          { key: "note", label: "Note shown under the date", type: "textarea" },
          {
            key: "publication_status",
            label: "Publication Status",
            type: "select",
            options: [
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
              { value: "archived", label: "Archived" },
            ],
          },
        ]}
      />
    </AdminShell>
  );
}
