"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavItem, SiteSettings } from "@/lib/data/public-queries";
import { SearchBar } from "@/components/public/SearchBar";
import { BrandMark } from "@/components/public/BrandMark";
import { withCmsExtras, isEntryActive, type MenuEntry, type MenuLink } from "@/components/public/nav-config";
import { Menu, X, ChevronDown, Search } from "lucide-react";

function MenuItemLink({ link, onNavigate }: { link: MenuLink; onNavigate?: () => void }) {
  return (
    <Link
      href={link.href}
      onClick={onNavigate}
      target={link.external ? "_blank" : undefined}
      rel={link.external ? "noopener noreferrer" : undefined}
      className="block rounded-xl px-3.5 py-2 hover:bg-slate-50"
    >
      <span className="block text-sm font-medium text-slate-900">{link.label}</span>
      {link.hint && <span className="block text-xs text-slate-500 leading-snug mt-0.5">{link.hint}</span>}
    </Link>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="rounded-full bg-[#dcfce7] text-[#15803d] px-1.5 py-0.5 text-[10px] font-bold leading-none">
      {text}
    </span>
  );
}

function DesktopEntry({ entry, active }: { entry: MenuEntry; active: boolean }) {
  const labelClass = `inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap transition ${
    active ? "text-slate-950 font-semibold" : "font-medium text-slate-500 hover:text-slate-950"
  }`;

  if (!entry.children?.length) {
    return (
      <Link href={entry.href} className={`${labelClass} shrink-0`} aria-current={active ? "page" : undefined}>
        {entry.label}
        {entry.badge && <Badge text={entry.badge} />}
      </Link>
    );
  }

  return <DesktopDropdown entry={entry} labelClass={labelClass} />;
}

/**
 * Opens on hover or keyboard focus. Picking an item (or the parent link, or Escape)
 * closes it: client-side navigation keeps the pointer and focus where they were,
 * so without this the menu stayed open on the new page. It opens again once the
 * pointer leaves and comes back.
 */
function DesktopDropdown({ entry, labelClass }: { entry: MenuEntry; labelClass: string }) {
  const [dismissed, setDismissed] = useState(false);
  const children = entry.children ?? [];
  const wide = children.some((c) => c.hint);

  const dismiss = () => {
    setDismissed(true);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  return (
    <div
      className="relative group shrink-0"
      onMouseLeave={() => setDismissed(false)}
      onFocus={() => setDismissed(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") dismiss();
      }}
    >
      {/* "More" has no page of its own, so it opens the menu instead of navigating. */}
      {entry.id === "more" ? (
        <button type="button" className={`${labelClass} cursor-pointer`} aria-haspopup="true">
          {entry.label}
          <ChevronDown className="h-3.5 w-3.5 opacity-50" />
        </button>
      ) : (
        <Link href={entry.href} className={labelClass} onClick={dismiss}>
          {entry.label}
          {entry.badge && <Badge text={entry.badge} />}
          <ChevronDown className="h-3.5 w-3.5 opacity-50" />
        </Link>
      )}
      <div
        className={`${dismissed ? "hidden" : "hidden group-hover:block group-focus-within:block"} absolute top-full pt-3 z-50 ${
          entry.id === "more" ? "right-0" : "left-0"
        } ${wide ? "w-72" : "w-56"}`}
      >
        <div className="rounded-2xl border border-slate-100 bg-white shadow-xl p-2 space-y-0.5">
          {children.map((child) => (
            <MenuItemLink key={child.label} link={child} onNavigate={dismiss} />
          ))}
        </div>
      </div>
    </div>
  );
}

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

  const { menu, cta } = withCmsExtras(navItems.filter((item) => item.location === "header"));

  // Close the drawer and search after navigating.
  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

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
            <BrandMark className="h-6 w-7 shrink-0" />
            <span className="text-[15px] font-extrabold text-slate-900 tracking-tight whitespace-nowrap">
              {settings.site_name}
            </span>
          </Link>

          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-6 min-w-0">
            {menu.map((entry) => (
              <DesktopEntry key={entry.id} entry={entry} active={isEntryActive(entry, pathname)} />
            ))}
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
              href={cta.href}
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0"
            >
              {cta.label}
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
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
            <SearchBar placeholder="Search jobs, exams, syllabus..." />
            <nav aria-label="Mobile Navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
              {menu.map((entry) =>
                entry.children?.length ? (
                  <div key={entry.id}>
                    <p className="px-3.5 pb-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">{entry.label}</p>
                    {entry.children.map((child) => (
                      <MenuItemLink key={child.label} link={child} onNavigate={() => setMobileOpen(false)} />
                    ))}
                  </div>
                ) : (
                  <Link
                    key={entry.id}
                    href={entry.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3 text-sm font-semibold text-slate-900 sm:col-span-2"
                  >
                    {entry.label}
                    {entry.hint && <span className="text-xs font-medium text-slate-500 text-right">{entry.hint}</span>}
                  </Link>
                ),
              )}
              <Link
                href={cta.href}
                onClick={() => setMobileOpen(false)}
                className="sm:col-span-2 inline-flex items-center justify-center rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-sm font-semibold transition"
              >
                {cta.label}
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
