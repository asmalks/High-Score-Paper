import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { asUser, migratedDb } from "./harness";

const ADMIN = "00000000-0000-4000-8000-0000000000a1";
let db: PGlite;

beforeAll(async () => {
  db = await migratedDb();
  await db.exec(`
    INSERT INTO auth.users (id, email) VALUES ('${ADMIN}', 'editor@example.test');
    INSERT INTO public.admin_users (id, role_id, full_name, email)
    SELECT '${ADMIN}', id, 'Test Editor', 'editor@example.test' FROM public.admin_roles WHERE slug = 'content_manager';
  `);
}, 120_000);
afterAll(async () => db?.close());

const save = (id: string | null, record: object, children: object = {}, update: object | null = null) =>
  db.query<{ id: string }>(`SELECT public.save_notification($1, $2, $3, $4) AS id`, [id, JSON.stringify(record), JSON.stringify(children), update ? JSON.stringify(update) : null]);

const count = async (table: string, id: string) =>
  (await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM public.${table} WHERE notification_id = $1`, [id])).rows[0].n;

const base = { title: "Test recruitment 2026", slug: "test-recruitment-2026", short_description: "A test.", jurisdiction_level: "central" };

describe("save_notification", () => {
  it("creates a notification with all its rows in one call, as an admin", async () => {
    const id = await asUser(db, ADMIN, async () => {
      const { rows } = await save(null, base, {
        vacancies: [{ post_name: "Clerk", category_name: "UR", vacancy_count: 10 }, { post_name: "Clerk", category_name: "", vacancy_count: null }],
        dates: [{ event_type: "application_closing", event_label: "Last date", exact_date: "2026-12-31", display_text: "31 Dec 2026" }],
        fees: [{ applicant_category: "General", fee_display_text: "₹100", fee_amount_inr: 100 }],
        eligibility: [{ educational_qualification: "Graduate" }],
        documents: [{ title: "Notification PDF", external_url: "https://ssc.gov.in/a.pdf" }],
      });
      return rows[0].id;
    });
    expect(await count("notification_vacancies", id)).toBe(2);
    expect(await count("notification_dates", id)).toBe(1);
    expect(await count("notification_fees", id)).toBe(1);
    expect(await count("notification_eligibility", id)).toBe(1);
    expect(await count("notification_documents", id)).toBe(1);
    const v = await db.query<{ category_name: string; sort_order: number }>(`SELECT category_name, sort_order FROM public.notification_vacancies WHERE notification_id = $1 ORDER BY sort_order`, [id]);
    expect(v.rows).toEqual([{ category_name: "UR", sort_order: 0 }, { category_name: "Total", sort_order: 1 }]);
  });

  it("rolls back everything, the notification included, when one row is bad", async () => {
    await expect(
      asUser(db, ADMIN, () =>
        save(null, { ...base, slug: "rollback-test" }, { vacancies: [{ post_name: "Clerk" }], dates: [{ event_type: "not_a_real_type", event_label: "x" }] })
      )
    ).rejects.toThrow();
    const { rows } = await db.query(`SELECT 1 FROM public.notifications WHERE slug = 'rollback-test'`);
    expect(rows).toHaveLength(0);
    const orphans = await db.query(`SELECT 1 FROM public.notification_vacancies v LEFT JOIN public.notifications n ON n.id = v.notification_id WHERE n.id IS NULL`);
    expect(orphans.rows).toHaveLength(0);
  });

  it("on update, keeps the old rows if the new ones fail", async () => {
    const id = await asUser(db, ADMIN, async () => (await save(null, { ...base, slug: "update-test" }, { vacancies: [{ post_name: "A", vacancy_count: 5 }] })).rows[0].id);
    await expect(
      asUser(db, ADMIN, () => save(id, { title: "Renamed" }, { vacancies: [{ post_name: "B", vacancy_count: -1 }] }))
    ).rejects.toThrow();
    const n = await db.query<{ title: string }>(`SELECT title FROM public.notifications WHERE id = $1`, [id]);
    expect(n.rows[0].title).toBe(base.title);
    const v = await db.query<{ post_name: string }>(`SELECT post_name FROM public.notification_vacancies WHERE notification_id = $1`, [id]);
    expect(v.rows).toEqual([{ post_name: "A" }]);
  });

  it("only replaces the sets it is given, and writes the public update entry", async () => {
    const id = await asUser(db, ADMIN, async () =>
      (await save(null, { ...base, slug: "partial-test" }, { vacancies: [{ post_name: "A" }], fees: [{ applicant_category: "All", fee_display_text: "Nil" }] })).rows[0].id
    );
    await asUser(db, ADMIN, () =>
      save(id, { application_closing_date: "2027-01-10" }, { vacancies: [{ post_name: "A" }, { post_name: "B" }] }, { update_title: "Last date extended", reason: "Corrigendum", updated_by: ADMIN })
    );
    expect(await count("notification_vacancies", id)).toBe(2);
    expect(await count("notification_fees", id)).toBe(1);
    expect(await count("notification_updates", id)).toBe(1);
  });

  it("ignores protected and unknown keys in the record", async () => {
    const id = await asUser(db, ADMIN, async () =>
      (await save(null, { ...base, slug: "protected-test", id: "11111111-1111-4111-8111-111111111111", created_at: "2000-01-01", not_a_column: "x" })).rows[0].id
    );
    expect(id).not.toBe("11111111-1111-4111-8111-111111111111");
    const r = await db.query<{ y: number }>(`SELECT extract(year FROM created_at)::int AS y FROM public.notifications WHERE id = $1`, [id]);
    expect(r.rows[0].y).toBeGreaterThan(2020);
  });

  it("is refused for a visitor who isn't an admin (row-level security still applies)", async () => {
    await expect(asUser(db, null, () => save(null, { ...base, slug: "anon-test" }))).rejects.toThrow();
    await expect(asUser(db, "00000000-0000-4000-8000-0000000000ff", () => save(null, { ...base, slug: "stranger-test" }))).rejects.toThrow();
  });
});

describe("hit_rate_limit", () => {
  const hit = () => db.query<{ limited: boolean }>(`SELECT public.hit_rate_limit('test:ip', 3, 600) AS limited`).then((r) => r.rows[0].limited);

  it("allows up to the limit, then refuses", async () => {
    await db.exec(`SET ROLE service_role`);
    try {
      expect([await hit(), await hit(), await hit(), await hit()]).toEqual([false, false, false, true]);
    } finally {
      await db.exec(`RESET ROLE`);
    }
  });

  it("can't be called, read or cleared by visitors or signed-in users", async () => {
    await expect(asUser(db, null, () => hit())).rejects.toThrow(/permission denied/);
    await expect(asUser(db, ADMIN, () => hit())).rejects.toThrow(/permission denied/);
    await expect(asUser(db, null, () => db.query(`DELETE FROM public.rate_limit_hits`))).rejects.toThrow(/permission denied/);
  });
});
