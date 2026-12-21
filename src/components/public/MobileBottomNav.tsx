"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Briefcase, BookOpen, FileText, MessageCircle } from "lucide-react";
import { MAIN_MENU, isEntryActive } from "@/components/public/nav-config";

const entry = (id: string) => MAIN_MENU.find((e) => e.id === id)!;

export function MobileBottomNav() {
  const pathname = usePathname();

  // The four things candidates come for most, plus the guidance call-to-action.
  // Everything else (calendar, GK, current affairs…) is one tap away in the menu.
  const items = [
    { href: "/", label: "Home", icon: Home, match: pathname === "/" },
    { href: "/government-jobs", label: "Jobs", icon: Briefcase, match: isEntryActive(entry("jobs"), pathname) },
    { href: "/exams", label: "Exams", icon: BookOpen, match: isEntryActive(entry("exams"), pathname) },
    { href: "/previous-papers", label: "Papers", icon: FileText, match: isEntryActive(entry("papers"), pathname) },
    { href: "/contact", label: "Guidance", icon: MessageCircle, match: pathname.startsWith("/contact") },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold transition ${
              item.match ? "text-[#059669]" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
