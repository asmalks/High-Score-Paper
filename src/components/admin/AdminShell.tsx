"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminContext } from "@/lib/auth/rbac";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { BrandMark } from "@/components/public/BrandMark";
import {
  LayoutDashboard,
  Bell,
  Inbox,
  Flag,
  Building2,
  Landmark,
  MapPin,
  GraduationCap,
  BookOpen,
  FileText,
  FolderOpen,
  Newspaper,
  PenTool,
  HelpCircle,
  Image as ImageIcon,
  Home,
  Navigation,
  Megaphone,
  Sparkles,
  CalendarDays,
  Library,
  Mic,
  Send,
  Users,
  Search,
  CornerUpRight,
  Globe,
  Shield,
  Settings,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";

interface NavGroup {
  group: string;
  items: { label: string; href: string; icon: React.ComponentType<{ className?: string }>; superAdminOnly?: boolean }[];
}

const ADMIN_SIDEBAR_GROUPS: NavGroup[] = [
  {
    group: "Overview",
    items: [{ label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    group: "Recruitment & Jobs",
    items: [
      { label: "Content Intake", href: "/admin/intake", icon: Inbox },
      { label: "Notifications", href: "/admin/notifications", icon: Bell },
      { label: "Error Reports", href: "/admin/corrections", icon: Flag },
      { label: "Organisations", href: "/admin/organisations", icon: Building2 },
      { label: "Recruitment Boards", href: "/admin/recruitment-boards", icon: Landmark },
      { label: "States & UTs", href: "/admin/states", icon: MapPin },
      { label: "Official Sources", href: "/admin/official-sources", icon: Globe },
    ],
  },
  {
    group: "Exams & Resources",
    items: [
      { label: "Exams", href: "/admin/exams", icon: GraduationCap },
      { label: "Exam Calendar", href: "/admin/calendar", icon: CalendarDays },
      { label: "Syllabus", href: "/admin/syllabus", icon: BookOpen },
      { label: "GK Library", href: "/admin/gk", icon: Library },
      { label: "Interview Corner", href: "/admin/interview", icon: Mic },
      { label: "Previous Papers", href: "/admin/previous-papers", icon: FileText },
      { label: "Study Materials", href: "/admin/study-materials", icon: FolderOpen },
    ],
  },
  {
    group: "Editorial Content",
    items: [
      { label: "Current Affairs", href: "/admin/current-affairs", icon: Newspaper },
      { label: "Community Channels", href: "/admin/community", icon: Send },
      { label: "Articles & Guides", href: "/admin/articles", icon: PenTool },
      { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
      { label: "Media Library", href: "/admin/media", icon: ImageIcon },
    ],
  },
  {
    group: "Growth & Business",
    items: [
      { label: "Lead Management", href: "/admin/leads", icon: Users },
      { label: "Course Promotions", href: "/admin/promotions", icon: Sparkles },
      { label: "Advertisements", href: "/admin/advertisements", icon: Megaphone },
    ],
  },
  {
    group: "Site & Configuration",
    items: [
      { label: "Homepage Manager", href: "/admin/homepage", icon: Home },
      { label: "Navigation Manager", href: "/admin/navigation", icon: Navigation },
      { label: "SEO Management", href: "/admin/seo", icon: Search },
      { label: "Redirects", href: "/admin/redirects", icon: CornerUpRight },
      { label: "Admin Users", href: "/admin/users", icon: Shield, superAdminOnly: true },
      { label: "Website Settings", href: "/admin/settings", icon: Settings, superAdminOnly: true },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: History, superAdminOnly: true },
    ],
  },
];

export function AdminShell({ admin, children }: { admin: AdminContext; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        await supabase.auth.signOut();
      } else {
        await fetch("/api/admin/preview-session", { method: "DELETE" });
      }
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0f172a] text-slate-200 w-64">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BrandMark inverted className="h-6 w-7 shrink-0" />
          <div>
            <span className="text-sm font-bold tracking-wide text-white block">CMS Console</span>
            <span className="text-xs text-emerald-400 font-medium">
              {admin.role === "super_admin" ? "Super Admin" : "Content Manager"}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {ADMIN_SIDEBAR_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.superAdminOnly || admin.role === "super_admin"
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.group}>
              <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {group.group}
              </div>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        active
                          ? "bg-[#1e3a8a] text-white"
                          : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-1.5">
        <div className="px-3 py-1.5 text-xs text-slate-400 truncate">
          Signed in as <span className="text-slate-200 font-medium">{admin.fullName}</span>
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Public Portal
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950/50 hover:text-red-200 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-100">
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-4 lg:px-8 h-14 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-700">
              Government Exam Portal CMS
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline-block rounded-full bg-slate-100 px-3 py-1 text-slate-700 font-medium">
              {admin.email}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
