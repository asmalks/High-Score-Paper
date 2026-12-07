import { Breadcrumb, type BreadcrumbItem } from "@/components/public/Breadcrumb";

export function PageHeroHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string | null;
  breadcrumbs: BreadcrumbItem[];
  children?: React.ReactNode;
}) {
  return (
    <section className="bg-white border-b border-slate-100 py-10 sm:py-12">
      <Breadcrumb items={breadcrumbs} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="space-y-2.5 max-w-3xl">
          <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            {eyebrow}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-tight">
            {title}
          </h1>
          {description && (
            <p className="text-sm sm:text-base text-slate-500 leading-relaxed">{description}</p>
          )}
        </div>
        {children && <div className="pt-2">{children}</div>}
      </div>
    </section>
  );
}
