import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminCommunityPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="community_channels"
        title="Community Channels"
        subtitle="Our own Telegram, WhatsApp, YouTube and Instagram links. Links are shown only if they point to that platform's own site (t.me, chat.whatsapp.com, whatsapp.com/channel, youtube.com, instagram.com). State groups show on that state's notifications and GK pages."
        displayColumns={[
          { key: "name", label: "Name" },
          { key: "platform", label: "Platform" },
          { key: "audience", label: "Audience" },
          { key: "is_active", label: "Active" },
        ]}
        fields={[
          { key: "name", label: "Name (e.g. Kerala PSC Updates)", type: "text", required: true },
          {
            key: "platform",
            label: "Platform",
            type: "select",
            required: true,
            options: [
              { value: "telegram", label: "Telegram" },
              { value: "whatsapp", label: "WhatsApp (group or channel)" },
              { value: "youtube", label: "YouTube" },
              { value: "instagram", label: "Instagram" },
              { value: "other", label: "Other" },
            ],
          },
          { key: "url", label: "Invite or channel link (https://…)", type: "url", required: true },
          {
            key: "audience",
            label: "Who it's for",
            type: "select",
            options: [
              { value: "all_india", label: "Everyone (all India)" },
              { value: "central", label: "Central government exams" },
              { value: "state", label: "One state" },
              { value: "ut", label: "One union territory" },
              { value: "category", label: "One job category (e.g. Banking)" },
            ],
          },
          {
            key: "state_id",
            label: "State (if one state)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.states.map((s) => ({ value: s.id, label: s.name }))],
          },
          {
            key: "ut_id",
            label: "Union territory (if one UT)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.uts.map((u) => ({ value: u.id, label: u.name }))],
          },
          {
            key: "job_category_id",
            label: "Job category (if one category)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.jobCategories.map((c) => ({ value: c.id, label: c.name }))],
          },
          { key: "posts_what", label: "What we post (e.g. Notifications and last dates)", type: "text" },
          { key: "language", label: "Language (e.g. Malayalam, English)", type: "text" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "sort_order", label: "Order", type: "number" },
          { key: "is_active", label: "Show on the site", type: "checkbox" },
        ]}
      />
    </AdminShell>
  );
}
