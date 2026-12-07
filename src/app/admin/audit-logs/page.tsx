import { requireSuperAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const admin = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: logs } = supabase
    ? await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(150)
    : { data: getPreviewDb().audit_logs as Array<Record<string, unknown>> };

  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
          <p className="text-sm text-slate-500">Immutable record of administrative creates, updates, publishes, exports, and permission changes.</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp (UTC)</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(logs ?? []).length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No audit entries recorded yet.</td></tr>
              ) : (
                (logs ?? []).map((log) => (
                  <tr key={String(log.id)}>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(String(log.created_at)).toISOString()}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-800">{String(log.actor_email ?? "System")}</td>
                    <td className="px-4 py-3 text-xs font-mono text-[#1e3a8a]">{String(log.action)}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{String(log.entity_type)}</td>
                    <td className="px-4 py-3 text-slate-800">{String(log.summary ?? "")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
