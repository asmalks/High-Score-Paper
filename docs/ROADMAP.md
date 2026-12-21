# High Score Paper: Build Plan

Working plan for turning the current build into a launch-ready product. Each item has an ID so we can pick them up one at a time, tick them off, and refer to them in commits ("P1.4 report incorrect info").

Last revised: 21 Dec 2026

---

## 1. Direction

**Audience: all of India.** The site is built for every state and every central exam from day one. Content fills in gradually, in this order:

| Wave | Coverage | Goal |
|---|---|---|
| **Wave 1 (launch)** | **Kerala, complete**: Kerala PSC plus every other Kerala recruiter (Kerala High Court, Devaswom Board, KDRB, PSUs and boards). **Central, all categories**: UPSC, SSC, Railways, Banking & Insurance, Defence, Teaching, PSUs, central police. | Be the most complete and accurate source for these. This is the face of the site. |
| **Wave 2** | Southern states next (Tamil Nadu, Karnataka, Telangana, Andhra Pradesh), then the large-volume states (UP, Bihar, Rajasthan, MP, Maharashtra). | One state at a time, complete before moving on. |
| **Wave 3** | Remaining states and UTs. | Full India coverage. |

**Rules for states not yet covered**
- Each state page shows its real official portals, any notifications we do have, an alert sign-up, and a clear note that full coverage is coming.
- Keep them out of Google (noindex) until a state has enough real content (suggested: 10 live notifications and 3 exam profiles), so thin pages don't hurt the whole site's ranking.
- The state appears in menus and filters from day one; it is never hidden.

**Every page answers a real search.** Plan content from what aspirants type into Google ("kerala psc ldc syllabus", "ssc cgl notification 2026", "psc cpo previous question paper", "upsc vs ssc"), not from what we want to say.

**Home stays as the current minimal design.** Only its content changes: live numbers and real data instead of marketing copy (see P0.3).

---

## 2. Already done (uncommitted, needs review)

- [x] Live status from dates (open, upcoming, closed) in India time, everywhere.
- [x] Listing pages: instant filters, keyword search, closing-within filter, sort, removable chips, mobile filter sheet, shareable URLs, filtered pages kept out of Google.
- [x] Notification detail page: dates timeline, eligibility (official vs simple), vacancies, fees, official links, prepare links, update history, FAQs, mobile action bar.
- [x] Visible breadcrumbs; real 404s for unknown category and qualification pages.
- [x] 24 unit tests pass; typecheck, lint and build clean.

---

## 3. Phase 0: Foundations (before any real user)

- [x] **P0.1 Security fixes** (batch 6)
  - *Done:* signed, expiring preview sessions (off in production unless `PREVIEW_ADMIN_PASSCODE` is set); consent unticked; Turnstile required once Supabase is connected; Postgres rate limits (`hit_rate_limit`, migration 0012); admin API column whitelist generated from the migrations; `save_notification` RPC saves a notification and all its child rows in one transaction. Covered by `tests/security.test.ts` and the PGlite tests in `tests/db/`.
  - Remove the preview-mode Super Admin backdoor.
  - Untick the default consent box in the alerts form.
  - Make the anti-spam check mandatory.
  - Rate limiting that survives restarts.
  - Whitelist the fields the admin API may save.
  - Save notifications and their child rows in one transaction.
  - *Done when:* each has a test, and a security review of the diff is clean.
