import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import {
  buildNotificationPrompt,
  eventTypeFor,
  listToHtml,
  matchByName,
  NOTIFICATION_FIELDS,
  parseFlexibleDate,
  parseNotificationDraft,
} from "@/lib/intake/notification-format";

const reply = readFileSync("tests/fixtures/ai-notification-reply.txt", "utf-8");

describe("notification format: parsing an AI reply", () => {
  const parsed = parseNotificationDraft(reply, { officialHosts: ["keralapsc.gov.in"] });

  it("reads every field, ignoring code fences, bold labels and chatter around the block", () => {
    expect(parsed.errors).toEqual([]);
    expect(parsed.values.title).toBe("Kerala PSC Lower Division Clerk Recruitment 2026");
    expect(parsed.values.jurisdiction_level).toBe("state");
    expect(parsed.values.place).toBe("Kerala");
    expect(parsed.values.total_vacancies).toBe(1200);
    expect(parsed.values.application_mode).toBe("Online");
  });

  it("normalises every date format to YYYY-MM-DD and treats TBA as empty", () => {
    expect(parsed.values.notification_release_date).toBe("2026-11-15");
    expect(parsed.values.application_opening_date).toBe("2026-11-15");
    expect(parsed.values.application_closing_date).toBe("2026-12-24");
    expect(parsed.values.exam_date).toBeNull();
  });

  it("reads tables, skipping header and markdown separator rows", () => {
    expect(parsed.vacancies).toHaveLength(2);
    expect(parsed.vacancies[0]).toMatchObject({ post_name: "Lower Division Clerk", category_name: "General", vacancy_count: 800 });
    expect(parsed.fees).toEqual([{ applicant_category: "All candidates", fee_display_text: "Nil", exemption_note: "No fee for Kerala PSC" }]);
    expect(parsed.dates.map((d) => [d.event_type, d.exact_date])).toEqual([
      ["admit_card", null],
      ["examination", "2027-03-20"],
    ]);
    expect(parsed.eligibility).toHaveLength(1);
  });

  it("reads lists and drops 'Not mentioned'", () => {
    expect(parsed.lists.selection).toEqual(["Written test (OMR)", "Document verification"]);
    expect(parsed.lists.howToApply).toHaveLength(2);
    expect(parsed.lists.documents).toEqual([]);
  });

  it("accepts government domains without warnings", () => {
    expect(parsed.warnings.filter((w) => w.includes("government domain"))).toEqual([]);
  });
});

describe("notification format: problems are caught", () => {
  it("flags missing required fields, bad dates, bad links and reversed dates", () => {
    const p = parseNotificationDraft(`=== NOTIFICATION ===
Title: Test
Level: state
Application opens: 2026-12-30
Last date: 2026-12-01
Exam date: 31/02/2027
Official notification PDF: www.example.com/a.pdf
=== END ===`);
    expect(p.errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining("Exam date"),
        expect.stringContaining("Official notification PDF"),
        expect.stringContaining("Conducting body is missing"),
        expect.stringContaining("Summary is missing"),
        expect.stringContaining("State or UT is missing"),
        expect.stringContaining("Application opens is after Last date"),
      ])
    );
  });

  it("warns about unofficial links and vacancy totals that don't add up", () => {
    const p = parseNotificationDraft(`=== NOTIFICATION ===
Title: Test
Conducting body: X
Level: central
Total vacancies: 10
Official notification PDF: https://coaching-site.example.com/x.pdf
Summary: x
--- VACANCIES ---
A | UR | 4 | -
=== END ===`);
    expect(p.errors).toEqual([]);
    expect(p.warnings.some((w) => w.includes("coaching-site.example.com"))).toBe(true);
    expect(p.warnings.some((w) => w.includes("add up to 4"))).toBe(true);
  });

  it("rejects text that isn't our format at all", () => {
    expect(parseNotificationDraft("Hello! Here is a summary of the notification.").errors[0]).toContain("doesn't look like our format");
  });
});

describe("format helpers", () => {
  it("parses common Indian date styles and rejects impossible dates", () => {
    expect(parseFlexibleDate("01.01.2026")).toBe("2026-01-01");
    expect(parseFlexibleDate("December 5, 2026")).toBe("2026-12-05");
    expect(parseFlexibleDate("5th Dec 2026")).toBe("2026-12-05");
    expect(parseFlexibleDate("31/02/2026")).toBeNull();
    expect(parseFlexibleDate("soon")).toBeNull();
  });

  it("maps event wording to date types", () => {
    expect(eventTypeFor("Hall ticket download")).toBe("admit_card");
    expect(eventTypeFor("Last date for fee payment")).toBe("fee_payment_deadline");
    expect(eventTypeFor("Rank list")).toBe("result");
    expect(eventTypeFor("OMR test")).toBe("examination");
  });

  it("escapes list items into HTML", () => {
    expect(listToHtml(["<b>x</b>", "y & z"])).toBe("<ol><li>&lt;b&gt;x&lt;/b&gt;</li><li>y &amp; z</li></ol>");
  });

  it("matches taxonomy names loosely but not on tiny fragments", () => {
    const items = [
      { id: "1", name: "Kerala", slug: "kerala" },
      { id: "2", name: "State PSC", slug: "state-psc" },
      { id: "3", name: "Kerala Public Service Commission", slug: "kerala-psc", short_name: "Kerala PSC" },
    ];
    expect(matchByName(items, "kerala")?.id).toBe("1");
    expect(matchByName(items, "state-psc")?.id).toBe("2");
    expect(matchByName(items, "Kerala PSC")?.id).toBe("3");
    expect(matchByName(items, "ut")).toBeNull();
  });

  it("the prompt lists every field label once, in page order", () => {
    const prompt = buildNotificationPrompt();
    for (const f of NOTIFICATION_FIELDS) expect(prompt).toContain(`${f.label}:`);
    expect(prompt.indexOf("Title:")).toBeLessThan(prompt.indexOf("Last date:"));
    // The prompt itself must parse back as our format (labels only, no values).
    expect(parseNotificationDraft(prompt).warnings.filter((w) => w.startsWith("Unknown"))).toEqual([]);
  });
});
