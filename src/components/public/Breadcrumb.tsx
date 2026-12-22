import { buildJsonLdBreadcrumb } from "@/lib/seo/metadata";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

/**
 * Breadcrumb structured data for search engines only. No visible "Home › …" trail:
 * the main menu and the page heading already tell visitors where they are.
 */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const jsonLd = buildJsonLdBreadcrumb(items);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
}
