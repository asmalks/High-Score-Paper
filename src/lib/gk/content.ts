/**
 * GK library helpers: subjects, and the plain-text quiz format editors paste in.
 *
 * Quiz format (one blank line between questions):
 *
 *   Q: Which is the longest river in Kerala?
 *   A) Periyar *
 *   B) Bharathapuzha
 *   C) Pamba
 *   D) Chaliyar
 *   Why: Periyar is about 244 km long.
 *
 * The correct option ends with " *". "Why:" is optional.
 */

export const GK_SUBJECTS = [
  { key: "history", label: "History" },
  { key: "geography", label: "Geography" },
  { key: "polity", label: "Polity and governance" },
  { key: "economy", label: "Economy" },
  { key: "science", label: "Science and technology" },
  { key: "culture", label: "Art and culture" },
  { key: "personalities", label: "Personalities" },
  { key: "schemes", label: "Schemes and projects" },
  { key: "firsts_awards", label: "Firsts, awards and records" },
  { key: "other", label: "Other facts" },
] as const;

export type GkSubject = (typeof GK_SUBJECTS)[number]["key"];

export function gkSubjectLabel(key: string): string {
  return GK_SUBJECTS.find((s) => s.key === key)?.label ?? "Other facts";
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string | null;
}

export interface QuizParseResult {
  questions: QuizQuestion[];
  /** Problems an editor should fix; questions with problems are left out. */
  problems: string[];
}

const OPTION = /^([A-Fa-f])[).:]\s*(.+)$/;

export function parseQuiz(text: string | null | undefined): QuizParseResult {
  const result: QuizParseResult = { questions: [], problems: [] };
  if (!text || !text.trim()) return result;

  const blocks = text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  blocks.forEach((block, index) => {
    const n = index + 1;
    let question = "";
    const options: string[] = [];
    let answer = -1;
    let explanation: string | null = null;

    for (const rawLine of block.split("\n")) {
      const line = rawLine.trim();
      if (!line) continue;
      const q = /^(?:Q\d*|\d+)[).:]\s*(.+)$/i.exec(line);
      const why = /^(?:Why|Explanation|Ans(?:wer)? note)\s*:\s*(.+)$/i.exec(line);
      const opt = OPTION.exec(line);
      if (q && !question) {
        question = q[1].trim();
      } else if (why) {
        explanation = why[1].trim();
      } else if (opt) {
        let label = opt[2].trim();
        if (/\s\*$/.test(label) || label.endsWith("*")) {
          label = label.replace(/\s*\*$/, "").trim();
          if (answer !== -1) result.problems.push(`Question ${n}: more than one answer is marked with *.`);
          answer = options.length;
        }
        options.push(label);
      } else if (question && options.length === 0) {
        question = `${question} ${line}`;
      }
    }

    if (!question) return void result.problems.push(`Question ${n}: no line starting with "Q:".`);
    if (options.length < 2) return void result.problems.push(`Question ${n}: needs at least two options (A), B), …).`);
    if (answer === -1) return void result.problems.push(`Question ${n}: mark the correct option with * at the end.`);
    result.questions.push({ question, options, answer, explanation });
  });

  if (result.questions.length > 20) {
    result.problems.push("Only the first 20 questions are shown.");
    result.questions = result.questions.slice(0, 20);
  }
  return result;
}

// ---------------------------------------------------------------------------
// Community channels
// ---------------------------------------------------------------------------

export const COMMUNITY_PLATFORMS = {
  telegram: { label: "Telegram", hosts: ["t.me", "telegram.me"] },
  whatsapp: { label: "WhatsApp", hosts: ["chat.whatsapp.com", "whatsapp.com", "www.whatsapp.com", "wa.me"] },
  youtube: { label: "YouTube", hosts: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"] },
  instagram: { label: "Instagram", hosts: ["instagram.com", "www.instagram.com"] },
  other: { label: "Community", hosts: [] as string[] },
} as const;

export type CommunityPlatform = keyof typeof COMMUNITY_PLATFORMS;

/**
 * Only https links, and for the known platforms only that platform's own
 * domain, so a mistyped or swapped link can't send people somewhere else.
 */
export function isAllowedCommunityUrl(platform: string, url: string | null | undefined): boolean {
  if (!url) return false;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) return false;
  const config = COMMUNITY_PLATFORMS[platform as CommunityPlatform];
  if (!config) return false;
  if (config.hosts.length === 0) return true;
  return (config.hosts as readonly string[]).includes(parsed.hostname.toLowerCase());
}
