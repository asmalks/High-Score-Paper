import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { sanitizeRichHtml, extractHeadingsAndAddIds, validateUploadFile } from "@/lib/security/sanitize";
import { slugify, isSafeExternalUrl, buildPageMetadata } from "@/lib/seo/metadata";
import { calculateLifecycleStatus } from "@/lib/auth/rbac";
import { leadSubmissionSchema, notificationSchema } from "@/lib/validators/schemas";
import { INDIA_STATES, INDIA_UNION_TERRITORIES, DEFAULT_QUALIFICATIONS } from "@/lib/constants/india-geography";
import { ENTITY_REGISTRY } from "@/lib/admin/entity-registry";
import {
  queryPreviewNotifications,
  queryPreviewNotificationBySlug,
  queryPreviewExamBySlug,
  queryPreviewGlobalSearch,
} from "@/lib/preview/preview-queries";

describe("Security: HTML Sanitization & File Upload Validation", () => {
  it("strips script tags and inline event handlers from rich HTML", () => {
    const dirty = `<h2>Syllabus</h2><p onclick="alert(1)">Notes</p><script>evil()</script><a href="https://ssc.gov.in" target="_blank">SSC</a>`;
    const clean = sanitizeRichHtml(dirty);
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("onclick");
    expect(clean).toContain('rel="noopener noreferrer"');
    expect(clean).toContain("<h2>Syllabus</h2>");
  });

  it("strips script URLs, event handlers, embeds and inline styles", () => {
    const clean = sanitizeRichHtml(
      '<a href="javascript:alert(1)">x</a><a href=" JaVaScRiPt:alert(1)">y</a>' +
        '<img src="x" onerror="alert(1)"><img src="data:text/html,<script>alert(1)</script>">' +
        '<iframe src="https://evil.example"></iframe><svg><script>alert(1)</script></svg>' +
        '<p style="position:fixed">t</p><style>body{display:none}</style><form action="/x"><input></form>',
    );
    expect(clean.toLowerCase()).not.toContain("javascript:");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("data:");
    expect(clean).not.toMatch(/<(iframe|svg|script|style|form|input)/i);
    expect(clean).not.toContain("style=");
    expect(clean).toContain("<p>t</p>");
  });

  it("keeps the formatting editors use", () => {
    const html =
      '<h3 id="a">H</h3><table><thead><tr><th scope="col">A</th></tr></thead><tbody><tr><td colspan="2">1</td></tr></tbody></table>' +
      '<a href="https://keralapsc.gov.in/x.pdf" target="_blank">PDF</a><img src="https://x.supabase.co/a.png" alt="a">';
    const clean = sanitizeRichHtml(html);
    expect(clean).toContain('<th scope="col">A</th>');
    expect(clean).toContain('<td colspan="2">1</td>');
    expect(clean).toContain('<a href="https://keralapsc.gov.in/x.pdf" target="_blank" rel="noopener noreferrer">PDF</a>');
    expect(clean).toContain('<img src="https://x.supabase.co/a.png" alt="a" />');
  });

  it("extracts headings and injects anchor IDs for Table of Contents", () => {
    const { html, headings } = extractHeadingsAndAddIds("<h2>Exam Pattern</h2><h3>Tier I</h3>");
    expect(headings).toHaveLength(2);
    expect(headings[0]).toEqual({ id: "exam-pattern", text: "Exam Pattern", level: 2 });
    expect(html).toContain('id="exam-pattern"');
  });

  it("rejects executable uploads and enforces bucket rules", () => {
    expect(
      validateUploadFile({
        fileName: "payload.exe",
        mimeType: "application/x-msdownload",
        sizeBytes: 1024,
        bucket: "public-media",
      }).valid
    ).toBe(false);

    expect(
      validateUploadFile({
        fileName: "notice.pdf",
        mimeType: "application/pdf",
        sizeBytes: 2048,
        bucket: "public-media",
      }).valid
    ).toBe(false);

    expect(
      validateUploadFile({
        fileName: "ssc-pyq-2025.pdf",
        mimeType: "application/pdf",
        sizeBytes: 2048,
        bucket: "public-resources",
      }).valid
    ).toBe(true);
  });
});

