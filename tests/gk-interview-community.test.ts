import { describe, it, expect } from "vitest";
import { isAllowedCommunityUrl, parseQuiz } from "@/lib/gk/content";
import { pickRelevantChannels, type CommunityChannel } from "@/lib/data/community";
import { splitQuestions } from "@/lib/data/interview";
import { groupBySubject } from "@/lib/data/gk";
import { interviewExperienceSchema } from "@/lib/validators/schemas";

describe("GK quiz format", () => {
  it("parses questions, options, the starred answer and the explanation", () => {
    const { questions, problems } = parseQuiz(`Q: Which is the longest river in Kerala?
A) Bharathapuzha
B) Periyar *
C) Pamba
Why: Periyar is about 244 km long.

Q2. Capital of Kerala?
A. Kochi
B. Thiruvananthapuram*`);
    expect(problems).toEqual([]);
    expect(questions).toHaveLength(2);
    expect(questions[0]).toEqual({
      question: "Which is the longest river in Kerala?",
      options: ["Bharathapuzha", "Periyar", "Pamba"],
      answer: 1,
      explanation: "Periyar is about 244 km long.",
    });
    expect(questions[1].answer).toBe(1);
    expect(questions[1].options[1]).toBe("Thiruvananthapuram");
  });

  it("skips broken questions and explains why", () => {
    const { questions, problems } = parseQuiz(`Q: No answer marked
A) One
B) Two

Q: Two answers
A) One *
B) Two *

Q: Fine
A) Yes *
B) No`);
    expect(questions.map((q) => q.question)).toEqual(["Two answers", "Fine"]);
    expect(problems.some((p) => p.includes("Question 1") && p.includes("*"))).toBe(true);
    expect(problems.some((p) => p.includes("more than one"))).toBe(true);
  });

  it("returns nothing for empty text", () => {
    expect(parseQuiz("")).toEqual({ questions: [], problems: [] });
    expect(parseQuiz(null)).toEqual({ questions: [], problems: [] });
  });
});

describe("community links", () => {
  it("only allows each platform's own https domain", () => {
    expect(isAllowedCommunityUrl("telegram", "https://t.me/highscorepaper")).toBe(true);
    expect(isAllowedCommunityUrl("whatsapp", "https://chat.whatsapp.com/AbCdEf")).toBe(true);
    expect(isAllowedCommunityUrl("whatsapp", "https://whatsapp.com/channel/0029Va")).toBe(true);
    expect(isAllowedCommunityUrl("telegram", "http://t.me/x")).toBe(false);
    expect(isAllowedCommunityUrl("telegram", "https://t.me.evil.com/x")).toBe(false);
    expect(isAllowedCommunityUrl("telegram", "https://user:pw@t.me/x")).toBe(false);
    expect(isAllowedCommunityUrl("whatsapp", "https://t.me/x")).toBe(false);
    expect(isAllowedCommunityUrl("other", "https://example.org/forum")).toBe(true);
    expect(isAllowedCommunityUrl("nonsense", "https://t.me/x")).toBe(false);
    expect(isAllowedCommunityUrl("telegram", "javascript:alert(1)")).toBe(false);
  });

  const channel = (id: string, over: Partial<CommunityChannel>): CommunityChannel => ({
    id,
    name: id,
    platform: "telegram",
    url: "https://t.me/x",
    audience: "all_india",
    placeSlug: null,
    placeName: null,
    categorySlug: null,
    categoryName: null,
    description: null,
    postsWhat: null,
    language: null,
    ...over,
  });

  it("puts the page's own state first, then category, then general groups", () => {
    const channels = [
      channel("all", {}),
      channel("tn", { audience: "state", placeSlug: "tamil-nadu" }),
      channel("bank", { audience: "category", categorySlug: "banking" }),
      channel("kerala", { audience: "state", placeSlug: "kerala" }),
      channel("central", { audience: "central" }),
    ];
    expect(pickRelevantChannels(channels, { level: "state", placeSlug: "kerala", categorySlug: "banking" }).map((c) => c.id)).toEqual([
      "kerala",
      "bank",
      "all",
    ]);
    expect(pickRelevantChannels(channels, { level: "central" }).map((c) => c.id)).toEqual(["central", "all"]);
  });
});

describe("interview experiences", () => {
  it("splits a pasted question list into clean lines", () => {
    expect(splitQuestions("1. Tell me about yourself\n- Why this job?\n\n• What is GST?\nQ4) Hobbies?")).toEqual([
      "Tell me about yourself",
      "Why this job?",
      "What is GST?",
      "Hobbies?",
    ]);
  });

  const valid = {
    exam_name: "SBI PO",
    questions_text: "Tell me about yourself.\nWhy banking?",
    consent: true,
  };

  it("accepts a minimal valid submission and coerces numbers", () => {
    const parsed = interviewExperienceSchema.parse({ ...valid, interview_year: "2026", duration_minutes: "25" });
    expect(parsed.interview_year).toBe(2026);
    expect(parsed.duration_minutes).toBe(25);
    expect(parsed.outcome).toBe("not_shared");
  });

  it("requires consent, questions and a sensible year", () => {
    expect(interviewExperienceSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(interviewExperienceSchema.safeParse({ ...valid, questions_text: "short" }).success).toBe(false);
    expect(interviewExperienceSchema.safeParse({ ...valid, interview_year: "1800" }).success).toBe(false);
    expect(interviewExperienceSchema.safeParse({ ...valid, exam_id: "not-a-uuid" }).success).toBe(false);
  });
});

describe("GK grouping", () => {
  it("groups notes in subject order and keeps unknown subjects under Other", () => {
    const groups = groupBySubject(
      [
        { id: "1", subject: "polity" },
        { id: "2", subject: "history" },
        { id: "3", subject: "mystery" },
      ],
      [{ key: "history" }, { key: "polity" }]
    );
    expect(groups.map((g) => g.subject)).toEqual(["history", "polity", "other"]);
  });
});
