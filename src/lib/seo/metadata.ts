import type { Metadata } from "next";
import { publicEnv } from "@/lib/env";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isSafeExternalUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function buildCanonicalUrl(path: string, customCanonical?: string | null): string {
  if (customCanonical && isSafeExternalUrl(customCanonical)) {
    return customCanonical;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${publicEnv.siteUrl}${normalized === "/" ? "" : normalized}`;
}

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  robotsDirective?: string | null;
  noIndex?: boolean;
  siteName?: string;
}): Metadata {
  const siteName = params.siteName || "High Score Paper";
  const resolvedTitle = params.seoTitle?.trim() || params.title;
  const resolvedDescription = (params.metaDescription?.trim() || params.description).slice(0, 160);
  const canonical = buildCanonicalUrl(params.path, params.canonicalUrl);
  const robotsValue = params.noIndex
    ? "noindex,follow"
    : params.robotsDirective?.trim() || "index,follow";

  const shouldIndex = !robotsValue.includes("noindex");
  const shouldFollow = !robotsValue.includes("nofollow");

  return {
    // Absolute, so the root layout's "%s | site" template doesn't add the name a second time.
    title: { absolute: resolvedTitle.includes(siteName) ? resolvedTitle : `${resolvedTitle} | ${siteName}` },
    description: resolvedDescription,
    alternates: {
      canonical,
    },
    robots: {
      index: shouldIndex,
      follow: shouldFollow,
      googleBot: {
        index: shouldIndex,
        follow: shouldFollow,
      },
    },
    openGraph: {
      title: params.ogTitle?.trim() || resolvedTitle,
      description: params.ogDescription?.trim() || resolvedDescription,
      url: canonical,
      siteName,
      type: "website",
      ...(params.ogImage ? { images: [{ url: params.ogImage }] } : {}),
    },
    twitter: {
      card: params.ogImage ? "summary_large_image" : "summary",
      title: params.ogTitle?.trim() || resolvedTitle,
      description: params.ogDescription?.trim() || resolvedDescription,
      ...(params.ogImage ? { images: [params.ogImage] } : {}),
    },
  };
}

export function buildJsonLdOrganization(siteName: string, description: string, logoUrl?: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: publicEnv.siteUrl,
    description,
    ...(logoUrl ? { logo: logoUrl } : {}),
  };
}

export function buildJsonLdWebSite(siteName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: publicEnv.siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${publicEnv.siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildJsonLdBreadcrumb(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildJsonLdArticle(params: {
  type?: "Article" | "NewsArticle";
  headline: string;
  description: string;
  path: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  authorName?: string | null;
  imageUrl?: string | null;
  siteName?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": params.type ?? "Article",
    headline: params.headline,
    description: params.description,
    mainEntityOfPage: buildCanonicalUrl(params.path),
    ...(params.publishedAt ? { datePublished: params.publishedAt } : {}),
    ...(params.updatedAt ? { dateModified: params.updatedAt } : {}),
    ...(params.authorName
      ? {
          author: {
            "@type": "Person",
            name: params.authorName,
          },
        }
      : {}),
    publisher: {
      "@type": "Organization",
      name: params.siteName ?? "High Score Paper",
    },
    ...(params.imageUrl ? { image: [params.imageUrl] } : {}),
  };
}

export function buildJsonLdCourse(params: {
  name: string;
  description: string;
  providerName: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: params.name,
    description: params.description,
    url: buildCanonicalUrl(params.path),
    provider: {
      "@type": "Organization",
      name: params.providerName,
      sameAs: publicEnv.siteUrl,
    },
  };
}
