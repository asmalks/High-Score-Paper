import Link from "next/link";

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  basePath,
}: {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  basePath: string;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalPages <= 1) return null;

  const sep = basePath.includes("?") ? "&" : "?";

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-6">
      {currentPage > 1 && (
        <Link
          href={`${basePath}${sep}page=${currentPage - 1}`}
          className="rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
        >
          ← Previous
        </Link>
      )}
      <span className="text-xs font-medium text-slate-500 px-2 tabular-nums">
        Page {currentPage} of {totalPages}
      </span>
      {currentPage < totalPages && (
        <Link
          href={`${basePath}${sep}page=${currentPage + 1}`}
          className="rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
        >
          Next →
        </Link>
      )}
    </nav>
  );
}