- [~] **P0.2 Connect Supabase.** *21 Dec:* migrations 0001–0014 applied to the live project, reference data seeded, storage buckets and policies in place, security advisor clean apart from two accepted items, first Super Admin created, anon key in `.env.local`. *Left:* service role key and Turnstile keys in `.env.local` and on Vercel. Run migrations, seed states, UTs, boards, categories and qualifications, and set up storage buckets and security policies. *Done when:* the site runs on real data and the preview banner is gone.
- [~] **P0.3 Copy and trust rewrite (remove the "AI-made" feel)** (batch 6)
  - *Done:* new hero, tagline and description; live "This week" board on home; "Verified" removed from cards and page descriptions (cards show "Checked {date}" only after a person verifies); alerts card no longer promises alerts that aren't built; legacy stock copy replaced on read for databases already seeded.
  - *Still open:* editor profiles (need real names and backgrounds), promo block per page, lead form wording per page type.
  - Replace stock headlines ("Journey Starts Here", "4 Simple Paths", "minus the noise") with specific, plain statements.
  - Remove claims we can't prove ("100%", "Updated daily", "Verified" on every card). Show what was checked and when instead.
  - Real editor profiles: name, photo, exam background, "Reviewed by".
  - Home keeps its layout. "How it works" cards become live data: new today, closing this week, admit cards out, results out.
  - The promo block is chosen per page (the Kerala PSC page shows Kerala PSC courses), not one generic block everywhere.
  - Lead form wording written for each page type.
- [ ] **P0.4 Technical SEO base**
  - ~~Fix the duplicate title suffix.~~ Done in batch 6.
  - Split sitemaps by type (notifications, exams, syllabus, papers, GK, current affairs).
  - Canonicals; noindex for thin pages; fix the monthly current-affairs URLs.
  - Replace template FAQs with real questions.
  - Structured data per page type: Breadcrumb, Article, FAQ, and JobPosting only where it follows Google's rules.
- [ ] **P0.5 Mobile standard (applies to every later item)**
  - Mobile Lighthouse score of at least 90, layout shift under 0.1, page weight under 200 KB of JS on content pages.
  - Tap targets of at least 44 px, no horizontal scroll, and must work on slow 3G.
  - Sticky actions where useful, loading skeletons instead of blank screens.
  - Test on a real mid-range Android phone, not only desktop.
- [ ] **P0.6 Testing setup**
  - Playwright end-to-end tests for the key journeys on mobile and desktop.
  - Accessibility checks with axe.
  - Lighthouse budgets in CI.
  - Supabase security policy tests: the public can't read leads or drafts.
  - Content QA checklist for editors.
- [ ] **P0.7 Analytics events.** Search, filter use, official-link clicks, PDF opens, alert sign-ups, lead form steps, tracker use. These tell us what works.

---

## 4. Phase 1: Notifications (the main face of the site)

- [x] **P1.1 Status sections** (done 21 Dec)
  - Tabs with counts on every listing: **Active · Upcoming · Closed · Cancelled**.
  - Plus result-stage tracks: **Admit card · Answer key · Result**.
  - Cancelled stays visible, clearly marked, with the official reason.
- [x] **P1.2 Last-updated everywhere** (done 21 Dec, except the "What's new today" page)
  - Every notification shows "Updated 21 Dec, 10:40 am" and what changed.
  - "New" and "Updated" badges for 72 hours.
  - "Recently updated" sort and a site-wide "What's new today" page.
  - Update history (already built) linked from the badge.
- [x] **P1.3 Official PDF and source, always** (done 21 Dec, except the weekly link check)
  - The official notification PDF is required to publish, one at a time or in bulk. *Done.*
  - "Checked against the official notification" appears only after an editor ticks every key detail on the Verify screen (or applies an update from a corrigendum). Publishing alone no longer sets it, and editing a key detail clears it. Old automatic stamps are cleared by migration 0011. *Done.*
  - Links point directly to the official portal; we never host the PDF unless a portal removes it.
  - Weekly automatic link check with broken links flagged in admin.
- [x] **P1.4 Report incorrect information** (done 21 Dec on notifications; add to exam and syllabus pages as they are rebuilt)
  - A button on every notification, exam and syllabus page.
  - Short form: what's wrong, correct value, source link (optional), contact (optional).
  - Admin queue with status. Fixes are logged in the public update history.
  - *Done when:* a report reaches admin and its fix shows publicly.
