"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavItem, SiteSettings } from "@/lib/data/public-queries";
import { SearchBar } from "@/components/public/SearchBar";
import { Menu, X, ChevronDown, Search } from "lucide-react";

export function SiteHeader({
  settings,
  navItems,
}: {
  settings: SiteSettings;
  navItems: NavItem[];
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const headerLinks = navItems.filter((item) => item.location === "header");
  const ctaNav = headerLinks.find((item) => item.href === "/contact");
  const navPool = headerLinks.filter((item) => item.href !== "/contact" && item.href !== "/");
  const primaryLinks = navPool.slice(0, 5);
  const overflowLinks = navPool.slice(5);

  return (
    <>
      {settings.global_banner_enabled && settings.global_banner_text && (
        <div className="bg-[#111315] text-slate-300 text-[11px] py-2 px-4 text-center">
          {settings.global_banner_url ? (
            <Link href={settings.global_banner_url} className="hover:text-white underline underline-offset-2 font-medium">
              {settings.global_banner_text}
            </Link>
          ) : (
            <span>{settings.global_banner_text}</span>
          )}
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span
              aria-hidden="true"
              className="h-8 w-8 rounded-xl bg-[#10b981] text-white flex items-center justify-center font-extrabold text-xs tracking-tight"
            >
              HP
            </span>
            <span className="text-[15px] font-extrabold text-slate-900 tracking-tight whitespace-nowrap">
              {settings.site_name}
            </span>
          </Link>

          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-6 min-w-0">
            {primaryLinks.map((item) => {
              const isActive = pathname.startsWith(item.href);

              if (item.href === "/government-jobs") {
                return (
                  <div key={item.id} className="relative group shrink-0">
                    <Link
                      href={item.href}
                      className={`inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap transition ${
                        isActive || pathname.startsWith("/notifications")
                          ? "text-slate-950 font-semibold"
                          : "text-slate-500 hover:text-slate-950"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="rounded-full bg-[#dcfce7] text-[#15803d] px-1.5 py-0.5 text-[10px] font-bold leading-none">
                        Live
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                    </Link>
                    <div className="hidden group-hover:block group-focus-within:block absolute left-0 top-full pt-3 w-56 z-50">
                      <div className="rounded-2xl border border-slate-100 bg-white shadow-xl p-2 space-y-0.5 text-sm">
                        <Link href="/government-jobs" className="block rounded-xl px-3.5 py-2 hover:bg-slate-50 font-medium text-slate-900">
                          All Government Jobs
                        </Link>
                        <Link href="/government-jobs/central" className="block rounded-xl px-3.5 py-2 hover:bg-slate-50 text-slate-600">
                          Central Government
                        </Link>
                        <Link href="/government-jobs/states" className="block rounded-xl px-3.5 py-2 hover:bg-slate-50 text-slate-600">
                          28 States &amp; 8 UTs
                        </Link>
                        <Link href="/notifications" className="block rounded-xl px-3.5 py-2 hover:bg-slate-50 text-slate-600">
                          Latest Notifications
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  target={item.is_external ? "_blank" : undefined}
                  rel={item.is_external ? "noopener noreferrer" : undefined}
                  className={`text-[13px] font-medium whitespace-nowrap shrink-0 transition ${
                    isActive ? "text-slate-950 font-semibold" : "text-slate-500 hover:text-slate-950"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {overflowLinks.length > 0 && (
              <div className="relative group shrink-0">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-slate-500 hover:text-slate-950 whitespace-nowrap cursor-pointer"
                >
                  More <ChevronDown className="h-3.5 w-3.5 opacity-50" />
                </button>
                <div className="hidden group-hover:block group-focus-within:block absolute right-0 top-full pt-3 w-52 z-50">
                  <div className="rounded-2xl border border-slate-100 bg-white shadow-xl p-2 space-y-0.5 text-sm">
                    {overflowLinks.map((extra) => (
                      <Link
                        key={extra.id}
                        href={extra.href}
                        className="block rounded-xl px-3.5 py-2 hover:bg-slate-50 text-slate-700 font-medium"
                      >
                        {extra.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Toggle global search"
              className="h-9 w-9 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              href={ctaNav?.href || "/contact"}
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0"
            >
              {ctaNav?.label || "Free Guidance"}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden h-9 w-9 rounded-full border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Toggle mobile navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-slate-100 bg-white py-4">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
              <SearchBar large placeholder="Search notifications, exams, states, or PYQs..." />
            </div>
          </div>
        )}

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-4">
            <SearchBar placeholder="Search jobs, exams, syllabus..." />
            <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {headerLinks.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
