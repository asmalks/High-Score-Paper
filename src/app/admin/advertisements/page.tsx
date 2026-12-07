import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

export const dynamic = "force-dynamic";

export default async function AdminAdvertisementsPage() {
  const admin = await requireAdmin("can_manage_ads");
  const supabase = await createSupabaseServerClient();

  const [placementsRes, mediaRes] = supabase
    ? await Promise.all([
        supabase.from("advertisement_placements").select("id, name").order("name"),
        supabase.from("media_assets").select("id, file_name").eq("bucket", "public-media").order("created_at", { ascending: false }),
      ])
    : [
        { data: getPreviewDb().advertisement_placements.map((p) => ({ id: String(p.id), name: String(p.name) })) },
        { data: getPreviewDb().media_assets.map((m) => ({ id: String(m.id), file_name: String(m.file_name) })) },
      ];

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="advertisements"
          title="Advertisement Campaigns"
          subtitle="Manage non-intrusive, clearly labelled advertisements and sponsored placements."
          displayColumns={[
            { key: "campaign_name", label: "Campaign" },
            { key: "ad_title", label: "Ad Title" },
            { key: "device_visibility", label: "Device" },
            { key: "is_active", label: "Active" },
          ]}
          fields={[
            {
              key: "placement_id",
              label: "Placement Slot",
              type: "select",
              required: true,
              options: (placementsRes.data ?? []).map((p) => ({ value: p.id, label: p.name })),
            },
            { key: "campaign_name", label: "Campaign Name", type: "text", required: true },
            { key: "campaign_identifier", label: "Campaign Identifier", type: "text" },
            { key: "ad_title", label: "Ad Title", type: "text", required: true },
            { key: "description", label: "Description", type: "textarea" },
            {
              key: "desktop_media_id",
              label: "Desktop Creative",
              type: "select",
              options: [{ value: "", label: "— Text / None —" }, ...(mediaRes.data ?? []).map((m) => ({ value: m.id, label: m.file_name }))],
            },
            {
              key: "mobile_media_id",
              label: "Mobile Creative",
              type: "select",
              options: [{ value: "", label: "— Same as Desktop —" }, ...(mediaRes.data ?? []).map((m) => ({ value: m.id, label: m.file_name }))],
            },
            { key: "destination_url", label: "Destination URL", type: "url", required: true },
            { key: "sponsor_label", label: "Sponsor Label (e.g., Sponsored)", type: "text" },
            {
              key: "device_visibility",
              label: "Device Visibility",
              type: "select",
              options: [
                { value: "all", label: "All Devices" },
                { value: "desktop", label: "Desktop Only" },
                { value: "mobile", label: "Mobile Only" },
              ],
            },
            { key: "start_date", label: "Start Date", type: "date" },
            { key: "end_date", label: "End Date", type: "date" },
            { key: "priority", label: "Priority", type: "number" },
            { key: "is_sponsored", label: "Mark as Sponsored", type: "checkbox" },
            { key: "is_active", label: "Active", type: "checkbox" },
          ]}
        />

        <GenericCrudManager
          entityKey="advertisement_placements"
          title="Advertisement Placement Slots"
          subtitle="Enable or disable individual ad placement slots sitewide."
          allowCreate={false}
          allowDelete={false}
          displayColumns={[
            { key: "slot_key", label: "Slot Key" },
            { key: "name", label: "Name" },
            { key: "is_enabled", label: "Enabled" },
          ]}
          fields={[
            { key: "name", label: "Slot Name", type: "text", required: true },
            { key: "description", label: "Description", type: "textarea" },
            { key: "is_enabled", label: "Enabled", type: "checkbox" },
          ]}
        />
      </div>
    </AdminShell>
  );
}
