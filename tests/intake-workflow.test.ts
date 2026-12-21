import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { parseNotificationDraft } from "@/lib/intake/notification-format";
import {
  buildDraftPayload,
  canPublish,
  describeChanges,
  diffForUpdate,
  findDuplicateCandidates,
  requiredChecks,
  titleSimilarity,
  verifyBlockers,
  type IntakeReferences,
} from "@/lib/intake/build";
import { aiDraftGate, publishRequirementError, verificationAfterEdit } from "@/lib/intake/publish-rules";

const refs: IntakeReferences = {
  states: [{ id: "st-kl", name: "Kerala", slug: "kerala" }],
  uts: [{ id: "ut-dl", name: "Delhi", slug: "delhi" }],
  categories: [{ id: "cat-psc", name: "State PSC", slug: "state-psc" }],
  organisations: [{ id: "org-kpsc", name: "Kerala Public Service Commission", slug: "kerala-psc", short_name: "Kerala PSC" }],
};
const reply = readFileSync("tests/fixtures/ai-notification-reply.txt", "utf-8");
const parsed = parseNotificationDraft(reply, { officialHosts: ["keralapsc.gov.in"] });
const payload = buildDraftPayload(parsed, refs);

describe("AI reply → draft", () => {
  it("maps names to our ids and always saves as an unpublished draft", () => {
    const n = payload.notification;
    expect(n.state_id).toBe("st-kl");
    expect(n.job_category_id).toBe("cat-psc");
    expect(n.organisation_id).toBe("org-kpsc");
    expect(n.publication_status).toBe("draft");
    expect(n.slug).toBe("kerala-psc-lower-division-clerk-recruitment-2026");
    expect(n.selection_process_html).toBe("<ol><li>Written test (OMR)</li><li>Document verification</li></ol>");
  });

  it("says when a name couldn't be matched instead of guessing", () => {
    const p = buildDraftPayload(parseNotificationDraft(reply.replace("State or UT: Kerala", "State or UT: Keralam Pradesh")), refs);
    expect(p.notification.state_id).toBeNull();
    expect(p.mappingNotes.some((m) => m.includes("wasn't found"))).toBe(true);
  });
});

describe("verify gate", () => {
  const checks = requiredChecks(payload.notification, payload.tables);

  it("asks for every key field that has a value, and every non-empty table", () => {
    const keys = checks.map((c) => c.key);
    expect(keys).toEqual(expect.arrayContaining(["application_closing_date", "official_notification_pdf_url", "total_vacancies", "table:vacancies", "table:fees", "table:dates", "table:eligibility"]));
    // Exam date is TBA: nothing to check.
    expect(keys).not.toContain("exam_date");
  });

  it("stays locked until every check is ticked", () => {
    const some = Object.fromEntries(checks.slice(1).map((c) => [c.key, true]));
    expect(canPublish(verifyBlockers(payload.notification, payload.tables, some))).toBe(false);
    const all = Object.fromEntries(checks.map((c) => [c.key, true]));
    expect(canPublish(verifyBlockers(payload.notification, payload.tables, all))).toBe(true);
  });

  it("can never pass without the official PDF, even with every tick", () => {
    const noPdf = { ...payload.notification, official_notification_pdf_url: null };
    const all = Object.fromEntries(requiredChecks(noPdf, payload.tables).map((c) => [c.key, true]));
    const b = verifyBlockers(noPdf, payload.tables, all);
    expect(b.missingPdf).toBe(true);
    expect(canPublish(b)).toBe(false);
  });

  it("ignores ticks for checks that don't exist (a page can't skip one)", () => {
    const b = verifyBlockers(payload.notification, payload.tables, { made_up: true });
    expect(b.unticked.length).toBe(checks.length);
  });
});

