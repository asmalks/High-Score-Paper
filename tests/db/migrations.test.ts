import { describe, it, expect } from "vitest";
import { migratedDb } from "./harness";

describe("Supabase migrations", () => {
  it("all apply cleanly, in order, on a fresh database", async () => {
    const db = await migratedDb();
    const { rows } = await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema = 'public'`);
    expect(rows[0].n).toBeGreaterThan(50);
    await db.close();
  }, 120_000);
});