- [ ] **P1.5 Lifecycle pages per recruitment**
  - Admit card, answer key, result, cut-off.
  - For Kerala PSC: short list, rank list, vacancies reported.
  - Each is its own searchable page, linked from the notification.
- [ ] **P1.6 Linked resources.** Every notification links straight to its syllabus, previous papers, study material and exam roadmap. All of them can also be found through search.
- [ ] **P1.7 Content intake: manual and AI-assisted, always human-verified.** Notifications done 21 Dec (P1.7a for notifications, P1.7b); other content types still to come. See section 4A for the full workflow. Target: a verified notification is published in under 10 minutes.
- [ ] **P1.8 Wave 1 content load**
  - All open and upcoming Kerala recruitments.
  - All open and upcoming central recruitments across every category.
  - Each verified against the official PDF.

---

## 4A. Content intake workflow (P1.7)

Nothing is published automatically. AI does the typing; an editor does the checking.

```
Inbox → AI draft → Import → Verify → Publish → Update
```

| Step | What happens | Built where |
|---|---|---|
| **1. Find (Inbox)** | A daily checklist of official sources: Kerala PSC, UPSC, SSC, RRBs, IBPS and others. Each has "Open portal" and "Mark checked" buttons and shows when it was last checked. New recruitments go into the Inbox with their official link. Later, automatic page-change detection adds items here too (P1.7c). | Admin → Sources & Inbox |
| **2. Draft with AI** | The editor opens Claude or Perplexity, copies our ready-made prompt from admin, and adds the official PDF or link. The AI replies in **our fixed format**: one block with labelled fields in the same order as our notification page. | Prompt library in admin (one per content type) |
| **3. Import** | Paste the AI reply into "Import draft". It is checked against our format; missing or invalid fields are flagged. It also warns about duplicates (same advertisement number or same title). This creates a **draft**, never a live page. | Admin → Import |
| **4. Verify** | A two-column screen: official PDF on one side, our fields on the other. Critical fields (dates, eligibility, age, fees, vacancies, links) each need a "matches official PDF" tick. **Publish is disabled until every critical field is ticked.** It records "Drafted with AI, verified by <name>, <time>". | Admin → Verify |
| **5. Publish** | Status (open, upcoming, closed) is calculated from the dates. The page shows its date updated and joins the right listings, state, category, calendar and alerts automatically. | Existing publish flow |
| **6. Update** | For a corrigendum or date extension, paste the new AI output onto the existing notification. The system shows old → new for each changed field; the editor accepts changes, and they appear in the public update history. | Admin → Notification → Update from source |

**Board view, so content is easy to sort and find.** All items sit on one board with columns Inbox, Drafted, Needs update and Published (plus a hidden Dropped). Verifying is a screen, not a column. Filters: state, central or state, category, closing date, assigned editor. Super Admin and Content Manager both work here.

**The same intake works for other content:**

| Content | AI drafts | Editor checks |
|---|---|---|
| Exams | Exam profile | Against the official notification |
| Syllabus | Syllabus tree | Against the official syllabus PDF |
| Current affairs | Daily items (with source links) | Facts and sources |
| GK | Notes | Facts |
| Previous papers | Question and answer-key metadata | Against the paper |

**Build order**
- [ ] **P1.7a** Prompt library and fixed formats for each content type. *Notification format done 21 Dec* (`src/lib/intake/notification-format.ts`); exams, syllabus, current affairs, GK and papers to follow.
- [x] **P1.7b** Import, verify and board screens, plus "Update from source" with old → new comparison. *Done 21 Dec:* Admin → Content Intake. AI drafts can only be published through Verify; the server re-checks every tick. Duplicate check by advertisement number, page address and title.
- [ ] **P1.7c (later)** Automatic detection of new items on official pages into the Inbox; optionally, AI drafting inside admin, so there's no copy-paste. Human verification stays mandatory.

## Admin roles

