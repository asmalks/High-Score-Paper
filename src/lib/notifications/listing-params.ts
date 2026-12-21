import type { NotificationFilterParams } from "@/lib/data/public-queries";

export type RawSearchParams = Record<string, string | string[] | undefined>;

/** URL query keys used by every government-jobs listing page. */
export const LISTING_KEYS = ["q", "jurisdiction", "state", "category", "qualification", "status", "closing", "sort"] as const;
export type ListingKey = (typeof LISTING_KEYS)[number];
export type ListingQuery = Partial<Record<ListingKey, string>>;

const JURISDICTIONS = new Set(["central", "state", "ut"]);
const STATUSES = new Set([
  "application_open",
  "application_upcoming",
  "application_closed",
  "admit_card_released",
  "result_published",
  "cancelled",
]);
const CLOSING_WINDOWS = new Set(["7", "15", "30"]);
const SLUG = /^[a-z0-9-]{1,80}$/;

function pick(val: string | string[] | undefined): string | undefined {
  const v = Array.isArray(val) ? val[0] : val;
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

/** Reads and validates the listing query. Unknown or malformed values are dropped, never passed to the database. */
export function readListingQuery(sp: RawSearchParams): ListingQuery {
  const out: ListingQuery = {};
  const q = pick(sp.q);
  if (q) out.q = q.slice(0, 80);
  const jurisdiction = pick(sp.jurisdiction);
  if (jurisdiction && JURISDICTIONS.has(jurisdiction)) out.jurisdiction = jurisdiction;
  for (const key of ["state", "category", "qualification"] as const) {
    const v = pick(sp[key]);
    if (v && SLUG.test(v)) out[key] = v;
  }
  const status = pick(sp.status);
  if (status && STATUSES.has(status)) out.status = status;
  const closing = pick(sp.closing);
  if (closing && CLOSING_WINDOWS.has(closing)) out.closing = closing;
  const sort = pick(sp.sort);
  if (sort === "closing" || sort === "newest" || sort === "updated") out.sort = sort;
  return out;
}

export function readPage(sp: RawSearchParams): number {
  const n = Number(pick(sp.page) ?? 1);
  return Number.isInteger(n) && n > 0 && n < 10_000 ? n : 1;
}

export function toFilterParams(query: ListingQuery, page: number): NotificationFilterParams {
  return {
    q: query.q,
    jurisdiction: query.jurisdiction as NotificationFilterParams["jurisdiction"],
    stateSlug: query.state,
    categorySlug: query.category,
    qualificationSlug: query.qualification,
    lifecycleStatus: query.status,
    closingWithinDays: query.closing ? Number(query.closing) : undefined,
    sort: query.sort === "closing" || query.sort === "updated" ? query.sort : "newest",
    page,
  };
}

/** Builds "?a=b&c=d" from a listing query (empty values removed), or "" when nothing is set. */
export function toQueryString(query: ListingQuery & { page?: string }): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v) params.set(k, v);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function hasActiveListingQuery(sp: RawSearchParams): boolean {
  return Object.keys(readListingQuery(sp)).length > 0 || readPage(sp) > 1;
}
