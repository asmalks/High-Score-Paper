import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { migratedDb, asUser } from "./harness";

// 0015: closed notifications are archived 90 days after the result, otherwise
// 180 days after the last known date. Archived pages stay readable to visitors.
describe("0015 notification auto-archive", () => {
  let db: PGlite;
  const today = "(now() AT TIME ZONE 'Asia/Kolkata')::date";

  beforeAll(async () => {
    db = await migratedDb();
    await db.exec(`
      INSERT INTO public.notifications (title, slug, publication_status, application_closing_date, exam_date, archive_hold_until) VALUES
        ('Result 100 days ago', 'result-old', 'published', ${today} - 400, ${today} - 300, NULL),
        ('Result 30 days ago', 'result-recent', 'published', ${today} - 400, ${today} - 300, NULL),
        ('Closed 200 days ago', 'closed-old', 'published', ${today} - 200, NULL, NULL),
        ('Closed 200 days ago, exam 100 days ago', 'exam-recent', 'published', ${today} - 200, ${today} - 100, NULL),
        ('Closed 200 days ago but held', 'held', 'published', ${today} - 200, NULL, ${today} + 10),
        ('Open now', 'open-now', 'published', ${today} + 5, NULL, NULL),
        ('Old draft', 'old-draft', 'draft', ${today} - 500, NULL, NULL);
      INSERT INTO public.notification_dates (notification_id, event_type, event_label, exact_date, display_text)
        SELECT id, 'result', 'Final result', ${today} - 100, 'x' FROM public.notifications WHERE slug = 'result-old';
      INSERT INTO public.notification_dates (notification_id, event_type, event_label, exact_date, display_text)
        SELECT id, 'result', 'Final result', ${today} - 30, 'x' FROM public.notifications WHERE slug = 'result-recent';
    `);
  }, 120_000);

  afterAll(async () => {
    await db?.close();
  });

  it("works out the due date and the reason", async () => {
    const { rows } = await db.query<{ slug: string; basis: string; days: number }>(
      `SELECT slug, basis, (due_date - ${today}) AS days FROM public.notification_archive_schedule ORDER BY slug`
    );
    const bySlug = Object.fromEntries(rows.map((r) => [r.slug, r]));
    expect(bySlug["result-old"]).toMatchObject({ basis: "result", days: -10 });
    expect(bySlug["result-recent"]).toMatchObject({ basis: "result", days: 60 });
    expect(bySlug["closed-old"]).toMatchObject({ basis: "last_date", days: -20 });
    expect(bySlug["exam-recent"]).toMatchObject({ basis: "last_date", days: 80 });
    expect(bySlug["held"].days).toBe(11);
    expect(bySlug["open-now"].days).toBe(185);
    expect(bySlug["old-draft"], "drafts are never scheduled").toBeUndefined();
  });

  it("archives only what is due, keeps it published, and logs it", async () => {
    const { rows } = await db.query<{ n: number }>(`SELECT public.auto_archive_notifications() AS n`);
    expect(rows[0].n).toBe(2);

    const { rows: state } = await db.query<{ slug: string; archived: boolean; auto_archived: boolean; publication_status: string }>(
      `SELECT slug, archived_at IS NOT NULL AS archived, auto_archived, publication_status FROM public.notifications ORDER BY slug`
    );
    const archived = state.filter((r) => r.archived).map((r) => r.slug).sort();
    expect(archived).toEqual(["closed-old", "result-old"]);
    expect(state.filter((r) => r.archived).every((r) => r.auto_archived && r.publication_status === "published")).toBe(true);

    const { rows: logs } = await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM public.audit_logs WHERE action = 'auto_archive'`);
    expect(logs[0].n).toBe(2);

    // Running again the same day changes nothing.
    const { rows: again } = await db.query<{ n: number }>(`SELECT public.auto_archive_notifications() AS n`);
    expect(again[0].n).toBe(0);
  });

  it("keeps archived pages readable to visitors", async () => {
    const rows = await asUser(db, null, async () =>
      (await db.query<{ slug: string }>(`SELECT slug FROM public.notifications WHERE slug = 'closed-old'`)).rows
    );
    expect(rows).toHaveLength(1);
  });

  it("does not let visitors or signed-in users run the archiver or read the schedule", async () => {
    await expect(asUser(db, null, () => db.query(`SELECT public.auto_archive_notifications()`))).rejects.toThrow(/permission denied/);
    await expect(
      asUser(db, "00000000-0000-0000-0000-000000000009", () => db.query(`SELECT public.auto_archive_notifications()`))
    ).rejects.toThrow(/permission denied/);
    await expect(asUser(db, null, () => db.query(`SELECT * FROM public.notification_archive_schedule`))).rejects.toThrow(/permission denied/);
  });
});
