import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { migratedDb, asUser } from "./harness";

// 0013 moves the admin-check helpers into the private schema. The row-level
// security policies must keep working for visitors, admins and super admins.
describe("0013 advisor hardening", () => {
  let db: PGlite;
  const superId = "00000000-0000-0000-0000-000000000001";
  const editorId = "00000000-0000-0000-0000-000000000002";

  beforeAll(async () => {
    db = await migratedDb();
    await db.exec(`
      INSERT INTO auth.users (id, email) VALUES
        ('${superId}', 'super@example.test'),
        ('${editorId}', 'editor@example.test');
      INSERT INTO public.admin_users (id, role_id, full_name, email)
        SELECT '${superId}', id, 'Super', 'super@example.test' FROM public.admin_roles WHERE slug = 'super_admin';
      INSERT INTO public.admin_users (id, role_id, full_name, email)
        SELECT '${editorId}', id, 'Editor', 'editor@example.test' FROM public.admin_roles WHERE slug = 'content_manager';
      INSERT INTO public.admin_permissions (admin_user_id, can_manage_leads) VALUES ('${editorId}', false);
      INSERT INTO public.notifications (title, slug, publication_status) VALUES
        ('Published job', 'published-job', 'published'),
        ('Draft job', 'draft-job', 'draft');
      INSERT INTO public.leads (name, mobile_number, target_exam_text, source_page, consent_given)
        VALUES ('Lead', '9999999999', 'SSC CGL', '/', true);
    `);
  }, 120_000);

  afterAll(async () => {
    await db.close();
  });

  it("moves the helpers out of the public schema", async () => {
    const { rows } = await db.query<{ nspname: string; proname: string }>(`
      SELECT n.nspname, p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE p.proname IN ('is_active_admin', 'is_super_admin', 'admin_has_permission')
      ORDER BY p.proname`);
    expect(rows.map((r) => r.nspname)).toEqual(["private", "private", "private"]);
  });

  it("anonymous visitors still read published content and nothing else", async () => {
    const titles = await asUser(db, null, async () =>
      (await db.query<{ title: string }>(`SELECT title FROM public.notifications ORDER BY title`)).rows.map((r) => r.title),
    );
    expect(titles).toEqual(["Published job"]);
    const states = await asUser(db, null, async () => (await db.query(`SELECT 1 FROM public.states`)).rows.length);
    expect(states).toBe(28);
    const leads = await asUser(db, null, async () => (await db.query(`SELECT 1 FROM public.leads`)).rows.length);
    expect(leads).toBe(0);
  });

  it("admins see drafts; permissions still decide who reads leads", async () => {
    const editorTitles = await asUser(db, editorId, async () =>
      (await db.query(`SELECT 1 FROM public.notifications`)).rows.length,
    );
    expect(editorTitles).toBe(2);
    const editorLeads = await asUser(db, editorId, async () => (await db.query(`SELECT 1 FROM public.leads`)).rows.length);
    expect(editorLeads).toBe(0);
    const superLeads = await asUser(db, superId, async () => (await db.query(`SELECT 1 FROM public.leads`)).rows.length);
    expect(superLeads).toBe(1);
  });

  it("sets a fixed search_path on the flagged functions", async () => {
    const { rows } = await db.query<{ proname: string; proconfig: string[] | null }>(`
      SELECT proname, proconfig FROM pg_proc
      WHERE pronamespace = 'public'::regnamespace
        AND proname IN ('set_updated_at', 'update_search_vector_notifications', 'update_search_vector_title_desc', 'global_search')`);
    expect(rows).toHaveLength(4);
    for (const r of rows) expect(r.proconfig, r.proname).toContain("search_path=public");
  });

  it("global search still works", async () => {
    const n = await asUser(db, null, async () =>
      (await db.query(`SELECT * FROM public.global_search('Published job')`)).rows.length,
    );
    expect(n).toBeGreaterThan(0);
  });
});
