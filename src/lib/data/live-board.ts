/**
 * The home page's "This week" board: four live numbers instead of marketing cards.
 * All counts come from published notifications; nothing here is a claim we can't show.
 */
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import { addDaysIso, getLiveStatus, todayInIndia } from "@/lib/notifications/status";

export interface BoardRow {
  id: string;
  title: string;
  slug: string;
  published_at: string | null;
  updated_at: string | null;
  lifecycle_status: string | null;
  application_opening_date: string | null;
  application_closing_date: string | null;
  exam_date: string | null;
}

export interface BoardItem {
  title: string;
  slug: string;
  /** YYYY-MM-DD shown next to the title (added, last date, or updated). */
  date: string | null;
}

export interface BoardBucket {
  key: "new" | "closing" | "admit" | "result";
  count: number;
  items: BoardItem[];
  href: string;
}

export interface LiveBoard {
  buckets: BoardBucket[];
  openNow: number;
  lastAddedOn: string | null;
}

const day = (iso: string | null | undefined) => (iso ? String(iso).slice(0, 10) : null);

export function buildLiveBoard(rows: BoardRow[], today: string = todayInIndia()): LiveBoard {
  const weekAgo = addDaysIso(today, -7);
  const weekAhead = addDaysIso(today, 7);
  const withStatus = rows.map((r) => ({ ...r, live: getLiveStatus(r, today) }));
  const byDesc = (k: "published_at" | "updated_at") => (a: BoardRow, b: BoardRow) => String(b[k] ?? "").localeCompare(String(a[k] ?? ""));
  const top = (list: BoardRow[], date: (r: BoardRow) => string | null): BoardItem[] =>
    list.slice(0, 3).map((r) => ({ title: r.title, slug: r.slug, date: date(r) }));

  const fresh = withStatus.filter((r) => (day(r.published_at) ?? "") >= weekAgo).sort(byDesc("published_at"));
  const closing = withStatus
    .filter((r) => r.live === "application_open" && r.application_closing_date && day(r.application_closing_date)! <= weekAhead)
    .sort((a, b) => String(a.application_closing_date).localeCompare(String(b.application_closing_date)));
  const admit = withStatus.filter((r) => r.live === "admit_card_released").sort(byDesc("updated_at"));
  const result = withStatus.filter((r) => r.live === "result_published").sort(byDesc("updated_at"));
  const lastAdded = [...withStatus].sort(byDesc("published_at"))[0];

  return {
    buckets: [
      { key: "new", count: fresh.length, items: top(fresh, (r) => day(r.published_at)), href: "/notifications?sort=newest" },
      { key: "closing", count: closing.length, items: top(closing, (r) => day(r.application_closing_date)), href: "/notifications?closing=7&sort=closing" },
      { key: "admit", count: admit.length, items: top(admit, (r) => day(r.updated_at)), href: "/notifications?status=admit_card_released" },
      { key: "result", count: result.length, items: top(result, (r) => day(r.updated_at)), href: "/notifications?status=result_published" },
    ],
    openNow: withStatus.filter((r) => r.live === "application_open").length,
    lastAddedOn: lastAdded ? day(lastAdded.published_at) : null,
  };
}

const COLUMNS = "id, title, slug, published_at, updated_at, lifecycle_status, application_opening_date, application_closing_date, exam_date";

export async function getLiveBoard(): Promise<LiveBoard> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const rows = getPreviewDb()
      .notifications.filter((n) => n.publication_status === "published" && !n.archived_at)
      .map((n) => n as unknown as BoardRow);
    return buildLiveBoard(rows);
  }
  // Everything that can still be open, plus anything published or changed in the last 60 days.
  const since = addDaysIso(todayInIndia(), -60);
  const { data } = await supabase
    .from("notifications")
    .select(COLUMNS)
    .eq("publication_status", "published")
    .is("archived_at", null)
    .or(`application_closing_date.gte.${todayInIndia()},published_at.gte.${since},updated_at.gte.${since}`)
    .limit(2000);
  return buildLiveBoard((data ?? []) as BoardRow[]);
}
