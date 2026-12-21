import { describe, it, expect } from "vitest";
import {
  buildIcs,
  buildMonthGrid,
  calendarEntryToEvent,
  escapeIcsText,
  eventDaysInRange,
  googleCalendarUrl,
  matchesFilters,
  monthRange,
  notificationToEvents,
  parseMonth,
  shiftMonth,
  sortEvents,
} from "@/lib/calendar/events";
import { countDone, parseIndex, parseProgress, percent, serializeProgress, upsertIndex } from "@/lib/syllabus/progress";
import { assembleSubjects } from "@/lib/data/syllabus-tracker";

const kerala = { slug: "kerala", name: "Kerala" };

const notification = {
  id: "6dc2163d-fee9-4187-afa4-ab762a3acd8e",
  title: "LDC Recruitment",
  slug: "kerala-ldc",
  jurisdiction_level: "state",
  lifecycle_status: "application_open",
  application_opening_date: "2026-12-01",
  application_closing_date: "2026-12-24",
  exam_date: "2027-02-10",
  state: kerala,
  category: { slug: "state-psc", name: "State PSC" },
  extraDates: [
    { event_type: "examination", exact_date: "2027-02-10", date_precision: "exact" },
    { event_type: "result", exact_date: "2027-05-01", date_precision: "approximate" },
    { event_type: "admit_card", exact_date: null, date_precision: "tba" },
    { event_type: "correction_window", exact_date: "2026-12-26", date_precision: "exact" },
  ],
};

describe("calendar months", () => {
  it("reads ?month and falls back to the current month", () => {
    expect(parseMonth("2027-01", "2026-12-21")).toEqual({ year: 2027, month: 1 });
    expect(parseMonth("2027-13", "2026-12-21")).toEqual({ year: 2026, month: 12 });
    expect(parseMonth("junk", "2026-12-21")).toEqual({ year: 2026, month: 12 });
  });

  it("moves across year boundaries", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2027, 1, -1)).toEqual({ year: 2026, month: 12 });
  });

  it("knows month lengths, leap years included", () => {
    expect(monthRange(2028, 2)).toEqual({ start: "2028-02-01", end: "2028-02-29" });
    expect(monthRange(2026, 12).end).toBe("2026-12-31");
  });

  it("builds a Monday-first grid", () => {
    const grid = buildMonthGrid(2026, 12); // 1 Dec 2026 is a Tuesday
    expect(grid[0][0]).toBeNull();
    expect(grid[0][1]).toBe("2026-12-01");
    expect(grid.every((w) => w.length === 7)).toBe(true);
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
  });
});

describe("notification dates to events", () => {
  const events = notificationToEvents(notification);

  it("creates one event per kind and day, skipping duplicates, TBA and unknown kinds", () => {
    expect(events.map((e) => `${e.kind}:${e.date}`).sort()).toEqual([
      "application_closing:2026-12-24",
      "application_opening:2026-12-01",
      "examination:2027-02-10",
      "result:2027-05-01",
    ]);
  });

  it("marks approximate dates as tentative and links to the notification", () => {
    const result = events.find((e) => e.kind === "result")!;
    expect(result.tentative).toBe(true);
    expect(result.href).toBe("/notifications/kerala-ldc");
    expect(result.key).toBe(`n.${notification.id}.result.2027-05-01`);
  });

  it("leaves cancelled recruitments off the calendar", () => {
    expect(notificationToEvents({ ...notification, lifecycle_status: "cancelled" })).toEqual([]);
  });
});

describe("calendar filters", () => {
  const events = notificationToEvents(notification);
  const central = calendarEntryToEvent({
    id: "99e286ba-15ad-4646-ae47-1667d116258a",
    title: "UPSC Prelims",
    event_type: "examination",
    event_date: "2027-05-24",
    jurisdiction_level: "central",
    category: { slug: "upsc", name: "UPSC" },
  })!;

  it("filters by central, state and type", () => {
    const closing = events.find((e) => e.kind === "application_closing")!;
    expect(matchesFilters(closing, { state: "kerala" })).toBe(true);
    expect(matchesFilters(closing, { state: "tamil-nadu" })).toBe(false);
    expect(matchesFilters(closing, { scope: "central" })).toBe(false);
    expect(matchesFilters(central, { scope: "central", type: "exam" })).toBe(true);
    expect(matchesFilters(central, { state: "kerala" })).toBe(false);
    expect(matchesFilters(closing, { type: "result" })).toBe(false);
    expect(matchesFilters(central, { category: "upsc" })).toBe(true);
  });

  it("puts deadlines before other events on the same day", () => {
    const sameDay = [{ ...central, date: "2026-12-24" }, events.find((e) => e.kind === "application_closing")!];
    expect(sortEvents(sameDay)[0].kind).toBe("application_closing");
  });

  it("places multi-day events on every day inside the month", () => {
    const span = { date: "2026-12-29", endDate: "2027-01-02" };
    expect(eventDaysInRange(span, "2026-12-01", "2026-12-31")).toEqual(["2026-12-29", "2026-12-30", "2026-12-31"]);
    expect(eventDaysInRange(span, "2027-01-01", "2027-01-31")).toEqual(["2027-01-01", "2027-01-02"]);
  });

  it("ignores an end date that is not after the start", () => {
    const e = calendarEntryToEvent({
      id: "552433d8-e7ea-4f49-8ab5-33d9e934d4d3",
      title: "x",
      event_type: "nonsense",
      event_date: "2027-01-05",
      end_date: "2027-01-01",
      jurisdiction_level: "state",
      state: kerala,
    })!;
    expect(e.endDate).toBeNull();
    expect(e.kind).toBe("other");
    expect(e.stateSlug).toBe("kerala");
  });
});

