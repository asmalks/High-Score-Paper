import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { NotificationWizard } from "@/components/admin/NotificationWizard";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

export const dynamic = "force-dynamic";

export default async function EditNotificationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    const db = getPreviewDb();
    const notification = db.notifications.find((n) => n.id === id);
    if (!notification) notFound();
    const taxonomies = await getAdminTaxonomies();
    const quals = db.notification_qualifications.filter((q) => q.notification_id === id).map((q) => String(q.qualification_id));
    const examLink = db.exam_notifications.find((e) => e.notification_id === id);
    const vacancies = db.notification_vacancies.filter((v) => v.notification_id === id);
    const dates = db.notification_dates.filter((d) => d.notification_id === id);
    const fees = db.notification_fees.filter((f) => f.notification_id === id);
    const eligibility = db.notification_eligibility.filter((e) => e.notification_id === id);
    const documents = db.notification_documents.filter((d) => d.notification_id === id);

    return (
      <AdminShell admin={admin}>
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Notification</h1>
            <p className="text-sm text-slate-500">{String(notification.title)}</p>
          </div>
          <NotificationWizard
            mode="edit"
            initialData={notification}
            initialQualifications={quals}
            initialExamId={examLink ? String(examLink.exam_id) : null}
            initialVacancies={vacancies.map((v) => ({
              post_name: String(v.post_name ?? ""),
              category_name: String(v.category_name ?? "Total"),
              vacancy_count: (v.vacancy_count as string | number | undefined) ?? "",
              pay_level: String(v.pay_level ?? ""),
            }))}
            initialDates={dates.map((d) => ({
              event_type: String(d.event_type ?? "other"),
              event_label: String(d.event_label ?? ""),
              exact_date: String(d.exact_date ?? ""),
              date_precision: String(d.date_precision ?? "exact"),
              display_text: String(d.display_text ?? ""),
            }))}
            initialFees={fees.map((f) => ({
              applicant_category: String(f.applicant_category ?? ""),
              fee_display_text: String(f.fee_display_text ?? ""),
              exemption_note: String(f.exemption_note ?? ""),
            }))}
            initialEligibility={eligibility.map((e) => ({
              post_name: String(e.post_name ?? ""),
              educational_qualification: String(e.educational_qualification ?? ""),
              official_wording: String(e.official_wording ?? ""),
              simplified_explanation: String(e.simplified_explanation ?? ""),
            }))}
            initialDocuments={documents.map((d) => ({
              document_type: String(d.document_type ?? "official_pdf"),
              title: String(d.title ?? ""),
              language_label: String(d.language_label ?? "English"),
              external_url: String(d.external_url ?? ""),
            }))}
            canPublish={admin.role === "super_admin" || admin.permissions.can_publish}
            taxonomies={taxonomies}
          />
        </div>
      </AdminShell>
    );
  }

  const [
    { data: notification },
    { data: quals },
    { data: examLinks },
    { data: vacancies },
    { data: dates },
    { data: fees },
    { data: eligibility },
    { data: documents },
    taxonomies,
  ] = await Promise.all([
    supabase.from("notifications").select("*").eq("id", id).maybeSingle(),
    supabase.from("notification_qualifications").select("qualification_id").eq("notification_id", id),
    supabase.from("exam_notifications").select("exam_id").eq("notification_id", id),
    supabase.from("notification_vacancies").select("*").eq("notification_id", id).order("sort_order"),
    supabase.from("notification_dates").select("*").eq("notification_id", id).order("sort_order"),
    supabase.from("notification_fees").select("*").eq("notification_id", id).order("sort_order"),
    supabase.from("notification_eligibility").select("*").eq("notification_id", id).order("sort_order"),
    supabase.from("notification_documents").select("*").eq("notification_id", id).order("sort_order"),
    getAdminTaxonomies(),
  ]);

  if (!notification) notFound();

  return (
    <AdminShell admin={admin}>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Edit Notification</h1>
          <p className="text-sm text-slate-500">{notification.title}</p>
        </div>
        <NotificationWizard
          mode="edit"
          initialData={notification}
          initialQualifications={(quals ?? []).map((q) => q.qualification_id)}
          initialExamId={examLinks?.[0]?.exam_id ?? null}
          initialVacancies={(vacancies ?? []).map((v) => ({
            post_name: v.post_name ?? "",
            category_name: v.category_name ?? "Total",
            vacancy_count: v.vacancy_count ?? "",
            pay_level: v.pay_level ?? "",
          }))}
          initialDates={(dates ?? []).map((d) => ({
            event_type: d.event_type ?? "other",
            event_label: d.event_label ?? "",
            exact_date: d.exact_date ?? "",
            date_precision: d.date_precision ?? "exact",
            display_text: d.display_text ?? "",
          }))}
          initialFees={(fees ?? []).map((f) => ({
            applicant_category: f.applicant_category ?? "",
            fee_display_text: f.fee_display_text ?? "",
            exemption_note: f.exemption_note ?? "",
          }))}
          initialEligibility={(eligibility ?? []).map((e) => ({
            post_name: e.post_name ?? "",
            educational_qualification: e.educational_qualification ?? "",
            official_wording: e.official_wording ?? "",
            simplified_explanation: e.simplified_explanation ?? "",
          }))}
          initialDocuments={(documents ?? []).map((d) => ({
            document_type: d.document_type ?? "official_pdf",
            title: d.title ?? "",
            language_label: d.language_label ?? "English",
            external_url: d.external_url ?? "",
          }))}
          canPublish={admin.role === "super_admin" || admin.permissions.can_publish}
          taxonomies={taxonomies}
        />
      </div>
    </AdminShell>
  );
}
