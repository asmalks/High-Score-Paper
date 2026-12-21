import { describe, it, expect } from "vitest";
import {
  daysUntil,
  formatDisplayDate,
  formatUpdatedLabel,
  getFreshness,
  getDeadlineInfo,
  getLiveStatus,
  todayInIndia,
} from "@/lib/notifications/status";
import { readListingQuery, readPage, toFilterParams, toQueryString } from "@/lib/notifications/listing-params";

const TODAY = "2026-12-16";

describe("getLiveStatus", () => {
  it("marks an application closed once its stored 'open' deadline has passed", () => {
    expect(
      getLiveStatus({ lifecycle_status: "application_open", application_closing_date: "2026-12-15" }, TODAY)
    ).toBe("application_closed");
  });

  it("treats the closing day itself as still open", () => {
    expect(getLiveStatus({ lifecycle_status: "application_upcoming", application_closing_date: TODAY }, TODAY)).toBe(
      "application_open"
    );
  });

  it("is upcoming before the opening date", () => {
    expect(
      getLiveStatus(
        { lifecycle_status: "application_open", application_opening_date: "2026-12-20", application_closing_date: "2027-01-10" },
        TODAY
      )
    ).toBe("application_upcoming");
  });

  it("shows exam scheduled between the deadline and the exam", () => {
    expect(
      getLiveStatus({ application_closing_date: "2026-12-01", exam_date: "2027-02-01" }, TODAY)
    ).toBe("exam_scheduled");
  });

  it("keeps manual statuses an editor set", () => {
    expect(
      getLiveStatus({ lifecycle_status: "cancelled", application_closing_date: "2027-01-10" }, TODAY)
    ).toBe("cancelled");
  });

  it("falls back to the stored status when no dates are known", () => {
    expect(getLiveStatus({ lifecycle_status: "application_upcoming" }, TODAY)).toBe("application_upcoming");
  });
});

describe("deadline helpers", () => {
  it("counts whole days and ignores non-date text", () => {
    expect(daysUntil("2026-12-19", TODAY)).toBe(3);
    expect(daysUntil("2026-12-10", TODAY)).toBe(-6);
    expect(daysUntil("To be announced", TODAY)).toBeNull();
  });

  it("labels urgency", () => {
    expect(getDeadlineInfo({ application_closing_date: TODAY }, TODAY)).toMatchObject({ tone: "urgent", label: "Closes today" });
    expect(getDeadlineInfo({ application_closing_date: "2026-12-17" }, TODAY).label).toBe("1 day left");
    expect(getDeadlineInfo({ application_closing_date: "2026-12-22" }, TODAY).tone).toBe("soon");
    expect(getDeadlineInfo({ application_closing_date: "2027-01-30" }, TODAY).tone).toBe("normal");
    expect(getDeadlineInfo({ application_closing_date: "2026-12-01" }, TODAY)).toMatchObject({ tone: "closed", label: "Closed" });
  });

  it("formats ISO dates and passes other text through", () => {
    expect(formatDisplayDate("2026-12-19")).toBe("19 Dec 2026");
    expect(formatDisplayDate("To be announced")).toBe("To be announced");
    expect(formatDisplayDate(null)).toBeNull();
  });

  it("uses India time for 'today'", () => {
    // 20:00 UTC on 16 Dec is already 17 Dec in India.
    expect(todayInIndia(new Date("2026-12-16T20:00:00Z"))).toBe("2026-12-17");
  });
});

describe("listing query parsing", () => {
  it("keeps valid values and drops unknown or malformed ones", () => {
    expect(
      readListingQuery({
        q: "  ssc  ",
        jurisdiction: "galaxy",
        state: "kerala",
        category: "DROP TABLE",
        status: "application_open",
        closing: "9",
        sort: "closing",
      })
    ).toEqual({ q: "ssc", state: "kerala", status: "application_open", sort: "closing" });
  });

  it("reads the page defensively", () => {
    expect(readPage({ page: "3" })).toBe(3);
    expect(readPage({ page: "-1" })).toBe(1);
    expect(readPage({ page: "abc" })).toBe(1);
  });

  it("maps to query filters and back to a URL", () => {
    expect(toFilterParams({ closing: "7" }, 2)).toMatchObject({ closingWithinDays: 7, sort: "newest", page: 2 });
    expect(toQueryString({ state: "kerala", q: undefined, sort: "closing" })).toBe("?state=kerala&sort=closing");
    expect(toQueryString({})).toBe("");
  });
});

describe("freshness and updated labels", () => {
  const now = new Date("2026-12-21T06:00:00Z"); // 11:30 am IST

  it("marks recently published notifications as new", () => {
    expect(getFreshness("2026-12-20T06:00:00Z", "2026-12-20T06:10:00Z", now)).toBe("new");
  });

  it("marks notifications edited after publication as updated", () => {
    expect(getFreshness("2026-12-01T06:00:00Z", "2026-12-20T06:00:00Z", now)).toBe("updated");
  });

  it("ignores old changes and edits made right after publishing", () => {
    expect(getFreshness("2026-12-01T06:00:00Z", "2026-12-10T06:00:00Z", now)).toBeNull();
    expect(getFreshness("2026-12-10T06:00:00Z", "2026-12-10T06:20:00Z", now)).toBeNull();
  });

  it("formats the updated date relative to today in India", () => {
    expect(formatUpdatedLabel("2026-12-21T01:00:00Z", now)).toBe("Updated today");
    // 20:00 UTC on the 20th is already the 21st in India.
    expect(formatUpdatedLabel("2026-12-20T20:00:00Z", now)).toBe("Updated today");
    expect(formatUpdatedLabel("2026-12-20T05:00:00Z", now)).toBe("Updated yesterday");
    expect(formatUpdatedLabel("2026-12-18T05:00:00Z", now)).toBe("Updated 3 days ago");
    expect(formatUpdatedLabel("2026-12-06T05:00:00Z", now)).toBe("Updated 6 Dec 2026");
    expect(formatUpdatedLabel(null, now)).toBeNull();
  });
});

describe("listing query: new statuses and sort", () => {
  it("accepts cancelled and recently-updated sort", () => {
    const q = readListingQuery({ status: "cancelled", sort: "updated" });
    expect(q).toEqual({ status: "cancelled", sort: "updated" });
    expect(toFilterParams(q, 1).sort).toBe("updated");
  });
});
