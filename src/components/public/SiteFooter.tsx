import Link from "next/link";
import type { NavItem, SiteSettings } from "@/lib/data/public-queries";
import { BrandMark } from "@/components/public/BrandMark";

export function SiteFooter({
  settings,
  navItems,
}: {
  settings: SiteSettings;
  navItems: NavItem[];
}) {
  const primary = navItems.filter((n) => n.location === "footer_primary");
  const legal = navItems.filter((n) => n.location === "footer_legal");
  const categories = navItems.filter((n) => n.location === "footer_categories");

  return (
    <footer className="bg-white text-slate-600 border-t border-slate-100 mt-12 pb-16 lg:pb-0">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-5 w-6 shrink-0" />
            <span className="text-base font-extrabold text-slate-900 tracking-tight">
              {settings.site_name}
            </span>
          </div>
          {settings.contact_email && (
            <p className="text-xs text-slate-500">{settings.contact_email}</p>
          )}
          <p className="text-xs leading-relaxed text-slate-400 max-w-xs">
            Independent exam &amp; recruitment knowledge portal. Always verify rules on official portals.
          </p>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-900 mb-3.5">Categories</h3>
          <ul className="space-y-2 text-xs text-slate-500">
            {categories.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="hover:text-slate-900 transition">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-900 mb-3.5">Platform</h3>
          <ul className="space-y-2 text-xs text-slate-500">
            {primary.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="hover:text-slate-900 transition">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-900 mb-3.5">Legal</h3>
          <ul className="space-y-2 text-xs text-slate-500">
            {legal.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="hover:text-slate-900 transition">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-xs font-bold text-slate-900">Get Started</h3>
          <div className="flex flex-col gap-2">
            <Link
              href="/notifications"
              className="rounded-full bg-[#111315] hover:bg-[#10b981] text-white text-center px-4 py-2 text-xs font-semibold transition"
            >
              Browse Jobs
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-slate-200 hover:border-slate-300 text-slate-700 text-center px-4 py-2 text-xs font-semibold transition"
            >
              Free Guidance
            </Link>
          </div>
          <ul className="space-y-2 pt-2 text-xs text-slate-500">
            <li>
              <Link href="/exam-calendar" className="hover:text-slate-900 transition">
                Exam calendar
              </Link>
            </li>
            <li>
              <Link href="/gk" className="hover:text-slate-900 transition">
                GK library
              </Link>
            </li>
            <li>
              <Link href="/interview-corner" className="hover:text-slate-900 transition">
                Interview Corner
              </Link>
            </li>
            <li>
              <Link href="/community" className="hover:text-slate-900 transition">
                Telegram and WhatsApp groups
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-5 px-4 text-center text-[11px] text-slate-400">
        © {new Date().getFullYear()} {settings.site_name}. All rights reserved.
      </div>
    </footer>
  );
}
