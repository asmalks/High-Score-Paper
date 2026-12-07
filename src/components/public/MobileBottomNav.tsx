"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Briefcase, BookOpen, Bell } from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();

  const items = [
    { href: "/", label: "Home", icon: Home, match: pathname === "/" },
    {
      href: "/government-jobs",
      label: "Jobs",
      icon: Briefcase,
      match: pathname.startsWith("/government-jobs") || pathname.startsWith("/notifications"),
    },
    {
      href: "/exams",
      label: "Syllabus",
      icon: BookOpen,
      match: pathname.startsWith("/exams") || pathname.startsWith("/previous-papers"),
    },
    {
      href: "/contact",
      label: "Guidance",
      icon: Bell,
      match: pathname.startsWith("/contact"),
    },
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
