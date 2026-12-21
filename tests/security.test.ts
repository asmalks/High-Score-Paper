import { describe, it, expect, afterEach, vi } from "vitest";
import {
  createPreviewSessionValue,
  passcodeMatches,
  previewAdminEnabled,
  previewPasscodeRequired,
  readPreviewSession,
} from "@/lib/auth/preview-session";
import { turnstileMode, verifyTurnstile } from "@/lib/security/request-guard";
import { normaliseChildren } from "@/lib/notifications/children";

afterEach(() => vi.unstubAllEnvs());

describe("preview admin session", () => {
  it("works locally without a passcode, with a signed cookie", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("PREVIEW_ADMIN_PASSCODE", "");
    expect(previewAdminEnabled()).toBe(true);
    expect(previewPasscodeRequired()).toBe(false);
    expect(readPreviewSession(createPreviewSessionValue("content_manager"))).toBe("content_manager");
  });

  it("rejects the old hand-typed cookie and edited or expired values", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(readPreviewSession("super_admin")).toBeNull();
    const value = createPreviewSessionValue("content_manager");
    expect(readPreviewSession(value.replace("content_manager", "super_admin"))).toBeNull();
    expect(readPreviewSession(value.slice(0, -2) + "xx")).toBeNull();
    const old = createPreviewSessionValue("super_admin", Date.now() - 13 * 60 * 60 * 1000);
    expect(readPreviewSession(old)).toBeNull();
  });

  it("is switched off on a deployed build without a passcode", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PREVIEW_ADMIN_PASSCODE", "");
    expect(previewAdminEnabled()).toBe(false);
    expect(readPreviewSession(createPreviewSessionValue("super_admin"))).toBeNull();
    expect(passcodeMatches("")).toBe(false);
  });

  it("on a deployed build with a passcode, needs the exact passcode", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PREVIEW_ADMIN_PASSCODE", "correct-horse-battery");
    expect(previewAdminEnabled()).toBe(true);
    expect(passcodeMatches("correct-horse-battery")).toBe(true);
    expect(passcodeMatches("correct-horse-batter")).toBe(false);
    expect(passcodeMatches(undefined)).toBe(false);
    // A cookie signed with another key (e.g. the local dev key) isn't accepted.
    vi.stubEnv("PREVIEW_ADMIN_PASSCODE", "");
    vi.stubEnv("NODE_ENV", "development");
    const devCookie = createPreviewSessionValue("super_admin");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PREVIEW_ADMIN_PASSCODE", "correct-horse-battery");
    expect(readPreviewSession(devCookie)).toBeNull();
  });

  it("refuses a short passcode on a deployed build", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PREVIEW_ADMIN_PASSCODE", "1234");
    expect(previewAdminEnabled()).toBe(false);
  });
});

describe("bot check", () => {
  it("is skipped only while the site runs on preview data", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect(turnstileMode()).toBe("skip-local");
    expect(await verifyTurnstile(undefined)).toBe(true);
  });

  it("can't be skipped by leaving the token out once it is configured", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    expect(turnstileMode()).toBe("verify");
    expect(await verifyTurnstile(undefined)).toBe(false);
    expect(await verifyTurnstile("")).toBe(false);
  });
});

describe("notification child rows", () => {
  it("cleans editor input: blank rows dropped, numbers and dates typed, only sent sets returned", () => {
    const out = normaliseChildren({
      vacancies: [{ post_name: "Clerk", category_name: "", vacancy_count: "12" }, { post_name: "  " }],
      dates: [{ event_label: "Last date", exact_date: "2026-12-31" }, { event_label: "Exam", exact_date: "31/12/2026" }],
      fees: "not a list",
    });
    expect(Object.keys(out).sort()).toEqual(["dates", "vacancies"]);
    expect(out.vacancies).toEqual([{ post_name: "Clerk", category_name: "Total", vacancy_count: 12, vacancy_note: null, pay_level: null }]);
    expect(out.dates?.map((d) => [d.exact_date, d.date_precision])).toEqual([["2026-12-31", "exact"], [null, "tba"]]);
  });
});
