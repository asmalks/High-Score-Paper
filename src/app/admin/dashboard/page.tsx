import Link from "next/link";
import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import {
  Bell,
  GraduationCap,
  BookOpen,
  FileText,
  FolderOpen,
  PenTool,
  Newspaper,
  Home,
  Plus,
  Users,
  Clock,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  let stats = {
    publishedNotifications: 0,
    activeNotifications: 0,
    closedNotifications: 0,
    draftNotifications: 0,
    pendingReview: 0,
    exams: 0,
    syllabuses: 0,
    articles: 0,
    currentAffairs: 0,
    resources: 0,
  };
  let recentLeads: Array<Record<string, unknown>> = [];
  let recentLogs: Array<Record<string, unknown>> = [];

  if (!supabase) {
    const db = getPreviewDb();
    stats = {
      publishedNotifications: db.notifications.filter((n) => n.publication_status === "published").length,
      activeNotifications: db.notifications.filter((n) => n.publication_status === "published" && n.lifecycle_status === "application_open").length,
      closedNotifications: db.notifications.filter((n) => n.publication_status === "published" && n.lifecycle_status === "application_closed").length,
      draftNotifications: db.notifications.filter((n) => n.publication_status === "draft").length,
      pendingReview: db.notifications.filter((n) => n.publication_status === "under_review").length,
      exams: db.exams.length,
      syllabuses: db.syllabuses.length,
      articles: db.articles.filter((a) => a.publication_status === "published").length,
      currentAffairs: db.current_affairs.filter((c) => c.publication_status === "published").length,
      resources: db.study_materials.length,
    };
    recentLeads = db.leads.slice(0, 5);
    recentLogs = admin.role === "super_admin" ? db.audit_logs.slice(0, 6) : [];
  } else {
    const [
      pubNotif,
      activeNotif,
      closedNotif,
      draftNotif,
      reviewNotif,
      examsCount,
      syllabiCount,
      articlesCount,
      caCount,
      matCount,
      leadsRes,
      logsRes,
    ] = await Promise.all([
      supabase.from("notifications").select("id", { count: "exact", head: true }).eq("publication_status", "published"),
      supabase.from("notifications").select("id", { count: "exact", head: true }).eq("publication_status", "published").eq("lifecycle_status", "application_open"),
      supabase.from("notifications").select("id", { count: "exact", head: true }).eq("publication_status", "published").eq("lifecycle_status", "application_closed"),
      supabase.from("notifications").select("id", { count: "exact", head: true }).eq("publication_status", "draft"),
      supabase.from("notifications").select("id", { count: "exact", head: true }).eq("publication_status", "under_review"),
      supabase.from("exams").select("id", { count: "exact", head: true }),
      supabase.from("syllabuses").select("id", { count: "exact", head: true }),
      supabase.from("articles").select("id", { count: "exact", head: true }).eq("publication_status", "published"),
      supabase.from("current_affairs").select("id", { count: "exact", head: true }).eq("publication_status", "published"),
      supabase.from("study_materials").select("id", { count: "exact", head: true }),
      supabase.from("leads").select("id, name, target_exam_text, follow_up_status, created_at").order("created_at", { ascending: false }).limit(5),
      admin.role === "super_admin"
        ? supabase.from("audit_logs").select("id, actor_email, action, entity_type, summary, created_at").order("created_at", { ascending: false }).limit(6)
        : Promise.resolve({ data: [] }),
    ]);

    stats = {
      publishedNotifications: pubNotif.count ?? 0,
      activeNotifications: activeNotif.count ?? 0,
      closedNotifications: closedNotif.count ?? 0,
      draftNotifications: draftNotif.count ?? 0,
      pendingReview: reviewNotif.count ?? 0,
      exams: examsCount.count ?? 0,
      syllabuses: syllabiCount.count ?? 0,
      articles: articlesCount.count ?? 0,
      currentAffairs: caCount.count ?? 0,
      resources: matCount.count ?? 0,
    };
    recentLeads = (leadsRes.data ?? []) as Array<Record<string, unknown>>;
    recentLogs = (logsRes.data ?? []) as Array<Record<string, unknown>>;
  }

  const statCards = [
    { label: "Published Notifications", value: stats.publishedNotifications, icon: Bell, tone: "text-blue-700 bg-blue-50" },
    { label: "Active Applications", value: stats.activeNotifications, icon: Bell, tone: "text-emerald-700 bg-emerald-50" },
    { label: "Recently Closed", value: stats.closedNotifications, icon: Clock, tone: "text-amber-700 bg-amber-50" },
    { label: "Drafts / Pending Review", value: `${stats.draftNotifications} / ${stats.pendingReview}`, icon: FileText, tone: "text-slate-700 bg-slate-100" },
    { label: "Total Exams", value: stats.exams, icon: GraduationCap, tone: "text-indigo-700 bg-indigo-50" },
    { label: "Syllabus Records", value: stats.syllabuses, icon: BookOpen, tone: "text-purple-700 bg-purple-50" },
    { label: "Published Articles", value: stats.articles, icon: PenTool, tone: "text-teal-700 bg-teal-50" },
    { label: "Current Affairs", value: stats.currentAffairs, icon: Newspaper, tone: "text-rose-700 bg-rose-50" },
    { label: "Study Resources", value: stats.resources, icon: FolderOpen, tone: "text-cyan-700 bg-cyan-50" },
  ];

  const quickActions = [
    { label: "Add Notification", href: "/admin/notifications/new", icon: Bell },
    { label: "Add Exam", href: "/admin/exams/new", icon: GraduationCap },
    { label: "Add Syllabus", href: "/admin/syllabus", icon: BookOpen },
    { label: "Add PYQ", href: "/admin/previous-papers", icon: FileText },
    { label: "Add Study Material", href: "/admin/study-materials", icon: FolderOpen },
    { label: "Write Article", href: "/admin/articles", icon: PenTool },
    { label: "Add Current Affairs", href: "/admin/current-affairs", icon: Newspaper },
    { label: "Manage Homepage", href: "/admin/homepage", icon: Home },
  ];

  return (
    <AdminShell admin={admin}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CMS Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Welcome back, {admin.fullName}. Manage verified notifications, examinations, educational resources, and leads.
          </p>
        </div>

        {/* Quick Actions (PRD §16.2) */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <Link
                  key={qa.label}
                  href={qa.href}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 hover:border-[#1e3a8a] hover:text-[#1e3a8a] transition shadow-2xs"
                >
                  <Plus className="h-4 w-4 text-[#059669] shrink-0" />
                  <Icon className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{qa.label}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Summary Metrics */}
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">Platform Metrics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-medium text-slate-500">{card.label}</div>
                    <div className="text-2xl font-bold text-slate-900 mt-1">{card.value}</div>
                  </div>
                  <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${card.tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Leads */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Users className="h-4 w-4 text-[#1e3a8a]" />
                Recent Lead Submissions
              </h2>
              <Link href="/admin/leads" className="text-xs font-medium text-[#1e3a8a] hover:underline">
                View All Leads
              </Link>
            </div>
            {recentLeads.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No lead submissions recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentLeads.map((lead) => (
                  <div key={String(lead.id)} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-slate-900">{String(lead.name)}</div>
                      <div className="text-xs text-slate-500">{String(lead.target_exam_text)}</div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 capitalize">
                      {String(lead.follow_up_status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Admin Activity */}
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#059669]" />
                Recent Admin Activity
              </h2>
              {admin.role === "super_admin" && (
                <Link href="/admin/audit-logs" className="text-xs font-medium text-[#1e3a8a] hover:underline">
                  Audit Logs
                </Link>
              )}
            </div>
            {recentLogs.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                {admin.role === "super_admin"
                  ? "No audit events recorded yet."
                  : "Audit log history is restricted to Super Admins."}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentLogs.map((log) => (
                  <div key={String(log.id)} className="py-2.5 text-sm">
                    <div className="font-medium text-slate-800">{String(log.summary)}</div>
                    <div className="text-xs text-slate-500">
                      {String(log.actor_email ?? "System")} • {new Date(String(log.created_at)).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