describe("add to calendar", () => {
  const event = calendarEntryToEvent({
    id: "552433d8-e7ea-4f49-8ab5-33d9e934d4d3",
    title: "Kerala PSC, Degree Level; Prelims",
    event_type: "examination",
    event_date: "2026-12-29",
    end_date: "2026-12-31",
    date_precision: "tentative",
    jurisdiction_level: "state",
    state: kerala,
    exam: { slug: "kerala-psc-degree-level" },
  })!;

  it("writes an all-day .ics event with an exclusive end date and a reminder", () => {
    const ics = buildIcs(event, "https://highscorepaper.com", new Date("2026-12-21T07:00:00Z"));
    expect(ics).toContain("DTSTART;VALUE=DATE:20261229");
    expect(ics).toContain("DTEND;VALUE=DATE:20270101");
    expect(ics).toContain("SUMMARY:Exam: Kerala PSC\\, Degree Level\\; Prelims");
    expect(ics).toContain("UID:c.552433d8-e7ea-4f49-8ab5-33d9e934d4d3@highscorepaper.com");
    expect(ics).toContain("TRIGGER:-P1D");
    expect(ics.split("\r\n").every((line) => line.length <= 75)).toBe(true);
  });

  it("escapes ICS text", () => {
    expect(escapeIcsText("a\\b;c,d\ne")).toBe("a\\\\b\\;c\\,d\\ne");
  });

  it("builds a Google Calendar link for the same days", () => {
    const url = new URL(googleCalendarUrl(event, "https://highscorepaper.com"));
    expect(url.hostname).toBe("calendar.google.com");
    expect(url.searchParams.get("dates")).toBe("20261229/20270101");
    expect(url.searchParams.get("details")).toContain("Tentative");
  });
});

describe("syllabus tracker storage", () => {
  it("round-trips progress and ignores bad data", () => {
    const done = new Set(["a", "b"]);
    expect(parseProgress(serializeProgress(done))).toEqual(done);
    expect(parseProgress("not json").size).toBe(0);
    expect(parseProgress(JSON.stringify({ v: 2, done: ["a"] })).size).toBe(0);
    expect(parseProgress(JSON.stringify({ v: 1, done: ["a", 5, null] }))).toEqual(new Set(["a"]));
  });

  it("counts only topics that still exist", () => {
    expect(countDone(new Set(["a", "gone"]), ["a", "b", "c"])).toBe(1);
    expect(percent(1, 3)).toBe(33);
    expect(percent(0, 0)).toBe(0);
  });

  it("keeps the most recent tracker first and drops empty ones", () => {
    const first = { slug: "upsc-cse", title: "UPSC", done: 2, total: 10, updatedAt: "x" };
    const second = { slug: "ssc-cgl", title: "SSC", done: 1, total: 5, updatedAt: "y" };
    const list = upsertIndex(upsertIndex([], first), second);
    expect(list.map((e) => e.slug)).toEqual(["ssc-cgl", "upsc-cse"]);
    expect(upsertIndex(list, { ...first, done: 0 }).map((e) => e.slug)).toEqual(["ssc-cgl"]);
    expect(parseIndex(JSON.stringify([{ slug: "../evil", title: "x", done: 1, total: 1 }]))).toEqual([]);
  });
});

describe("syllabus structure", () => {
  it("orders subjects, groups topics by unit and keeps loose topics first", () => {
    const subjects = assembleSubjects(
      [
        { id: "s2", title: "Mains", slug: "mains", sort_order: 2 },
        { id: "s1", title: "Prelims", slug: "prelims", sort_order: 1 },
      ],
      [{ id: "u1", subject_id: "s1", title: "Unit A", sort_order: 1 }],
      [
        { id: "t2", subject_id: "s1", unit_id: "u1", title: "In unit", slug: "in-unit", sort_order: 1 },
        { id: "t1", subject_id: "s1", unit_id: null, title: "Loose", slug: "loose", sort_order: 2 },
      ]
    );
    expect(subjects.map((s) => s.id)).toEqual(["s1", "s2"]);
    expect(subjects[0].units.map((u) => u.title)).toEqual([null, "Unit A"]);
    expect(subjects[1].units).toEqual([]);
  });
});
