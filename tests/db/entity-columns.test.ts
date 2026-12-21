/**
 * The generic admin API may only write each table's real, editable columns.
 * The list lives in src/lib/admin/entity-columns.ts and is generated from the migrations here.
 * If this fails after a migration, regenerate:  UPDATE_ENTITY_COLUMNS=1 npx vitest run tests/db/entity-columns.test.ts
 */
import { describe, it, expect } from "vitest";
import { writeFileSync } from "fs";
import { migratedDb } from "./harness";
import { ENTITY_REGISTRY } from "@/lib/admin/entity-registry";
import { ENTITY_COLUMNS, SERVER_MANAGED_COLUMNS, pickWritable } from "@/lib/admin/entity-columns";

describe("admin entity column whitelist", () => {
  it("matches the database schema", async () => {
    const db = await migratedDb();
    const tables = [...new Set(Object.values(ENTITY_REGISTRY).map((d) => d.table))].sort();
    const { rows } = await db.query<{ table_name: string; column_name: string }>(
      `SELECT table_name, column_name FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = ANY($1) AND is_generated = 'NEVER'
        ORDER BY table_name, ordinal_position`,
      [tables]
    );
    await db.close();
    const expected: Record<string, string[]> = {};
    for (const t of tables) expected[t] = [];
    for (const r of rows) expected[r.table_name].push(r.column_name);

    const missing = tables.filter((t) => expected[t].length === 0);
    expect(missing, "registry tables that don't exist in the migrations").toEqual([]);

    if (process.env.UPDATE_ENTITY_COLUMNS) {
      const body = tables.map((t) => `  ${t}: ${JSON.stringify(expected[t])},`).join("\n");
      const file = `/**
 * Every column of each table the generic admin API (/api/admin/entities/[entity]) writes to.
 * Requests may only set the ones not in SERVER_MANAGED_COLUMNS (see pickWritable).
 * GENERATED from supabase/migrations by tests/db/entity-columns.test.ts. Do not edit by hand:
 * after a migration run  UPDATE_ENTITY_COLUMNS=1 npx vitest run tests/db/entity-columns.test.ts
 */

/** Set by the database or the server, never taken from a request. */
export const SERVER_MANAGED_COLUMNS = ${JSON.stringify(SERVER_MANAGED_COLUMNS)};

export const ENTITY_COLUMNS: Record<string, readonly string[]> = {
${body}
};

export function hasColumn(table: string, column: string): boolean {
  return ENTITY_COLUMNS[table]?.includes(column) ?? false;
}

/** Keep only the columns a request may set for this table; everything else is dropped. */
export function pickWritable(table: string, payload: Record<string, unknown>): { values: Record<string, unknown>; dropped: string[] } {
  const allowed = ENTITY_COLUMNS[table] ?? [];
  const values: Record<string, unknown> = {};
  const dropped: string[] = [];
  for (const [key, value] of Object.entries(payload)) {
    if (allowed.includes(key) && !SERVER_MANAGED_COLUMNS.includes(key)) values[key] = value;
    else dropped.push(key);
  }
  return { values, dropped };
}
`;
      writeFileSync("src/lib/admin/entity-columns.ts", file);
      return;
    }
    expect(ENTITY_COLUMNS).toEqual(expected);
  }, 120_000);
});

describe("pickWritable", () => {
  it("drops server-managed and unknown fields, keeps real editable ones", () => {
    const { values, dropped } = pickWritable("community_channels", {
      name: "Kerala PSC updates",
      id: "x",
      created_by: "someone",
      published_at: "2000-01-01",
      is_admin: true,
      "states(name)": "Kerala",
    });
    expect(values).toEqual({ name: "Kerala PSC updates" });
    expect(dropped.sort()).toEqual(["created_by", "id", "is_admin", "published_at", "states(name)"]);
  });

  it("allows nothing for a table that isn't listed", () => {
    expect(pickWritable("admin_users", { role_id: "x" }).values).toEqual({});
  });
});
