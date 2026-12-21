import Link from "next/link";

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  basePath,
  query = {},
}: {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  basePath: string;
  /** Other query parameters (filters, sort) to keep on every page link. */
  query?: Record<string, string | undefined>;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const hrefFor = (page: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) params.set(k, v);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const linkCls =
    "rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition";

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-6">
      {currentPage > 1 && (
        <Link href={hrefFor(currentPage - 1)} rel="prev" className={linkCls}>
          ← Previous
        </Link>
      )}
      <span className="text-xs font-medium text-slate-500 px-2 tabular-nums" aria-current="page">
        Page {Math.min(currentPage, totalPages)} of {totalPages}
      </span>
      {currentPage < totalPages && (
        <Link href={hrefFor(currentPage + 1)} rel="next" className={linkCls}>
          Next →
        </Link>
      )}
    </nav>
  );
}
