import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { INDIA_STATES, INDIA_UNION_TERRITORIES, DEFAULT_QUALIFICATIONS } from "@/lib/constants/india-geography";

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
    "/previous-papers",
    "/study-materials",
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

  const supabase = createSupabasePublicClient();
  if (!supabase) return entries;

  const [notifs, exams, articles, materials, ca, cats] = await Promise.all([
    supabase.from("notifications").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(2000),
    supabase.from("exams").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(1000),
    supabase.from("articles").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(2000),
    supabase.from("study_materials").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(2000),
    supabase.from("current_affairs").select("slug, updated_at").eq("publication_status", "published").is("archived_at", null).limit(2000),
    supabase.from("job_categories").select("slug, updated_at").eq("is_active", true),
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

  (materials.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/study-materials/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "monthly", priority: 0.75 });
  });

  (ca.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/current-affairs/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "monthly", priority: 0.7 });
  });

  (cats.data ?? []).forEach((r) => {
    entries.push({ url: `${base}/government-jobs/category/${r.slug}`, lastModified: new Date(r.updated_at), changeFrequency: "daily", priority: 0.75 });
  });

  return entries;
}
