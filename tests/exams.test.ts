import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { MAX_COMPARE, readCompareSlugs } from "@/lib/exams/compare";
import { EXAM_CATEGORY_GUIDES } from "@/lib/content/exam-category-guides";

describe("exam comparison query", () => {
  it("keeps valid unique slugs up to the limit", () => {
    expect(readCompareSlugs("ssc-cgl,upsc-cse,ssc-cgl")).toEqual(["ssc-cgl", "upsc-cse"]);
    expect(readCompareSlugs("a,b,c,d")).toHaveLength(MAX_COMPARE);
  });

  it("drops anything that isn't a slug", () => {
    expect(readCompareSlugs("SSC,<script>,ok-slug, ,../x")).toEqual(["ok-slug"]);
    expect(readCompareSlugs(undefined)).toEqual([]);
  });
});

describe("exam category guides", () => {
  it("have unique slugs that exist as categories in the database seed", () => {
    const slugs = EXAM_CATEGORY_GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const migration = readFileSync("supabase/migrations/0008_exam_roadmap_fields.sql", "utf-8");
    for (const slug of slugs) expect(migration).toContain(`'${slug}'`);
  });

  it("link only to https official sites", () => {
    for (const g of EXAM_CATEGORY_GUIDES) {
      for (const site of g.officialSites) expect(site.url.startsWith("https://")).toBe(true);
    }
  });
});