| | Super Admin | Content Manager |
|---|---|---|
| All content: notifications, exams, syllabus, papers, materials, GK, current affairs, articles | ✅ | ✅ |
| Publish, archive, delete content | ✅ | ✅ |
| Homepage, navigation, policy pages, SEO, redirects, ads, leads, lead campaigns | ✅ | ✅ |
| Manage admin accounts and permissions | ✅ | — |
| Website settings (integrations) and audit log | ✅ | — |
| Permanently delete leads (personal data) | ✅ | — |

Super Admin can still switch off individual permissions for a specific Content Manager account if needed. (Done: migration `0006` and code defaults.)

---

## 5. Phase 2: Exams (directory, roadmap, comparison)

- [x] **P2.1 Complete Exam Roadmap (one template for every exam)** — done 21 Dec: `/exams/[slug]`, new fields in migration 0008 and in the admin exam editor.
  - Shown as clear steps (Stage 1 → 2 → 3), each section with its own anchor and its own search-friendly page:

  | Section | Notes |
  |---|---|
  | Overview | What the exam is, posts, who conducts it, how often. |
  | Eligibility & age | Qualification, age limits, relaxations, attempts. Links to the eligibility checker. |
  | Exam pattern | Stages, papers, marks, time, negative marking. |
  | Prelims syllabus | Full, subject → topic. |
  | Mains syllabus | Full, subject → topic. |
  | Optional subjects | Where the exam has them (UPSC CSE, some state PSCs). |
  | Previous-year papers | Year-wise, with answer keys. |
  | Recommended books | By subject, with why. |
  | Preparation timetable | Ready plans (for example 3, 6 and 12 months), printable. |
  | Mock tests | Links to our coaching tests until our own engine exists (P5.1). |
  | Interview preparation | Only where the exam has an interview; links to Interview Corner. |
  | Official notifications | Current and past cycles, with status. |
  | Cut-offs & salary | Past years, from official sources. |
  | FAQs | Real questions people search. |

  - Sections with no data are hidden, never shown empty or filled with placeholder text.

- [ ] **P2.2 Exam directory expansion (Wave 1 profiles)** — in progress: template and one full sample profile (UPSC CSE) in preview; real profiles are content work.
  - **Kerala:** Kerala PSC LDC, LGS, VEO, Secretariat Assistant, Degree Level, 10th and 12th Level Prelims, Civil Police Officer (CPO), Sub Inspector, Excise, Fireman, LP/UP Assistant, HSST, KAS, KTET; Kerala High Court Assistant; Devaswom Board posts.
  - **Central:**
    - UPSC: CSE, CAPF, CDS, NDA, ESE.
    - SSC: CGL, CHSL, MTS, GD, CPO, JE, Stenographer.
    - Railways: RRB NTPC, Group D, ALP, JE.
    - Banking & insurance: IBPS PO, Clerk and RRB; SBI PO and Clerk; RBI Grade B and Assistant; LIC AAO.
    - Defence: AFCAT, Agniveer.
    - Teaching: CTET, KVS, NVS.
  - Every figure is researched from the official notification, with source and date shown on the page.
- [x] **P2.3 Exam categories and comparison (for beginners)** — done 21 Dec: category tiles on `/exams`, `/exams/category/[slug]` guides (9 categories), `/exams/compare`.
  - Category tiles on the Exams hub (UPSC, SSC, PSC, Banking, Railways, Defence, Teaching, Police, PSU). Each opens a plain-language guide: who it suits, qualification, difficulty, salary range, how often it happens.
  - A compare tool: pick 2 or 3 exams and see them side by side (eligibility, age, attempts, stages, syllabus overlap, salary, vacancies, difficulty).
  - Ready-made comparison pages for common searches ("UPSC vs State PSC", "SSC CGL vs CHSL", "IBPS PO vs SBI PO").
  - Data comes from official sources, with a date.
