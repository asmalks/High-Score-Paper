import { describe, it, expect } from "vitest";
import { existsSync } from "fs";
import { join } from "path";
import { MAIN_MENU, withCmsExtras, isEntryActive } from "@/components/public/nav-config";

const byId = (id: string) => MAIN_MENU.find((e) => e.id === id)!;

describe("main menu", () => {
  it("keeps Previous Papers as its own top-level link", () => {
    const papers = byId("papers");
    expect(papers.href).toBe("/previous-papers");
    expect(papers.children).toBeUndefined();
  });

  it("puts GK and Current Affairs side by side under Prepare, each explained", () => {
    const prepare = byId("prepare").children!;
    const gk = prepare.find((c) => c.href === "/gk");
    const ca = prepare.find((c) => c.href === "/current-affairs");
    expect(gk?.hint).toBeTruthy();
    expect(ca?.hint).toBeTruthy();
  });

  it("leaves Study Materials out until it has content", () => {
    const hrefs = MAIN_MENU.flatMap((e) => [e.href, ...(e.children ?? []).map((c) => c.href)]);
    expect(hrefs).not.toContain("/study-materials");
  });

  it("links only to pages that exist", () => {
    const hrefs = new Set(MAIN_MENU.flatMap((e) => [e.href, ...(e.children ?? []).map((c) => c.href)]));
    for (const href of hrefs) {
      const page = join(process.cwd(), "src", "app", "(public)", ...href.split("/").filter(Boolean), "page.tsx");
      expect(existsSync(page), href).toBe(true);
    }
  });

  it("adds unknown CMS header links to More, skips ones already in the menu, and renames the CTA", () => {
    const { menu, cta } = withCmsExtras([
      { label: "Home", href: "/", is_external: false },
      { label: "Syllabus", href: "/exams", is_external: false },
      { label: "Talk to a mentor", href: "/contact", is_external: false },
      { label: "Kerala PSC Rank Lists", href: "/kerala-psc-rank-lists", is_external: false },
    ]);
    const more = menu.find((e) => e.id === "more")!.children!.map((c) => c.label);
    expect(more).toContain("Kerala PSC Rank Lists");
    expect(more).not.toContain("Syllabus");
    expect(more).not.toContain("Home");
    expect(cta.label).toBe("Talk to a mentor");
  });

  it("highlights the right section for nested pages", () => {
    expect(isEntryActive(byId("jobs"), "/notifications/some-job")).toBe(true);
    expect(isEntryActive(byId("jobs"), "/exam-calendar")).toBe(true);
    expect(isEntryActive(byId("prepare"), "/current-affairs/daily")).toBe(true);
    expect(isEntryActive(byId("exams"), "/exams-something")).toBe(false);
  });
});