describe("update from source", () => {
  const live = { ...payload.notification };
  const liveTables = payload.tables;

  it("shows only what changed, as old → new", () => {
    const corrigendum = reply.replace("Last date: 2026-12-24", "Last date: 31/12/2026").replace("| Lower Division Clerk | Reserved | 400 |", "| Lower Division Clerk | Reserved | 450 |");
    const incoming = buildDraftPayload(parseNotificationDraft(corrigendum), refs);
    const changes = diffForUpdate(live, liveTables, incoming);
    expect(changes.map((c) => c.key)).toEqual(["application_closing_date", "table:vacancies"]);
    expect(changes[0]).toMatchObject({ before: "2026-12-24", after: "2026-12-31", critical: true });
    expect(describeChanges(changes)).toBe("Last date: 2026-12-24 → 2026-12-31\nVacancies table updated.");
  });

  it("doesn't treat fields left out of a short corrigendum reply as deletions", () => {
    const short = "=== NOTIFICATION ===\nLast date: 2027-01-05\n=== END ===";
    const changes = diffForUpdate(live, liveTables, buildDraftPayload(parseNotificationDraft(short), refs));
    expect(changes.map((c) => c.key)).toEqual(["application_closing_date"]);
  });

  it("finds nothing when the reply matches the live page", () => {
    expect(diffForUpdate(live, liveTables, payload)).toEqual([]);
  });
});

describe("duplicate check", () => {
  const existing = [
    { id: "a", title: "Kerala PSC LDC Recruitment 2026", slug: "kerala-psc-ldc-2026", publication_status: "published", advertisement_number: "CATEGORY NO: 123/2026" },
    { id: "b", title: "SSC CGL 2026 Notification", slug: "ssc-cgl-2026", publication_status: "published", advertisement_number: null },
  ];

  it("matches the same advertisement number written differently", () => {
    const d = findDuplicateCandidates({ title: "Something else", advertisement_number: "Category No. 123/2026" }, existing);
    expect(d.map((x) => [x.id, x.reason])).toEqual([["a", "Same advertisement number"]]);
  });

  it("matches near-identical titles but not different exams", () => {
    expect(findDuplicateCandidates({ title: "SSC CGL 2026 Recruitment Notification" }, existing).map((x) => x.id)).toEqual(["b"]);
    expect(findDuplicateCandidates({ title: "SSC CHSL 2026" }, existing)).toEqual([]);
    expect(titleSimilarity("SSC CGL 2026", "SSC CGL 2025")).toBeLessThan(0.8);
  });
});

describe("publish rules", () => {
  it("needs a summary and the official PDF", () => {
    expect(publishRequirementError({ short_description: "x", official_notification_pdf_url: "" })).toContain("official notification PDF");
    expect(publishRequirementError({ short_description: " ", official_notification_pdf_url: "https://a.gov.in/x.pdf" })).toContain("summary");
    expect(publishRequirementError({ short_description: "x", official_notification_pdf_url: "https://a.gov.in/x.pdf" })).toBeNull();
  });

  it("sends unchecked AI drafts to Verify, but leaves manual and already-live ones alone", () => {
    expect(aiDraftGate({ drafted_with_ai: true, publication_status: "draft", last_verified_at: null }, "published")).toContain("Verify");
    expect(aiDraftGate({ drafted_with_ai: true, publication_status: "draft", last_verified_at: "2026-12-01" }, "published")).toBeNull();
    expect(aiDraftGate({ drafted_with_ai: false, publication_status: "draft" }, "published")).toBeNull();
    expect(aiDraftGate({ drafted_with_ai: true, publication_status: "published" }, "published")).toBeNull();
    expect(aiDraftGate({ drafted_with_ai: true, publication_status: "draft" }, "draft")).toBeNull();
  });

  it("clears an earlier check when an editor changes a key detail, not for other edits", () => {
    const before = { last_verified_at: "2026-12-01T10:00:00Z", application_closing_date: "2026-12-24", job_location: "Kerala" };
    expect(verificationAfterEdit(before, { application_closing_date: "2026-12-31" })).toEqual({ last_verified_at: null, verified_by_name: null });
    expect(verificationAfterEdit(before, { application_closing_date: "2026-12-24", job_location: "All districts" })).toEqual({});
    expect(verificationAfterEdit({ last_verified_at: null }, { application_closing_date: "x" })).toEqual({});
  });
});
