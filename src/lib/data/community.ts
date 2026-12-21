import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import { isAllowedCommunityUrl, type CommunityPlatform } from "@/lib/gk/content";

export type CommunityAudience = "all_india" | "central" | "state" | "ut" | "category";

export interface CommunityChannel {
  id: string;
  name: string;
  platform: CommunityPlatform;
  url: string;
  audience: CommunityAudience;
  placeSlug: string | null;
  placeName: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  description: string | null;
  postsWhat: string | null;
  language: string | null;
}

type Row = Record<string, unknown>;
type Named = { slug: string; name: string } | null;

function one<T>(v: T | T[] | null | undefined): T | null {
  if (!v) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

function toChannel(row: Row, state: Named, ut: Named, category: Named): CommunityChannel | null {
  const platform = String(row.platform) as CommunityPlatform;
  const url = String(row.url ?? "");
  // A link to the wrong domain is never shown, even if saved by mistake.
  if (!isAllowedCommunityUrl(platform, url)) return null;
  const audience = String(row.audience ?? "all_india") as CommunityAudience;
  const place = audience === "ut" ? ut : audience === "state" ? state : null;
  return {
    id: String(row.id),
    name: String(row.name),
    platform,
    url,
    audience,
    placeSlug: place?.slug ?? null,
    placeName: place?.name ?? null,
    categorySlug: audience === "category" ? (category?.slug ?? null) : null,
    categoryName: audience === "category" ? (category?.name ?? null) : null,
    description: str(row.description),
    postsWhat: str(row.posts_what),
    language: str(row.language),
  };
}

export async function getCommunityChannels(): Promise<CommunityChannel[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    const named = (rows: Row[], id: unknown): Named => {
      const r = rows.find((x) => x.id === id);
      return r ? { slug: String(r.slug), name: String(r.name) } : null;
    };
    return db.community_channels
      .filter((c) => c.is_active !== false)
      .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
      .map((c) => toChannel(c, named(db.states, c.state_id), named(db.union_territories, c.ut_id), named(db.job_categories, c.job_category_id)))
      .filter((c): c is CommunityChannel => c !== null);
  }
  const { data } = await supabase
    .from("community_channels")
    .select("*, states(slug, name), union_territories(slug, name), job_categories(slug, name)")
    .eq("is_active", true)
    .order("sort_order")
    .limit(300);
  return ((data ?? []) as Row[])
    .map((c) => toChannel(c, one(c.states as Named), one(c.union_territories as Named), one(c.job_categories as Named)))
    .filter((c): c is CommunityChannel => c !== null);
}

/**
 * The channels most relevant to a page: its state's or category's groups
 * first, then central or all-India groups. At most `limit`.
 */
export function pickRelevantChannels(
  channels: CommunityChannel[],
  context: { level?: string | null; placeSlug?: string | null; categorySlug?: string | null },
  limit = 3
): CommunityChannel[] {
  const score = (c: CommunityChannel): number => {
    if (context.placeSlug && c.placeSlug === context.placeSlug) return 0;
    if (context.categorySlug && c.categorySlug === context.categorySlug) return 1;
    if (context.level === "central" && c.audience === "central") return 2;
    if (c.audience === "all_india") return 3;
    return 99;
  };
  return channels
    .map((c, i) => ({ c, s: score(c), i }))
    .filter((x) => x.s < 99)
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.c);
}
