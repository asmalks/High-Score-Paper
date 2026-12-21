import { describe, it, expect } from "vitest";
import { correctionReportSchema } from "@/lib/validators/schemas";
import { isRateLimited } from "@/lib/security/request-guard";

const valid = {
  content_type: "notification",
  content_title: "SSC CGL 2026",
  page_path: "/notifications/ssc-cgl-2026",
  field: "Last date / closing date",
  correct_value: "Extended to 15 January 2027",
};

describe("correction report validation", () => {
  it("accepts a minimal report", () => {
    expect(correctionReportSchema.safeParse(valid).success).toBe(true);
  });

  it("requires what is wrong and the correct value", () => {
    expect(correctionReportSchema.safeParse({ ...valid, field: "" }).success).toBe(false);
    expect(correctionReportSchema.safeParse({ ...valid, correct_value: " " }).success).toBe(false);
  });

  it("rejects non-http source links and off-site page paths", () => {
    expect(correctionReportSchema.safeParse({ ...valid, source_url: "javascript:alert(1)" }).success).toBe(false);
    expect(correctionReportSchema.safeParse({ ...valid, source_url: "https://ssc.gov.in/notice.pdf" }).success).toBe(true);
    expect(correctionReportSchema.safeParse({ ...valid, page_path: "https://evil.example" }).success).toBe(false);
  });

  it("rejects unknown content types", () => {
    expect(correctionReportSchema.safeParse({ ...valid, content_type: "admin_users" }).success).toBe(false);
  });
});

describe("rate limiter", () => {
  it("blocks after the limit within the window and resets after it", () => {
    const key = `test:${Math.random()}`;
    const t0 = 1_000_000;
    for (let i = 0; i < 3; i++) expect(isRateLimited(key, 3, 1000, t0 + i)).toBe(false);
    expect(isRateLimited(key, 3, 1000, t0 + 10)).toBe(true);
    expect(isRateLimited(key, 3, 1000, t0 + 2000)).toBe(false);
  });
});