describe("SEO & URL Safety", () => {
  it("generates clean slugs and blocks unsafe external URLs", () => {
    expect(slugify("SSC CGL 2026 & CHSL!")).toBe("ssc-cgl-2026-and-chsl");
    expect(isSafeExternalUrl("https://upsc.gov.in")).toBe(true);
    expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeExternalUrl("data:text/html,hi")).toBe(false);
  });

  it("sets noindex on combinatorial filter metadata", () => {
    const meta = buildPageMetadata({
      title: "Filtered Jobs",
      description: "Filtered view",
      path: "/government-jobs",
      noIndex: true,
    });
    expect(meta.robots).toMatchObject({ index: false, follow: true });
  });
});

describe("Validation & Lifecycle Logic", () => {
  it("validates Indian mobile numbers and mandatory consent for leads", () => {
    const invalid = leadSubmissionSchema.safeParse({
      name: "Ananya",
      mobile_number: "12345",
      target_exam_text: "UPSC CSE",
      source_page: "/exams/upsc",
      consent_given: false,
    });
    expect(invalid.success).toBe(false);

    const valid = leadSubmissionSchema.safeParse({
      name: "Ananya",
      mobile_number: "9876543210",
      target_exam_text: "UPSC CSE",
      source_page: "/exams/upsc",
      consent_given: true,
    });
    expect(valid.success).toBe(true);
  });

  it("allows incomplete notification drafts and computes lifecycle status", () => {
    const draft = notificationSchema.safeParse({
      title: "Kerala PSC Draft Notice",
      slug: "kerala-psc-draft",
      publication_status: "draft",
    });
    expect(draft.success).toBe(true);

    expect(
      calculateLifecycleStatus({
        openingDate: "2020-01-01",
        closingDate: "2020-02-01",
      })
    ).toBe("application_closed");

    expect(
      calculateLifecycleStatus({
        openingDate: "2020-01-01",
        closingDate: "2020-02-01",
        manualStatus: "application_open",
        overrideReason: "Deadline extended via corrigendum",
      })
    ).toBe("application_open");
  });
});

describe("PRD Completeness Checks", () => {
  it("contains all 28 Indian States, 8 Union Territories, and 9 Qualifications", () => {
    expect(INDIA_STATES).toHaveLength(28);
    expect(INDIA_UNION_TERRITORIES).toHaveLength(8);
    expect(DEFAULT_QUALIFICATIONS).toHaveLength(9);
  });

  it("registers CMS entities with RBAC permissions and revalidation scopes", () => {
    expect(ENTITY_REGISTRY.leads.requiredPermission).toBe("can_manage_leads");
    expect(ENTITY_REGISTRY.advertisements.requiredPermission).toBe("can_manage_ads");
    expect(ENTITY_REGISTRY.website_settings.superAdminOnly).toBe(true);
  });

  it("includes version-controlled SQL migrations with RLS enabled", () => {
    const m4 = fs.readFileSync(
      path.join(process.cwd(), "supabase", "migrations", "0004_business_search_and_rls.sql"),
      "utf-8"
    );
    expect(m4).toContain("ENABLE ROW LEVEL SECURITY");
    expect(m4).toContain("public.global_search");
  });

  it("provides full local preview dataset across notifications, exams, syllabus, and global search", () => {
    const central = queryPreviewNotifications({ jurisdiction: "central" });
    expect(central.total).toBeGreaterThan(0);

    const kerala = queryPreviewNotifications({ stateSlug: "kerala" });
    expect(kerala.total).toBeGreaterThan(0);

    const detail = queryPreviewNotificationBySlug("ssc-cgl-sample-preview");
    expect(detail).not.toBeNull();

    const examDetail = queryPreviewExamBySlug("ssc-cgl");
    expect(examDetail?.syllabuses.length).toBeGreaterThan(0);

    const search = queryPreviewGlobalSearch("SSC");
    expect(search.length).toBeGreaterThan(0);
  });
});
