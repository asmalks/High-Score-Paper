import { describe, expect, it } from "vitest";
import { buildLiveBoard, type BoardRow } from "@/lib/data/live-board";

const TODAY = "2026-12-21";

function row(over: Partial<BoardRow> & { slug: string }): BoardRow {
  return {
    id: over.slug,
    title: over.slug,
    published_at: "2026-11-01T10:00:00Z",
    updated_at: "2026-11-01T10:00:00Z",
    lifecycle_status: "application_open",
    application_opening_date: "2026-11-01",
    application_closing_date: "2027-02-01",
    exam_date: null,
    ...over,
  };
}

const bucket = (board: ReturnType<typeof buildLiveBoard>, key: string) => board.buckets.find((b) => b.key === key)!;

describe("buildLiveBoard", () => {
  it("counts notifications published in the last 7 days, newest first", () => {
    const board = buildLiveBoard(
      [
        row({ slug: "old", published_at: "2026-12-01T09:00:00Z" }),
        row({ slug: "mon", published_at: "2026-12-15T09:00:00Z" }),
        row({ slug: "fri", published_at: "2026-12-19T09:00:00Z" }),
      ],
      TODAY,
    );
    const fresh = bucket(board, "new");
    expect(fresh.count).toBe(2);
    expect(fresh.items.map((i) => i.slug)).toEqual(["fri", "mon"]);
    expect(fresh.items[0].date).toBe("2026-12-19");
    expect(board.lastAddedOn).toBe("2026-12-19");
  });

  it("lists open applications closing within 7 days, soonest first", () => {
    const board = buildLiveBoard(
      [
        row({ slug: "in-5", application_closing_date: "2026-12-26" }),
        row({ slug: "in-2", application_closing_date: "2026-12-23" }),
        row({ slug: "in-20", application_closing_date: "2027-01-10" }),
        row({ slug: "closed", application_closing_date: "2026-12-10" }),
      ],
      TODAY,
    );
    const closing = bucket(board, "closing");
    expect(closing.items.map((i) => i.slug)).toEqual(["in-2", "in-5"]);
    expect(closing.count).toBe(2);
    expect(closing.href).toBe("/notifications?closing=7&sort=closing");
    expect(board.openNow).toBe(3);
  });

  it("puts admit cards and results in their own buckets and keeps 3 items at most", () => {
    const rows = [
      ...["a1", "a2", "a3", "a4"].map((slug) => row({ slug, lifecycle_status: "admit_card_released" })),
      row({ slug: "r1", lifecycle_status: "result_published" }),
    ];
    const board = buildLiveBoard(rows, TODAY);
    expect(bucket(board, "admit").count).toBe(4);
    expect(bucket(board, "admit").items).toHaveLength(3);
    expect(bucket(board, "result").count).toBe(1);
    expect(board.openNow).toBe(0);
  });

  it("returns empty buckets when there is nothing to show", () => {
    const board = buildLiveBoard([], TODAY);
    expect(board.buckets.every((b) => b.count === 0 && b.items.length === 0)).toBe(true);
    expect(board.lastAddedOn).toBeNull();
  });
});
