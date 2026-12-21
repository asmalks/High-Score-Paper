import { Breadcrumb, type BreadcrumbItem } from "@/components/public/Breadcrumb";

export function PageHeroHeader({
  title,
  description,
  breadcrumbs,
  children,
}: {
  title: string;
  description?: string | null;
  breadcrumbs: BreadcrumbItem[];
  children?: React.ReactNode;
}) {
  return (
    <section className="bg-white border-b border-slate-100 py-10 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <Breadcrumb items={breadcrumbs} visible />
        <div className="space-y-2.5 max-w-3xl">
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
