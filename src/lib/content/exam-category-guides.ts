/**
 * Beginner guides for each exam category, used on the Exams hub, category pages and the
 * category comparison table. Editors can override any field from the CMS (exam_categories);
 * these are the defaults.
 *
 * Figures are typical ranges, not rules: every exam's own notification decides. Checked against
 * official sites and the 2025 notifications in December 2026.
 */
export interface ExamCategoryGuide {
  slug: string;
  name: string;
  /** One line for the tile. */
  tagline: string;
  whoItSuits: string;
  qualification: string;
  age: string;
  stages: string;
  howOften: string;
  posts: string;
  examples: string[];
  officialSites: { label: string; url: string }[];
  /** Short paragraphs for the category page. */
  explainer: string[];
}

export const GUIDES_CHECKED_ON = "December 2026";

export const EXAM_CATEGORY_GUIDES: ExamCategoryGuide[] = [
  {
    slug: "upsc",
    name: "UPSC",
    tagline: "IAS, IPS, IFS and other top central services, plus defence entry exams.",
    whoItSuits: "Graduates ready for a long preparation (often 1–2 years) who want senior administrative roles.",
    qualification: "Graduation for Civil Services; 12th for NDA",
    age: "Civil Services: 21–32 (General), with relaxation for reserved categories",
    stages: "Prelims → Mains (written) → Interview",
    howOften: "Once a year, on UPSC's annual calendar",
    posts: "Group A and B central services",
    examples: ["Civil Services (IAS/IPS)", "CAPF Assistant Commandant", "CDS", "NDA", "Engineering Services"],
    officialSites: [{ label: "upsc.gov.in", url: "https://upsc.gov.in" }],
    explainer: [
      "UPSC runs the Civil Services Examination and several other national exams. It is the hardest route in terms of syllabus size and competition, but it leads to the most senior posts.",
      "Civil Services has three stages. Prelims is a screening test; Mains is a set of descriptive papers including an optional subject; the Interview (personality test) completes the final merit list.",
      "There is a limit on the number of attempts, which depends on your category. Check the current notification before planning your first attempt.",
    ],
  },
  {
    slug: "ssc",
    name: "SSC",
    tagline: "Group B and C jobs in central ministries, departments and forces.",
    whoItSuits: "10th, 12th or graduate candidates who want a central government job with a clear, exam-only selection.",
    qualification: "10th (MTS, GD), 12th (CHSL) or graduation (CGL, CPO)",
    age: "Typically 18–32, depending on the exam and post",
    stages: "Computer-based tests (Tier 1, Tier 2), plus skill or physical tests for some posts",
    howOften: "Every major exam once a year, on SSC's exam calendar",
    posts: "Assistants, inspectors, clerks, constables and similar posts",
    examples: ["CGL", "CHSL", "MTS", "GD Constable", "CPO (Sub-Inspector)", "JE", "Stenographer"],
    officialSites: [{ label: "ssc.gov.in", url: "https://ssc.gov.in" }],
    explainer: [
      "The Staff Selection Commission fills a large number of central government posts each year. Most SSC exams have no interview: selection is based on computer-based tests, with typing, skill or physical tests for certain posts.",
      "The syllabus is similar across SSC exams: reasoning, quantitative aptitude, English and general awareness. Preparing for one SSC exam helps with the others.",
    ],
  },
  {
    slug: "state-psc",
    name: "State PSC",
    tagline: "State government jobs, from clerks to state administrative service officers.",
    whoItSuits: "Candidates who want to work in their home state; posts are open from 10th pass to graduates.",
    qualification: "Varies by post: 10th, 12th, graduation or professional degrees",
    age: "Varies by state and post (Kerala PSC: commonly 18–36, with relaxation)",
    stages: "OMR or online test; some posts add a main exam, interview or physical test",
    howOften: "Notifications throughout the year",
    posts: "Clerks, assistants, police, teachers, officers of the state service",
    examples: ["Kerala PSC LDC", "Kerala PSC Degree Level", "Kerala Administrative Service", "Civil Police Officer"],
    officialSites: [{ label: "keralapsc.gov.in", url: "https://www.keralapsc.gov.in" }],
    explainer: [
      "Each state has its own Public Service Commission. Exams usually test general knowledge about the state alongside general studies, so state GK matters a lot.",
      "In Kerala, the PSC publishes notifications through the year, and selection is often through a common preliminary exam followed by post-specific main exams. Rank lists stay valid for a set period, and appointments are made from them as vacancies are reported.",
    ],
  },
  {
    slug: "banking",
    name: "Banking & Insurance",
    tagline: "Officer and clerk posts in public sector banks, RBI and insurance companies.",
    whoItSuits: "Graduates who are comfortable with aptitude and reasoning under time pressure.",
    qualification: "Graduation in any discipline",
    age: "PO: 20–30; Clerk: typically 20–28",
    stages: "Prelims → Mains, plus an interview for officer posts",
    howOften: "Once a year for each exam (IBPS, SBI, RBI, LIC calendars)",
    posts: "Probationary Officers, Clerks, RBI Grade B and Assistants, insurance officers",
    examples: ["IBPS PO", "IBPS Clerk", "IBPS RRB", "SBI PO", "SBI Clerk", "RBI Grade B", "LIC AAO"],
    officialSites: [
      { label: "ibps.in", url: "https://www.ibps.in" },
      { label: "sbi.co.in/careers", url: "https://sbi.co.in/web/careers" },
      { label: "rbi.org.in", url: "https://www.rbi.org.in" },
    ],
    explainer: [
      "Bank exams are speed tests: reasoning, quantitative aptitude and English, with banking and general awareness in the main exam.",
      "IBPS runs common exams for public sector banks; SBI and RBI recruit separately. Officer posts have an interview; clerk posts usually do not.",
    ],
  },
  {
    slug: "railways",
    name: "Railways",
    tagline: "Indian Railways posts, from track maintainers to station masters and engineers.",
    whoItSuits: "10th, ITI, 12th, diploma and graduate candidates; very large numbers of vacancies.",
    qualification: "10th/ITI (Group D, ALP), 12th or graduation (NTPC), diploma/degree (JE)",
    age: "Typically 18–33, depending on the post",
    stages: "Computer-based tests (one or two stages), plus skill, aptitude or physical tests, then document check and medical",
    howOften: "Through Railway Recruitment Boards' notifications (CEN), on a yearly calendar",
    posts: "Group D, Assistant Loco Pilot, NTPC (clerks, station masters, goods guards), Junior Engineer",
    examples: ["RRB NTPC", "RRB Group D", "RRB ALP", "RRB JE"],
    officialSites: [{ label: "indianrailways.gov.in", url: "https://indianrailways.gov.in" }],
    explainer: [
      "Railway Recruitment Boards (RRBs) publish Centralised Employment Notices (CEN) for each category. You apply once and choose a preferred RRB region.",
      "The tests cover mathematics, reasoning and general awareness; technical posts add a technical section and an aptitude or skill test.",
    ],
  },
  {
    slug: "defence",
    name: "Defence",
    tagline: "Officer and soldier entry into the Army, Navy and Air Force.",
    whoItSuits: "Physically fit candidates who want a uniformed career; age limits are strict.",
    qualification: "12th for NDA and Agniveer; graduation for CDS and AFCAT",
    age: "NDA: about 16½–19½; officer entries for graduates: usually early 20s",
    stages: "Written exam → SSB interview (5 days) → medical",
    howOften: "NDA and CDS twice a year; AFCAT twice a year; Agniveer as notified",
    posts: "Commissioned officers; Agniveers",
    examples: ["NDA", "CDS", "AFCAT", "Agniveer"],
    officialSites: [
      { label: "joinindianarmy.nic.in", url: "https://joinindianarmy.nic.in" },
      { label: "upsc.gov.in", url: "https://upsc.gov.in" },
    ],
    explainer: [
      "Defence selection is unusual: the written exam only gets you to the Services Selection Board (SSB), a multi-day assessment of personality, group tasks and an interview. Medical standards are strict.",
      "Because age limits are narrow, plan your attempts early.",
    ],
  },
  {
    slug: "teaching",
    name: "Teaching",
    tagline: "Teacher posts in central and state schools, and the eligibility tests they require.",
    whoItSuits: "Candidates with a teaching qualification (D.El.Ed or B.Ed) who want to teach.",
    qualification: "D.El.Ed or B.Ed plus a pass in a Teacher Eligibility Test (TET)",
    age: "Varies by recruiter",
    stages: "TET (eligibility) → recruitment exam → interview or demo for some posts",
    howOften: "CTET usually twice a year; state TETs and recruitments as notified",
    posts: "Primary, upper primary and secondary teachers; school lecturers",
    examples: ["CTET", "KTET", "KVS", "NVS", "Kerala PSC LP/UP Assistant", "HSST"],
    officialSites: [{ label: "ctet.nic.in", url: "https://ctet.nic.in" }],
    explainer: [
      "A TET is not a job by itself: it makes you eligible to apply for teacher posts. Central schools (KVS, NVS) usually need CTET; state schools need the state TET.",
      "Recruitment exams then test subject knowledge and teaching methods.",
    ],
  },
  {
    slug: "police",
    name: "Police",
    tagline: "Constable and sub-inspector posts in state police and central armed police forces.",
    whoItSuits: "Physically fit candidates; 10th or 12th is enough for constable posts.",
    qualification: "10th/12th for constable; graduation for sub-inspector",
    age: "Typically 18–25 for constable posts, higher for SI; varies by force",
    stages: "Written test → physical efficiency and measurement tests → medical",
    howOften: "As notified by each state and by SSC for central forces",
    posts: "Constables, sub-inspectors, central armed police forces",
    examples: ["Kerala Civil Police Officer", "Kerala Police SI", "SSC GD", "SSC CPO"],
    officialSites: [{ label: "ssc.gov.in", url: "https://ssc.gov.in" }],
    explainer: [
      "Police recruitment combines a written exam with physical tests (running, long jump and similar) and body measurements. Start physical training alongside study.",
    ],
  },
  {
    slug: "psu",
    name: "PSU & Engineering",
    tagline: "Engineer and executive jobs in public sector companies, often through GATE.",
    whoItSuits: "Engineering graduates and final-year students.",
    qualification: "Engineering degree (B.E./B.Tech) in the relevant branch",
    age: "Usually up to 26–30 for trainee posts",
    stages: "GATE score or company exam → interview or group discussion",
    howOften: "GATE once a year; PSU recruitments as notified",
    posts: "Graduate Engineer Trainees, Management Trainees",
    examples: ["GATE-based PSU recruitment", "UPSC Engineering Services"],
    officialSites: [{ label: "GATE 2026 (IIT Guwahati)", url: "https://gate2026.iitg.ac.in" }],
    explainer: [
      "Many PSUs (such as power, oil and steel companies) shortlist engineers using GATE scores, then interview them. A few run their own exams.",
    ],
  },
];

export function getCategoryGuide(slug: string): ExamCategoryGuide | undefined {
  return EXAM_CATEGORY_GUIDES.find((g) => g.slug === slug);
}
