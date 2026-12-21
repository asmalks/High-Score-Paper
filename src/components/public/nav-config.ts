/**
 * Main site menu. One source for the desktop header, the mobile drawer and the
 * mobile bottom bar, so they never drift apart.
 *
 * The header is grouped by what a candidate is trying to do:
 *   find a job -> understand the exam -> practise old papers -> prepare.
 * Header links added in Admin -> Navigation still appear, under "More", unless
 * the menu below already has that page.
 *
 * Study Materials is left out on purpose until it has published content
 * (roadmap P4.3); an empty section in the main menu costs trust.
 */

export type MenuLink = {
  label: string;
  href: string;
  /** One line under the label, used where the difference between pages isn't obvious. */
  hint?: string;
  external?: boolean;
};

export type MenuEntry = {
  id: string;
  label: string;
  href: string;
  /** Extra path prefixes that should mark this entry as the current section. */
  matches?: string[];
  badge?: string;
  /** Short line shown beside a single-link entry in the mobile drawer. */
  hint?: string;
  children?: MenuLink[];
};

export const MAIN_MENU: MenuEntry[] = [
  {
    id: "jobs",
    label: "Govt Jobs",
    href: "/government-jobs",
    matches: ["/government-jobs", "/notifications", "/exam-calendar"],
    badge: "Live",
    children: [
      { label: "All Government Jobs", href: "/government-jobs" },
      { label: "Central Government", href: "/government-jobs/central" },
      { label: "28 States & 8 UTs", href: "/government-jobs/states" },
      { label: "Latest Notifications", href: "/notifications" },
      { label: "Exam Calendar", href: "/exam-calendar", hint: "Last dates and exam dates by month" },
    ],
  },
  {
    id: "exams",
    label: "Exams",
    href: "/exams",
    matches: ["/exams", "/interview-corner"],
    children: [
      { label: "All Exams", href: "/exams", hint: "Eligibility, pattern and salary for each exam" },
      { label: "Syllabus", href: "/exams", hint: "Open an exam to see its full syllabus" },
      { label: "Compare Exams", href: "/exams/compare" },
      { label: "Interview Corner", href: "/interview-corner", hint: "Guides and real interview experiences" },
    ],
  },
  {
    id: "papers",
    label: "Previous Papers",
    href: "/previous-papers",
    matches: ["/previous-papers"],
    hint: "Question papers and answer keys, by exam and year",
  },
  {
    id: "prepare",
    label: "Prepare",
    href: "/gk",
    matches: ["/gk", "/current-affairs", "/articles", "/study-materials"],
    children: [
      { label: "GK Library", href: "/gk", hint: "Facts that don't change: history, geography, polity, state GK" },
      { label: "Current Affairs", href: "/current-affairs", hint: "Dated news exams ask about, day by day" },
      { label: "Articles & Guides", href: "/articles", hint: "Strategy, booklists and how-to guides" },
    ],
  },
  {
    id: "more",
    label: "More",
    href: "/community",
    matches: ["/community", "/courses", "/official-sources", "/about"],
    children: [
      { label: "Join our groups", href: "/community" },
      { label: "Courses", href: "/courses" },
      { label: "Official Sources", href: "/official-sources" },
      { label: "About Us", href: "/about" },
    ],
  },
];

export const CTA_LINK: MenuLink = { label: "Free Guidance", href: "/contact" };

/** Every page the built-in menu already links to. */
export const MENU_HREFS = new Set<string>([
  "/",
  CTA_LINK.href,
  ...MAIN_MENU.flatMap((e) => [e.href, ...(e.children ?? []).map((c) => c.href)]),
]);

export function isEntryActive(entry: MenuEntry, pathname: string): boolean {
  return (entry.matches ?? [entry.href]).some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Header links from the CMS that the built-in menu doesn't cover, added to "More".
 * The CMS "Free Guidance" style link (/contact) renames the call-to-action button.
 */
export function withCmsExtras(
  cmsHeaderLinks: { label: string; href: string; is_external: boolean }[],
): { menu: MenuEntry[]; cta: MenuLink } {
  const cmsCta = cmsHeaderLinks.find((l) => l.href === CTA_LINK.href);
  const extras: MenuLink[] = cmsHeaderLinks
    .filter((l) => !MENU_HREFS.has(l.href))
    .map((l) => ({ label: l.label, href: l.href, external: l.is_external }));

  const menu = MAIN_MENU.map((entry) =>
    entry.id === "more" && extras.length > 0
      ? { ...entry, children: [...(entry.children ?? []), ...extras] }
      : entry,
  );
  return { menu, cta: cmsCta ? { ...CTA_LINK, label: cmsCta.label } : CTA_LINK };
}