- [ ] **P2.4 Detailed syllabus pages.** Subject → unit → topic for every exam, linked from each notification. Each topic page can carry notes, papers that asked it, and materials.
- [x] **P2.5 Syllabus tracker** — done 21 Dec: built into `/exams/[slug]/syllabus` (all stages, tick topics, progress per subject/stage/overall, print or save as PDF, "Continue your syllabus" card on `/exams`).
  - Tick topics as done and see progress per subject and overall.
  - Saved on the device, so no login is needed. Moves to accounts in P5.4.
  - Print and export as PDF.
  - *Note:* this replaces the original spec's "no progress tracking in MVP" rule. It's a real, working feature that needs no account.
- [ ] **P2.6 Eligibility checker**
  - Enter date of birth, qualification and category; get every open and upcoming post you qualify for.
  - Age is checked on each recruitment's own cut-off date, with relaxations applied.
  - Shown on the home search, every notification, and every exam page.
- [ ] **P2.7 SEO pages per exam**
  - Each exam gets its own pages for the searches people make:
    - notification 2026
    - syllabus, and syllabus PDF
    - previous question papers
    - eligibility / age limit
    - exam pattern
    - salary
    - cut-off
    - admit card
    - result
    - books
    - notes
    - preparation plan
  - Each page has unique content (no copied blocks), is linked to its exam hub, and shows its date updated.

---

## 6. Phase 3: Calendar and alerts

- [x] **P3.1 Exam calendar** — done 21 Dec: `/exam-calendar` (month grid + day list, central/state/category/type filters, Google Calendar and .ics on every date). Official annual calendar dates are entered in Admin → Exam Calendar (migration 0009). Later: a subscribable feed per filter.
  - Month and list views of application windows and exam dates.
  - Filters: central or state (pick a state), category, exam.
  - Built from notification dates plus official annual calendars (UPSC and SSC calendars, Kerala PSC exam programme).
  - "Add to calendar" on every date.
- [ ] **P3.2 Alerts without login**
  - WhatsApp channel and Telegram groups per audience (Kerala PSC, central, banking, and so on), linked on relevant pages.
  - Email digest (daily or weekly), with clear opt-in.
  - Browser push later.
- [x] **P3.3 Community hub.** — done 21 Dec: `/community` (groups by all-India, state and category, rules, fake-group warning), "Get updates" card on notifications and GK pages, footer and menu links. Links are managed in Admin → Community Channels and only shown if they point to the platform's own domain. *Waiting on: our real group links.* One page listing our official Telegram and WhatsApp groups by exam and state, with rules, plus links in the footer and on relevant pages. Old daily notes stay findable there.

---

## 7. Phase 4: Learning library

- [x] **P4.1 GK library** — done 21 Dec: `/gk` hub (India, 28 states, 8 UTs, GK by exam), `/gk/india`, `/gk/[state]`, `/gk/notes/[slug]` with most-asked box, quick check, print/PDF, related notes, report button; `/gk/exam/[exam]`. Places with no notes are noindex. Quiz is pasted as plain text (format in Admin → GK Library). *Next: write the Kerala GK set.*

  Arranged so people can find any note in three taps:

  ```
  GK Library
  ├─ India / Central GK      history · geography · polity · economy · science · culture · firsts · awards
  ├─ State GK (28)           each state: history · geography · culture · economy · personalities · schemes
  ├─ UT GK (8)
  └─ Exam-wise GK            "GK for Kerala PSC", "Static GK for SSC" (curated from the above)
  ```

  - Every note page:
    - short revision format;
    - a "most asked in previous papers" box;
    - a 5-question check at the end;
    - date updated;
    - download PDF.
  - Kerala GK is completed first (Wave 1), then states as they come in.
- [ ] **P4.2 Current affairs: daily, weekly, monthly**
  - Daily notes, a weekly roundup, a monthly compilation PDF, and a quiz for each.
  - Filter by exam relevance and by state.
  - Older notes are kept and searchable, with links to our community groups.
