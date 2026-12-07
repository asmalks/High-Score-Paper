import { buildJsonLdBreadcrumb } from "@/lib/seo/metadata";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const jsonLd = buildJsonLdBreadcrumb(items);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
