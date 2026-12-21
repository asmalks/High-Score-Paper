import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { INDIA_STATES, INDIA_UNION_TERRITORIES, DEFAULT_QUALIFICATIONS } from "@/lib/constants/india-geography";
import { EXAM_CATEGORY_GUIDES } from "@/lib/content/exam-category-guides";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicEnv.siteUrl;
  const now = new Date();

  const staticPaths = [
    "",
    "/government-jobs",
    "/government-jobs/central",
    "/government-jobs/states",
    "/notifications",
    "/exams",
    "/exams/compare",
    "/exam-calendar",
    "/gk",
    "/gk/india",
    "/interview-corner",
    "/community",
    "/previous-papers",
    "/current-affairs",
    "/current-affairs/daily",
    "/articles",
    "/courses",
    "/contact",
    "/about",
    "/privacy-policy",
    "/terms-and-conditions",
    "/disclaimer",
    "/editorial-policy",
    "/correction-policy",
    "/official-sources",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: p === "" || p === "/notifications" ? "daily" : "weekly",
    priority: p === "" ? 1.0 : 0.8,
  }));

  INDIA_STATES.forEach((s) => {
    entries.push({ url: `${base}/government-jobs/states/${s.slug}`, lastModified: now, changeFrequency: "daily", priority: 0.7 });
  });

  INDIA_UNION_TERRITORIES.forEach((u) => {
    entries.push({ url: `${base}/government-jobs/union-territories/${u.slug}`, lastModified: now, changeFrequency: "daily", priority: 0.65 });
  });

  DEFAULT_QUALIFICATIONS.forEach((q) => {
    entries.push({ url: `${base}/government-jobs/qualification/${q.slug}`, lastModified: now, changeFrequency: "daily", priority: 0.65 });
  });

  EXAM_CATEGORY_GUIDES.forEach((g) => {
    entries.push({ url: `${base}/exams/category/${g.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.7 });
  });

  const supabase = createSupabasePublicClient();
  if (!supabase) return entries;

  const [notifs, exams, articles, materials, ca, cats, gkNotes, guides] = await Promise.all([
    supabase.from("notifications").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(2000),
    supabase.from("exams").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(1000),
    supabase.from("articles").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(2000),
    supabase.from("study_materials").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(2000),
    supabase.from("current_affairs").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(2000),
    supabase.from("job_categories").select("slug, updated_at").eq("is_active", true),
    supabase
      .from("gk_notes")
      .select("slug, scope, updated_at, states(slug), union_territories(slug)")
      .eq("publication_status", "published")
      .is("archived_at", null)
      .limit(5000),
    supabase.from("interview_guides").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(500),
  ]);

  (notifs.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/notifications/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "daily", priority: 0.9 });
  });

  (exams.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/exams/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "weekly", priority: 0.85 });
    entries.push({ url: `${base}/exams/${r.slug}/syllabus`, lastModified: new Date(r.updated_at), changeFrequency: "weekly", priority: 0.8 });
    entries.push({ url: `${base}/previous-papers/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "monthly", priority: 0.75 });
  });

  (articles.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/articles/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "weekly", priority: 0.8 });
  });

  // The library page is noindex while it's empty, so list it only once it has material.
  if ((materials.data ?? []).length > 0) {
    entries.push({ url: `${base}/study-materials`, lastModified: now, changeFrequency: "weekly", priority: 0.8 });
  }
  (materials.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/study-materials/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "monthly", priority: 0.75 });
  });

  (ca.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/current-affairs/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "monthly", priority: 0.7 });
  });

  (cats.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/government-jobs/category/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "daily", priority: 0.75 });
  });

  // GK: every published note, and only the places that have notes (empty places are noindex).
  const gkPlaces = new Set<string>();
  (gkNotes.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/gk/notes/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "monthly", priority: 0.7 });
    const place = (r.scope === "ut" ? r.union_territories : r.scope === "state" ? r.states : null) as { slug: string } | { slug: string }[] | null;
    const slug = Array.isArray(place) ? place[0]?.slug : place?.slug;
    if (slug) gkPlaces.add(slug);
  });
  gkPlaces.forEach((slug) => {
    entries.push({ url: `${base}/gk/${slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.75 });
  });

  (guides.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/interview-corner/guides/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "monthly", priority: 0.7 });
  });

  return entries;
}