- [ ] **P4.3 Study materials.** Downloadable notes, formula sheets and practice sets, tagged by exam and topic, shown on notifications, exam roadmaps and syllabus topics.
- [ ] **P4.4 Previous-paper library (optional depth)**
  - In-page PDF viewer, answer keys, year and exam filters, and papers tagged by topic.
  - Every paper is linked from its notification and exam.
- [x] **P4.5 Interview Corner** — done 21 Dec: `/interview-corner` (exams with an interview, guides, experiences filterable by exam, mock interview form), guide and experience pages, `/interview-corner/share` form (spam-protected, editor review before publishing, contact kept private). Moderation in Admin → Interview Corner.
  - Guides for every exam with an interview: UPSC personality test, state PSC interviews (including Kerala PSC posts that have one), banking PO, defence SSB, and so on.
  - Detailed preparation guides: application form (DAF) prep, common questions, dress and conduct, and how marks are given.
  - Interview experiences sent in by candidates, checked by an editor before publishing.
  - A "book a mock interview" call to action. This should be one of our best lead sources.

---

## 8. Phase 5: Retention and growth

- [ ] **P5.1 Daily quiz and mock tests.** Daily 10-question quiz with a weekly leaderboard, previous-paper practice, then the full mock-test engine (original spec phase 2).
- [ ] **P5.2 Malayalam.** Key Kerala pages first, then other languages as each state wave arrives.
- [ ] **P5.3 Wave 2 and 3 state rollout.** One state at a time, using the same checklist: official sources, all live notifications, top 5 exam profiles, state GK.
- [ ] **P5.4 Accounts (original spec phase 3).** Saved jobs, reminders, and the syllabus tracker synced across devices.

---

## 9. Content and search plan

**Keyword patterns we build pages for** (per exam and per state):

| Pattern | Example | Page |
|---|---|---|
| [exam] notification [year] | "kerala psc ldc notification 2026" | Notification detail |
| [exam] syllabus / pdf | "psc cpo syllabus" | Exam → syllabus |
| [exam] previous question paper | "ssc cgl previous year paper" | Exam → papers |
| [exam] age limit / eligibility | "upsc age limit" | Exam → eligibility |
| [exam] salary | "ssc chsl salary" | Exam → salary |
| [exam] cut off | "ibps po cut off 2025" | Exam → cut-off |
| [exam] admit card / result / answer key | "rrb ntpc result" | Lifecycle pages |
| [exam] notes / books | "kerala psc ldc notes" | Exam → books and materials |
| [exam] vs [exam] | "upsc vs psc" | Comparison pages |
| [state] gk | "kerala gk questions" | GK library |
| current affairs [date or month] | "current affairs december 2026" | Current affairs |
| [state] govt jobs / [qualification] govt jobs | "10th pass govt jobs kerala" | Listing pages |

**Rules for every content page**
- Answer the search in the first lines: a key facts box at the top.
- One topic per page. No copied blocks between pages.
- Show the source and the date updated. Real author and reviewer.
- Link up to the exam hub and across to related pages (syllabus, papers, notifications).
- Pages update in place each year, so their links and rankings carry forward.
- Fast on mobile (P0.5).

---

## 10. How we work through this

1. One item at a time, in phase order. Within a phase, the order above is the suggested order.
2. For each item: build, write tests, check on mobile, review, then tick it here and commit.
3. Content (P1.8, P2.2, P4.x) can run in parallel with development once P0.2 is done, if editors are available.

## 11. Open decisions

- [x] Supabase project created (`ddyoonpsfgkgcpxftamo`). Still needed: keys in `.env.local`, migrations run, first Super Admin account.
- [x] Roles: Super Admin and Content Manager, both with full content control.
- [ ] Who publishes content, and how many hours a week? (sets the pace of P1.8 and P2.2)
- [ ] Our Telegram and WhatsApp group links (P3.2, P3.3)
- [ ] Mock tests at launch: link to the coaching platform's tests, or wait for our own engine?
- [ ] Exam category tiles on the home page too, or only on the Exams hub? (home stays minimal unless you say otherwise)
