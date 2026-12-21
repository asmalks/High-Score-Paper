/**
 * Publishing rules shared by the editor, the bulk actions and the intake screens.
 *
 * - A notification can't go live without a summary and the official PDF (P1.3).
 * - "Checked against the official notification" (last_verified_at) is only set
 *   by the Verify screen or Update from source, never by publishing.
 * - A draft made from an AI reply can only be published from the Verify screen.
 * - Editing a key detail in the editor clears an earlier check, so the public
 *   page never claims a check that didn't cover the current values.
 */
import { CRITICAL_FIELD_KEYS } from "@/lib/intake/notification-format";

type Row = Record<string, unknown>;

export function publishRequirementError(input: { short_description?: string | null; official_notification_pdf_url?: string | null }): string | null {
  if (!input.short_description || !input.short_description.trim()) {
    return "Add a short summary before publishing.";
  }
  if (!input.official_notification_pdf_url || !input.official_notification_pdf_url.trim()) {
    return "Add the official notification PDF link before publishing. Candidates need the original document to check every detail.";
  }
  return null;
}

export function aiDraftGate(before: Row, nextStatus: string | undefined): string | null {
  if (nextStatus !== "published") return null;
  if (before.publication_status === "published") return null;
  if (before.drafted_with_ai === true && !before.last_verified_at) {
    return "This draft came from an AI reply. Publish it from Content Intake → Verify, where each key detail is checked against the official PDF.";
  }
  return null;
}

function same(a: unknown, b: unknown): boolean {
  const norm = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
  return norm(a) === norm(b);
}

/** Fields to write so the "checked" line stays honest after an editor save. */
export function verificationAfterEdit(before: Row, input: Row): Row {
  if (!before.last_verified_at) return {};
  const changed = CRITICAL_FIELD_KEYS.some((k) => k in input && !same(before[k], input[k]));
  return changed ? { last_verified_at: null, verified_by_name: null } : {};
}
