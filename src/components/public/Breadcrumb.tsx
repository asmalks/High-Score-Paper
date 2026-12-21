import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buildJsonLdBreadcrumb } from "@/lib/seo/metadata";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

/**
 * Breadcrumb structured data, plus an optional visible trail.
 * Pages that lay the trail out themselves pass `visible` where it should appear.
 * The trail only shows from two levels down: "Home › Exams" on the Exams page
 * repeats the heading and the highlighted menu item.
 */
export function Breadcrumb({ items, visible = false }: { items: BreadcrumbItem[]; visible?: boolean }) {
  const jsonLd = buildJsonLdBreadcrumb(items);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {visible && items.length > 2 && (
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-slate-500">
            {items.map((item, idx) => {
              const last = idx === items.length - 1;
              return (
                <li key={item.path} className="inline-flex items-center gap-1 min-w-0">
                  {last ? (
                    <span aria-current="page" className="truncate max-w-[16rem] sm:max-w-md text-slate-700 font-medium">
                      {item.name}
                    </span>
                  ) : (
                    <>
                      <Link href={item.path} className="hover:text-[#059669] transition">
                        {item.name}
                      </Link>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </>
  );
}
