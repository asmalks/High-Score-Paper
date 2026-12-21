/**
 * Syllabus tracker progress, stored on the device (localStorage). No account
 * needed. Moves to accounts later (ROADMAP P5.4), so the format is versioned.
 */

export const TRACKER_PREFIX = "hsp:syllabus:";
export const TRACKER_INDEX_KEY = "hsp:syllabus:index";

export interface StoredProgress {
  v: 1;
  done: string[];
  updatedAt: string;
}

export interface TrackerIndexEntry {
  slug: string;
  title: string;
  done: number;
  total: number;
  updatedAt: string;
}

export function trackerKey(examSlug: string): string {
  return `${TRACKER_PREFIX}${examSlug}`;
}

/** Reads stored progress, ignoring anything malformed or from another version. */
export function parseProgress(raw: string | null): Set<string> {
  if (!raw) return new Set();
  try {
    const data = JSON.parse(raw) as Partial<StoredProgress>;
    if (data?.v !== 1 || !Array.isArray(data.done)) return new Set();
    return new Set(data.done.filter((id): id is string => typeof id === "string" && id.length <= 80).slice(0, 5000));
  } catch {
    return new Set();
  }
}

export function serializeProgress(done: Set<string>, now: Date = new Date()): string {
  const payload: StoredProgress = { v: 1, done: [...done], updatedAt: now.toISOString() };
  return JSON.stringify(payload);
}

/** Only ids that still exist in the syllabus count, so removed topics don't inflate progress. */
export function countDone(done: Set<string>, itemIds: string[]): number {
  return itemIds.reduce((n, id) => n + (done.has(id) ? 1 : 0), 0);
}

export function percent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}

export function parseIndex(raw: string | null): TrackerIndexEntry[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (e): e is TrackerIndexEntry =>
          !!e &&
          typeof e === "object" &&
          typeof (e as TrackerIndexEntry).slug === "string" &&
          /^[a-z0-9-]{1,120}$/.test((e as TrackerIndexEntry).slug) &&
          typeof (e as TrackerIndexEntry).title === "string" &&
          typeof (e as TrackerIndexEntry).done === "number" &&
          typeof (e as TrackerIndexEntry).total === "number"
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

/** Updates (or adds) one exam in the list of trackers this device has started. */
export function upsertIndex(entries: TrackerIndexEntry[], entry: TrackerIndexEntry): TrackerIndexEntry[] {
  const rest = entries.filter((e) => e.slug !== entry.slug);
  if (entry.done === 0) return rest;
  return [entry, ...rest].slice(0, 50);
}
