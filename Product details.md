# MASTER PRODUCT REQUIREMENTS DOCUMENT (PRD)
## Government Jobs, Examination Information & Preparation Resource Platform

**Document Type:** Complete Product Requirements & Technical Development Specification  
**Version:** 1.0  
**Product Stage:** MVP + Future Expansion Architecture  
**Target Market:** India  
**Initial Website Language:** English  
**Platform:** Responsive Web Application  
**Primary Objective:** Organic traffic generation, government examination information publishing, educational content distribution and lead generation for an existing EdTech business.

---

# 1. PRODUCT OVERVIEW

## 1.1 Product Vision

Build a comprehensive, reliable and SEO-first government examination information platform covering Central Government and State Government recruitment opportunities across India.

The platform will provide aspirants with a centralised destination to discover government job notifications, understand recruitment requirements, explore examination syllabuses, access previous-year question papers, read preparation guides, follow current affairs and discover educational resources.

The platform must be designed to answer the complete information needs of government job aspirants.

It should not operate merely as a job notification listing website. It should function as an organised government examination knowledge base.

Users should be able to discover the platform through Google searches and access the exact information they are looking for without navigating through unnecessary pages.

The business will generate organic traffic through high-quality, structured and searchable content, monetise suitable traffic through advertisements and convert relevant visitors into leads for the company's existing EdTech and coaching services.

## 1.2 Core Business Objectives

1. Build a comprehensive government job notification directory.
2. Cover Central Government, State Government and Union Territory recruitment.
3. Provide detailed and structured recruitment information.
4. Build permanent examination information pages.
5. Provide detailed syllabus breakdowns.
6. Publish previous-year question papers and educational resources.
7. Publish original educational articles, preparation strategies and examination guides.
8. Publish daily and monthly current affairs.
9. Build a strong organic search presence.
10. Generate leads for coaching, courses and mentor consultations.
11. Provide advertising opportunities.
12. Enable the internal team to manage the entire website through a custom CMS.
13. Create an architecture that supports future expansion without major redevelopment.

## 1.3 Product Positioning

The platform is an independent educational information and examination preparation resource.

It is not a government website, recruitment authority, examination board or official application portal.

All recruitment information must reference the original government source.

The website should clearly distinguish between:

- Official government information.
- Editorially organised information.
- Original educational content.
- Third-party resources.
- Sponsored content and advertisements.

## 1.4 Target Users

The platform is designed for:

- UPSC aspirants.
- State PSC aspirants.
- SSC candidates.
- Railway recruitment candidates.
- Banking examination candidates.
- Defence and police aspirants.
- Teaching recruitment candidates.
- University and public-sector recruitment candidates.
- Graduates searching for government jobs.
- Students preparing for competitive examinations.
- Working professionals preparing for government recruitment.
- Candidates looking for examination preparation resources.

---

# 2. PRODUCT SCOPE AND DEVELOPMENT PHILOSOPHY

The project will be developed in phases.

The MVP must deliver a fully functioning public information portal and CMS.

Future features must be considered in the database design and architecture but must not be unnecessarily implemented or exposed in the initial release.

## 2.1 Initial MVP Scope

The following modules must be functional at launch:

1. Public homepage.
2. Central Government job listings.
3. State Government job listings.
4. Union Territory job listings.
5. Department and recruitment-board categorisation.
6. Individual notification detail pages.
7. Permanent examination directory.
8. Individual exam information pages.
9. Detailed syllabus pages.
10. Subject-wise and topic-wise syllabus breakdowns.
11. Previous-year question paper library.
12. Study materials and downloadable resources.
13. Educational articles and preparation guides.
14. Current affairs.
15. Daily current affairs.
16. Monthly current affairs.
17. Static and dynamic FAQs.
18. Global search.
19. Advanced notification filters.
20. Contact and lead-generation forms.
21. Course and coaching promotion sections.
22. Advertisement management.
23. Social media sharing.
24. Complete custom CMS.
25. SEO management.
26. Analytics integration.
27. Role-based admin permissions.
28. Secure file management.
29. Responsive mobile and desktop layouts.
30. Source verification and content update history.

## 2.2 Explicitly Excluded From MVP

These features must not be developed as active user-facing functionality in the first release:

- Aspirant registration.
- Student login.
- Personal user dashboard.
- Saved jobs for individual users.
- Personal syllabus progress tracking.
- Personal preparation planner.
- Personalised recommendations.
- User-specific examination tracking.
- Full mock-test engine.
- Online examination simulator.
- User question attempt history.
- Subscription and student payment management.
- Mobile applications.
- Automated multilingual UI translation.

Do not create fake or incomplete versions of these features.

However, the architecture should allow them to be introduced in future development phases.

## 2.3 Future Modules

The following features are part of the long-term product roadmap:

**Phase 2**
- Full mock-test engine.
- Sectional tests.
- Topic-wise tests.
- PYQ online practice.
- Daily question and quiz engine.
- Advanced question bank.
- More advanced educational resources.

**Phase 3**
- Candidate registration.
- User dashboard.
- Saved notifications.
- Exam reminders.
- Personal preparation tracking.
- User-specific mock-test history.

**Phase 4**
- Malayalam, Hindi, Tamil, Kannada and Telugu interfaces.
- Additional language-specific content.
- Automatic official source monitoring.
- AI-assisted PDF extraction.
- Advanced notification automation.
- Personalised content discovery.

---

# 3. INFORMATION ARCHITECTURE

The public website must have a clear and predictable navigation structure.

## 3.1 Main Navigation

Primary navigation:

1. Home
2. Government Jobs
3. Exams
4. Syllabus
5. Previous Papers
6. Study Materials
7. Current Affairs
8. Articles & Guides

Additional navigation:

- About Us.
- Contact Us.
- Courses / Coaching.
- Free Mentor Consultation.

The navigation must be configurable through the CMS.

## 3.2 Government Jobs Hierarchy

Government Jobs
- Central Government Jobs
- State Government Jobs
  - Andhra Pradesh
  - Arunachal Pradesh
  - Assam
  - Bihar
  - Chhattisgarh
  - Goa
  - Gujarat
  - Haryana
  - Himachal Pradesh
  - Jharkhand
  - Karnataka
  - Kerala
  - Madhya Pradesh
  - Maharashtra
  - Manipur
  - Meghalaya
  - Mizoram
  - Nagaland
  - Odisha
  - Punjab
  - Rajasthan
  - Sikkim
  - Tamil Nadu
  - Telangana
  - Tripura
  - Uttar Pradesh
  - Uttarakhand
  - West Bengal
- Union Territories
  - Andaman and Nicobar Islands
  - Chandigarh
  - Dadra and Nagar Haveli and Daman and Diu
  - Delhi
  - Jammu and Kashmir
  - Ladakh
  - Lakshadweep
  - Puducherry

Each state and UT must have a dedicated landing page.

## 3.3 Central Government Recruitment Categories

- UPSC.
- SSC.
- Railway Recruitment Boards.
- Banking.
- Defence.
- Police and paramilitary.
- Central government ministries.
- Public Sector Undertakings.
- Teaching and education.
- Medical and healthcare.
- Scientific and research institutions.
- Universities and central institutions.
- Apprenticeships.
- Other central recruitment.

These categories must be managed through the CMS rather than hardcoded into the frontend.

## 3.4 State Government Recruitment Categories

Each state should support its own recruitment authorities and categories.

Examples:

Kerala:
- Kerala Public Service Commission.
- Kerala government departments.
- Kerala education recruitment.
- Kerala police recruitment.
- Kerala university recruitment.
- Local government recruitment.

Tamil Nadu:
- TNPSC.
- TRB.
- MRB.
- TNUSRB.
- State department recruitment.

Karnataka:
- KPSC.
- KEA recruitment.
- Karnataka police.
- State department recruitment.

The same architecture must support all remaining states and UTs.

---

# 4. COMPLETE PUBLIC WEBSITE MODULES

## 4.1 Homepage

The homepage must provide a central discovery experience.

### Section 1: Header

Elements:
- Brand logo.
- Main navigation.
- Government Jobs dropdown.
- Exams dropdown.
- Syllabus link.
- Study Materials link.
- Current Affairs link.
- Articles link.
- Contact / Courses link.
- Global search.
- Mobile navigation.

Header requirements:
- Sticky header, if appropriate.
- Responsive behaviour.
- CMS-controlled navigation.
- Clear active navigation state.
- Accessible keyboard interaction.

### Section 2: Hero Section

Suggested heading:

"Your Government Exam Journey Starts Here."

Suggested supporting text:

"Discover the latest government job notifications, explore complete exam syllabuses and prepare with reliable study resources — all in one place."

Elements:
- Large search bar.
- Search suggestions.
- Popular exam shortcuts.
- Quick access to Central Jobs.
- Quick access to State Jobs.

Search must support:
- Job names.
- Examination names.
- Recruitment boards.
- Departments.
- Syllabus topics.
- Study materials.
- Articles.
- Current affairs.

### Section 3: Browse by Category

Display:
- Central Government Jobs.
- State Government Jobs.
- UPSC.
- SSC.
- Railways.
- Banking.
- Defence.
- Teaching.

Cards should be CMS-configurable.

### Section 4: Latest Government Notifications

Display recent and relevant recruitment notifications.

Each card should include:
- Notification title.
- Recruitment authority.
- Location.
- Qualification.
- Application status.
- Application closing date.
- View Details link.

Provide a View All link.

### Section 5: Browse by State

Display state-wise navigation.

Each state should have:
- State name.
- Relevant recruitment authority.
- Number of active notifications, if available.
- Dedicated state page link.

### Section 6: Popular Examinations

Display selected examination profiles.

Examples:
- UPSC Civil Services.
- SSC CGL.
- SSC CHSL.
- Kerala PSC Degree Level.
- RRB NTPC.
- IBPS PO.
- SBI PO.

Content must be configurable.

### Section 7: Syllabus and Preparation Resources

Display:
- Popular syllabuses.
- Topic-wise study guides.
- Previous-year papers.
- Free revision materials.
- Important study resources.

### Section 8: Current Affairs

Display:
- Today's current affairs.
- Important national developments.
- International affairs.
- Economy.
- Science and technology.
- Government schemes.
- Current affairs quizzes when available in the future.

### Section 9: Latest Articles and Guides

Display:
- Preparation strategies.
- Examination guides.
- Tips and tricks.
- Subject-wise learning guides.
- Career-related articles.

### Section 10: Course Promotion

CMS-controlled promotional banner.

Example:

"Preparing for your next government examination?"

"Get structured preparation and expert guidance from our learning team."

CTA:
- Explore Courses.
- Talk to a Mentor.
- Get Free Guidance.

### Section 11: Footer

Include:
- About.
- Contact.
- Privacy Policy.
- Terms and Conditions.
- Disclaimer.
- Editorial Policy.
- Correction Policy.
- Official Sources.
- Important categories.
- Social media links.
- Copyright information.

Every homepage section must be manageable through the CMS.

The CMS should allow enabling, disabling, reordering and editing homepage sections.

---

# 5. GOVERNMENT JOB NOTIFICATION MODULE

This is a core product module.

## 5.1 Notification Listing Pages

Required listing pages:

- All Government Jobs.
- Central Government Jobs.
- State Government Jobs.
- Individual state listings.
- Individual UT listings.
- Department-wise listings.
- Recruitment board listings.
- Qualification-based listings.
- Recently published notifications.
- Application closing soon.
- Active applications.
- Upcoming examinations.
- Archived recruitment notifications.

## 5.2 Notification Filters

Provide the following filters:

- Central / State / UT.
- State.
- Recruitment board.
- Department.
- Qualification.
- Job category.
- Employment type.
- Application status.
- Application closing date.
- Exam type.
- Location.

Qualification options should be CMS-managed and support multiple selections:

- 10th Pass.
- 12th Pass.
- Diploma.
- ITI.
- Undergraduate.
- Graduate.
- Postgraduate.
- Professional Degree.
- Other.

Do not create an uncontrolled number of duplicate URLs for filter combinations.

Search and filter results should use a consistent URL strategy. Only approved, useful landing pages should be indexable.

## 5.3 Notification Status

Supported statuses:

- Draft.
- Under Review.
- Scheduled.
- Published.
- Application Open.
- Application Upcoming.
- Application Closed.
- Exam Scheduled.
- Admit Card Released.
- Result Published.
- Cancelled.
- Archived.

Separate the publication status from the recruitment lifecycle status.

For example, a published notification may have an application status of "Closed".

Statuses must be calculated from dates only where appropriate, but administrators must be able to override them with a documented reason.

## 5.4 Notification Database Fields

Each notification should support:

### Basic information
- ID.
- Title.
- Slug.
- Short description.
- Full description.
- Recruitment board.
- Organisation.
- Department.
- State.
- UT.
- Recruitment classification.
- Job category.
- Employment type.
- Featured image / organisation logo.
- Publication status.

### Recruitment details
- Advertisement number.
- Post name.
- Total vacancies.
- Category-wise vacancies.
- Qualification.
- Required experience.
- Age limit.
- Age relaxation.
- Salary / pay scale.
- Job location.
- Application mode.
- Selection process.
- Exam stages.
- Application fee.
- Fee exemptions.

### Important dates
- Notification release date.
- Application opening date.
- Application closing date.
- Fee payment deadline.
- Correction window.
- Admit card date.
- Examination date.
- Result date.

Dates should support exact values, approximate dates and "To be announced" where applicable. Never invent missing dates.

### Official sources
- Official recruitment page.
- Official notification PDF.
- Official application URL.
- Official corrigendum URL.
- Official result URL.
- Source organisation.
- Source publication date.
- Last source verification date.

### Related content
- Linked exam profile.
- Syllabus.
- PYQs.
- Study materials.
- Preparation articles.
- Related notifications.
- Mentor promotion.
- Course promotion.

### SEO fields
- SEO title.
- Meta description.
- Slug.
- Canonical URL.
- OG title.
- OG description.
- OG image.
- Indexing preference.
- Structured data configuration.

## 5.5 Individual Notification Detail Page

Every notification must use a standard reusable page template.

Recommended layout:

1. Breadcrumb navigation.
2. Notification title.
3. Recruitment authority.
4. Location and classification.
5. Publication and update information.
6. Application status indicator.
7. Quick information table.
8. Important dates.
9. Vacancy information.
10. Eligibility.
11. Qualification.
12. Age limit and relaxation.
13. Salary.
14. Application fees.
15. Selection procedure.
16. Exam pattern.
17. Detailed syllabus.
18. How to apply.
19. Required documents.
20. Official notification PDF.
21. Official application link.
22. Related examination.
23. Previous papers and study materials.
24. Related articles.
25. FAQs.
26. Mentor/course CTA.
27. Share controls.

The content order should be configurable through the CMS.

### Quick information table

Fields:
- Organisation.
- Recruitment title.
- Post.
- Vacancies.
- Qualification.
- Job location.
- Salary.
- Application mode.
- Closing date.
- Official website.

Only display fields with verified information.

### Important dates section

Use a structured table.

### Eligibility section

Explain:
- Required educational qualification.
- Age requirements.
- Category-based relaxation.
- Nationality requirements where relevant.
- Experience requirements.
- Additional conditions.

Always preserve the distinction between the official wording and the platform's simplified explanation.

### How to Apply

Provide step-by-step instructions derived from the official notice.

Include:
- Official application URL.
- Registration requirements.
- Form completion instructions.
- Document requirements.
- Fee payment information.
- Final submission instructions.

Clearly identify official external links.

### Official Documents

Support:
- Original notification PDF.
- Corrigendum.
- Syllabus PDF.
- Application instructions.
- Answer key.
- Results.
- Other official documents.

Provide source links and download/view controls according to document permissions.

### Notification Update History

Every important update must be recorded.

Examples:
- Application deadline extended.
- Vacancy count revised.
- Examination date announced.
- Corrigendum released.
- Application portal activated.

Store:
- Previous value.
- New value.
- Reason.
- Source.
- Updated by.
- Updated timestamp.

Display a public update history when appropriate.

---

# 6. EXAMINATION DIRECTORY

This is a permanent examination knowledge base, separate from recruitment notifications.

One examination can have multiple recruitment cycles.

For example:

SSC CGL:
- SSC CGL 2025 notification.
- SSC CGL 2026 notification.
- SSC CGL 2027 notification.

All should connect to the same permanent SSC CGL examination profile.

## 6.1 Exam Listing

Support:
- Central examinations.
- State examinations.
- UPSC.
- SSC.
- Banking.
- Railway.
- Defence.
- Police.
- Teaching.
- University recruitment.
- Other competitive examinations.

Filters:
- Exam category.
- Recruitment authority.
- State.
- Qualification.
- Examination level.

## 6.2 Exam Detail Page

Each examination page must support:

1. Exam introduction.
2. Exam overview.
3. Conducting authority.
4. Eligibility.
5. Qualification.
6. Age criteria.
7. Selection procedure.
8. Exam stages.
9. Exam pattern.
10. Detailed syllabus.
11. Subject-wise syllabus.
12. Topic-wise syllabus.
13. Previous-year papers.
14. Study materials.
15. Preparation strategy.
16. Recommended books and resources.
17. Related articles.
18. Latest recruitment notifications.
19. Results and updates.
20. FAQs.
21. Relevant course promotion.

## 6.3 Exam Relationship Logic

The database must maintain relationships between:

Organisation → Exam → Recruitment Notification.

The same examination must not be duplicated for every new recruitment cycle.

Syllabus and study materials should be reusable and connected to permanent exam records.

---

# 7. SYLLABUS MANAGEMENT SYSTEM

This is a major educational content feature.

Do not limit syllabus pages to downloadable PDFs.

The system must support structured syllabus breakdowns.

## 7.1 Syllabus Hierarchy

Exam
→ Exam Stage
→ Subject
→ Unit
→ Topic
→ Subtopic
→ Learning Resource.

Example:

SSC CGL
- Tier I
  - Quantitative Aptitude
    - Number System
    - Percentage
    - Ratio and Proportion
    - Profit and Loss
    - Time and Work
  - General Intelligence and Reasoning
  - English Comprehension
  - General Awareness
- Tier II
  - Subject groups and papers according to the applicable examination pattern.

The example is illustrative. Actual syllabus content must be sourced from the applicable official notification.

## 7.2 Syllabus Data Fields

- Exam.
- Exam stage.
- Subject.
- Subject description.
- Unit.
- Topic.
- Subtopic.
- Topic explanation.
- Official syllabus reference.
- Learning materials.
- Related PYQs.
- Related articles.
- Related mock tests (future).
- Difficulty level, if editorially assessed.
- Historical question frequency, if evidence exists.
- Sort order.
- Publication status.

## 7.3 Syllabus Detail Pages

Every major topic should support a dedicated educational page.

Content structure:

1. Topic introduction.
2. What to learn.
3. Detailed concepts.
4. Important subtopics.
5. Important formulas or facts.
6. Common question types.
7. Previous-year question references.
8. Related study materials.
9. Related topics.
10. Related articles.
11. Future mock-test references.

## 7.4 Syllabus PDF

Allow administrators to upload an official syllabus PDF.

The page must distinguish between:

- Official syllabus.
- Simplified syllabus breakdown created by the editorial team.

Never present an editorial syllabus explanation as an official document.

---

# 8. PREVIOUS-YEAR QUESTION PAPER LIBRARY

The PYQ module must be implemented in the MVP.

## 8.1 Organisation

Organise papers by:

- Examination.
- Year.
- Exam stage.
- Subject.
- Topic.
- Language.
- Paper type.
- Recruitment board.

## 8.2 PYQ Content

Each paper should support:

- Paper title.
- Exam.
- Year.
- Exam stage.
- Subject.
- Language.
- Description.
- PDF document.
- Official source.
- Publication status.
- Copyright / distribution permissions.
- SEO metadata.

## 8.3 User Experience

Users should be able to:

- Browse papers.
- Search by exam.
- Filter by year.
- Filter by subject.
- Open available PDFs.
- Download permitted documents.
- Explore related study resources.

## 8.4 Future Expansion

The architecture must allow:

- Online question viewing.
- Answer options.
- Correct answers.
- Detailed explanations.
- Topic classification.
- Difficulty classification.
- Online PYQ practice.
- Mock-test conversion.

These are future features, not MVP functionality.

---

# 9. STUDY MATERIALS AND RESOURCE LIBRARY

Build a dedicated resource directory.

## 9.1 Resource Categories

- Short notes.
- Detailed notes.
- Revision notes.
- Formula sheets.
- Important facts.
- Topic-wise PDFs.
- Subject-wise PDFs.
- Exam-wise materials.
- Important questions.
- Vocabulary.
- Static GK.
- Government schemes.
- Current affairs PDFs.
- Previous-year resources.

## 9.2 Resource Data Fields

- Title.
- Slug.
- Description.
- Resource category.
- Related examination.
- Related subject.
- Related topic.
- Language.
- File.
- File type.
- File size.
- Source.
- Author / creator.
- Publication date.
- Last updated.
- Access type.
- SEO information.

## 9.3 Resource Access

Support:
- Public online viewing.
- Public downloads.
- External official document links.
- Restricted resources only if a future business requirement justifies them.

Do not add payment restrictions to the initial free resource library without explicit product approval.

---

# 10. CURRENT AFFAIRS MODULE

Current affairs should be a regularly updated content section.

## 10.1 Daily Current Affairs

Categories:

- National Affairs.
- International Affairs.
- Economy.
- Banking.
- Government Schemes.
- Science and Technology.
- Defence.
- Environment.
- Appointments.
- Awards.
- Important Days.
- Sports.
- Summits.
- Reports and Indexes.
- Important Persons and Places.

## 10.2 Daily Current Affairs Page

Each daily page should contain:

- Date.
- Main headline.
- Short explanation.
- Relevant facts.
- Examination relevance.
- Original source reference.
- Related static GK.
- Related topics.
- Related practice questions, when available.

## 10.3 Monthly Current Affairs

Create a permanent monthly archive.

Examples:

/current-affairs/december-2026/

/current-affairs/november-2026/

Each monthly page should support:
- Monthly summary.
- Topic-wise sections.
- Important events.
- Downloadable revision material.
- Related daily articles.
- Editorial review.

## 10.4 Newspaper Analysis

Create an editorial section for examination-relevant news.

Requirements:
- Original summaries.
- Original explanations.
- Source attribution.
- Publication date.
- Examination relevance.
- Related static knowledge.
- Related practice questions.

Do not reproduce entire newspaper articles or copyrighted editorial content.

---

# 11. ARTICLES, BLOGS AND PREPARATION GUIDES

This is an essential organic traffic module.

## 11.1 Content Categories

- Exam Preparation.
- Preparation Strategies.
- Subject-wise Guides.
- Tips and Tricks.
- Career Guidance.
- Recruitment Updates.
- Examination Analysis.
- Books and Resources.
- Current Affairs Analysis.
- Interview Preparation.
- Last-minute Revision.
- Time Management.
- Study Planning.
- Frequently Asked Questions.

Categories must be CMS-managed.

## 11.2 Article Page Structure

- Breadcrumb.
- Article title.
- Short introduction.
- Author.
- Published date.
- Updated date.
- Featured image.
- Table of contents.
- Article body.
- Relevant internal links.
- Related examinations.
- Related resources.
- FAQs.
- Author information.
- Source references where applicable.
- Share options.
- Relevant CTA.

## 11.3 Article Editor

The CMS should support:

- Rich text editing.
- Headings.
- Paragraphs.
- Tables.
- Ordered and unordered lists.
- Images.
- Captions.
- Links.
- Quotes.
- Callout sections.
- PDF attachments.
- Embeds from approved sources.
- FAQs.
- Table of contents.
- Drafts and scheduled publishing.

Provide an SEO preview.

---

# 12. GLOBAL SEARCH

Search is an essential product feature.

## 12.1 Searchable Content

The global search must cover:

- Government notifications.
- Exams.
- Recruitment organisations.
- Syllabus.
- Subjects.
- Topics.
- PYQs.
- Study materials.
- Articles.
- Current affairs.

## 12.2 Search Behaviour

Support:
- Partial matching.
- Case-insensitive matching.
- Relevant title prioritisation.
- Keyword matching.
- Category-based results.
- Typo tolerance where supported.
- Search suggestions.
- Recent searches within the current session, if appropriate.

## 12.3 Search Results

Divide results into:
- Government Jobs.
- Examinations.
- Syllabus.
- Study Materials.
- Articles.
- Current Affairs.

Each result must link to its original canonical page.

## 12.4 Search Technology

Start with PostgreSQL full-text search and indexed fields.

If search volume and complexity increase, introduce Meilisearch or another dedicated search service.

Do not introduce unnecessary search infrastructure in the MVP.

---

# 13. ADVERTISEMENTS AND PROMOTIONAL MANAGEMENT

All advertisements and internal promotions must be manageable through the CMS.

## 13.1 Advertisement Types

- Homepage banner.
- Sidebar advertisement.
- In-content advertisement.
- Listing page advertisement.
- Article advertisement.
- Footer promotional banner.
- Sponsored content.
- External advertisement network placements.

## 13.2 Advertisement Fields

- Campaign name.
- Ad title.
- Description.
- Image / creative.
- Destination URL.
- Placement.
- Start date.
- End date.
- Active status.
- Device visibility.
- Priority.
- Campaign identifier.

## 13.3 Advertisement Rules

- Ads must not obstruct core content.
- Ads must not cover application buttons.
- Clearly label sponsored placements.
- Avoid excessive advertisements.
- Support desktop and mobile creative sizes.
- Allow individual placement activation and deactivation.
- Do not hardcode advertising scripts throughout the application.

---

# 14. LEAD GENERATION AND EDTECH INTEGRATION

This is a primary business objective.

The public portal must support contextual lead-generation opportunities.

## 14.1 Lead Generation Locations

- Homepage.
- Notification pages.
- Examination pages.
- Syllabus pages.
- Study material pages.
- Preparation articles.
- Current affairs pages.
- Course promotion pages.

## 14.2 Lead Form Fields

Required:
- Name.
- Mobile number.
- Target examination.
- Consent to be contacted.

Optional:
- Email.
- Current qualification.
- State.
- Preferred language.
- Preparation stage.
- Message.

The exact form should be configurable by campaign.

## 14.3 Lead Capture

When a form is submitted:

1. Validate input on the server.
2. Check spam and abuse controls.
3. Store the lead securely.
4. Store consent and submission timestamp.
5. Record source page.
6. Record campaign or CTA identifier.
7. Show confirmation.
8. Notify the internal team.
9. Optionally send the lead to an external CRM through an authorised integration.

## 14.4 Lead Database

Suggested fields:

- Lead ID.
- Name.
- Phone.
- Email.
- Target exam.
- Qualification.
- State.
- Preferred language.
- Message.
- Source page.
- Campaign.
- Consent.
- Created timestamp.
- Integration status.

Do not create a student account for someone submitting an enquiry.

## 14.5 Admin Lead Management

Super Admin and Content Manager can access leads according to configured permissions.

Features:
- View leads.
- Search.
- Filter by exam.
- Filter by campaign.
- Filter by date.
- Export authorised data.
- View lead source.
- View consent status.
- Mark internal follow-up status.

Protect personal information from unauthorised access.

## 14.6 Future Integrations

Architecture should allow:
- CRM.
- WhatsApp Business API.
- Email marketing.
- Course registration system.
- Mentor consultation scheduling.

These integrations should only be activated when credentials and business requirements are available.

---

# 15. SOCIAL MEDIA SHARING

Every important public content page should support sharing.

Platforms:
- WhatsApp.
- Telegram.
- Facebook.
- X.
- LinkedIn.
- Copy Link.

Each page should have:
- Open Graph title.
- Open Graph description.
- Social image.
- Canonical URL.

Share text should be automatically generated using the actual published content title and URL.

Notification sharing should use a concise format containing:
- Recruitment title.
- Organisation.
- Closing date, when verified.
- Website link.

The CMS must support custom social images.

---

# 16. ADMIN CMS — COMPLETE REQUIREMENTS

The CMS is a central part of the project.

The entire public website must be manageable through the CMS.

No important public content should require a developer to edit source code.

## 16.1 Admin Access

Only two initial roles:

### Super Admin

Permissions:
- Complete CMS access.
- Create and edit all content.
- Publish and unpublish.
- Delete or archive content.
- Manage administrators.
- Change roles.
- Manage settings.
- Manage SEO.
- Manage advertisements.
- Manage leads.
- Manage integrations.
- Manage navigation.
- Manage website appearance.
- Manage homepage sections.
- Access analytics.
- View audit logs.

### Content Manager

Permissions:
- Create content.
- Edit permitted content.
- Manage notifications.
- Manage exams.
- Manage syllabuses.
- Manage PYQs.
- Manage study materials.
- Manage articles.
- Manage current affairs.
- Manage media.
- Manage internal promotional content.
- Save drafts.
- Submit content for approval.
- Publish content according to the assigned permission configuration.

Content Manager must not:
- Create or delete Super Admins.
- Change critical security settings.
- Manage secret API credentials.
- Modify system-wide infrastructure settings.

The Super Admin should be able to configure the Content Manager's publishing permissions.

Do not create additional roles such as author, reviewer, analyst or marketing manager in the initial version.

## 16.2 Admin Dashboard

Dashboard should show:

- Total published notifications.
- Active recruitment notifications.
- Recently closed notifications.
- Total exams.
- Total syllabus pages.
- Total published articles.
- Total current affairs posts.
- Total resources.
- Draft content.
- Pending approvals, if approval workflow is enabled.
- Recent updates.
- Recent lead submissions.
- Recent admin activity.

Provide quick actions:
- Add Notification.
- Add Exam.
- Add Syllabus.
- Add PYQ.
- Add Study Material.
- Write Article.
- Add Current Affairs.
- Manage Homepage.

## 16.3 CMS Modules

The admin sidebar should include:

1. Dashboard.
2. Government Jobs.
3. Notifications.
4. Organisations.
5. Recruitment Boards.
6. States and UTs.
7. Exams.
8. Exam Categories.
9. Syllabus.
10. Subjects and Topics.
11. Previous Papers.
12. Study Materials.
13. Current Affairs.
14. Articles.
15. Blog Categories.
16. FAQs.
17. Media Library.
18. Homepage Management.
19. Navigation Management.
20. Advertisement Management.
21. Course Promotions.
22. Lead Management.
23. SEO Management.
24. Redirect Management.
25. Official Sources.
26. Admin Users.
27. Website Settings.
28. Audit Logs.

## 16.4 Universal CMS Features

Every applicable content module should support:

- Create.
- Read.
- Update.
- Archive.
- Delete with confirmation.
- Draft.
- Preview.
- Publish.
- Unpublish.
- Schedule.
- Search.
- Filter.
- Sorting.
- Pagination.
- Bulk actions where appropriate.
- Slug editing.
- SEO editing.
- Media attachment.
- Related content linking.
- Publication history.

Use reusable form components.

Avoid creating completely different editing experiences for similar content types.

## 16.5 Notification Creation Wizard

The notification editor should guide content managers through:

Step 1: Basic information.

Step 2: Organisation and department.

Step 3: Recruitment details.

Step 4: Eligibility.

Step 5: Important dates.

Step 6: Vacancy details.

Step 7: Selection process.

Step 8: Official documents.

Step 9: Linked exam and syllabus.

Step 10: SEO information.

Step 11: Preview and publish.

Allow saving incomplete drafts.

The system must not require every optional field to be filled before saving a draft.

For publication, enforce a configurable minimum set of mandatory fields.

## 16.6 Bulk Management

Support:
- Bulk notification status updates.
- Bulk archive.
- Bulk category assignment where safe.
- CSV import for supported data.
- CSV export.
- Bulk media uploads.

CSV imports must validate every row and provide an error report before making records public.

## 16.7 Media Library

Manage:
- Images.
- PDFs.
- Documents.
- Logos.
- Social media images.
- Course promotional creatives.

Fields:
- File name.
- File type.
- File size.
- Alt text.
- Caption.
- Description.
- Uploaded date.
- Uploaded by.
- Usage references.

Support image optimisation and duplicate detection where practical.

---

# 17. OFFICIAL SOURCE MONITORING AND NOTIFICATION AUTOMATION

This module is planned for expansion and should be designed as a separate backend capability.

It must not publish unverified extracted information automatically.

## 17.1 Official Source Directory

Maintain a source database.

Fields:
- Organisation.
- Recruitment board.
- State.
- Official website.
- Recruitment page URL.
- Source type.
- Monitoring method.
- Last checked.
- Last successful check.
- Monitoring frequency.
- Source status.
- Notes.

## 17.2 Monitoring Methods

Depending on what each official source permits:

- RSS.
- Official API.
- Public data feeds.
- Scheduled website checks.
- Document change detection.
- Permitted HTML monitoring.

Do not assume all government websites offer APIs or permit automated scraping.

Respect website terms, access restrictions, rate limits and applicable law.

## 17.3 AI-Assisted Extraction

Future capability:

- Detect new PDFs.
- Extract text.
- Identify recruitment details.
- Identify application dates.
- Extract eligibility.
- Extract vacancy details.
- Identify source URLs.
- Suggest associated examination profiles.
- Detect possible duplicate notifications.

## 17.4 Human Verification

Every automatically detected notification must enter a review queue.

AI-extracted content must be clearly marked as unverified until approved.

The editor must be able to compare extracted information with the original PDF.

Only approved content can be published.

---

# 18. DATABASE ARCHITECTURE

Use PostgreSQL as the main database.

The schema must be relational, normalised where appropriate and designed for content relationships.

## 18.1 Core Tables

### System and administration

- admin_users
- admin_roles
- admin_permissions
- admin_sessions, if required beyond managed authentication
- audit_logs
- website_settings
- navigation_items
- homepage_sections

### Geographic and recruitment data

- states
- union_territories
- organisations
- recruitment_boards
- departments
- job_categories
- qualifications
- employment_types
- official_sources

### Notifications

- notifications
- notification_vacancies
- notification_dates
- notification_eligibility
- notification_fees
- notification_documents
- notification_updates
- notification_related_content

### Examination data

- exams
- exam_categories
- exam_stages
- exam_eligibility
- exam_patterns
- exam_notifications

### Syllabus

- syllabuses
- syllabus_subjects
- syllabus_units
- syllabus_topics
- syllabus_subtopics
- syllabus_resources

### Previous papers

- question_papers
- question_paper_files
- question_paper_topics

### Future question bank

- questions
- question_options
- question_answers
- question_explanations
- question_tags

### Future mock tests

- mock_tests
- mock_test_sections
- mock_test_questions
- mock_test_configurations

These future tables should only be implemented when the corresponding module is developed, unless an approved architecture decision requires them earlier.

### Educational content

- study_materials
- articles
- article_categories
- article_tags
- current_affairs
- current_affairs_categories
- faqs
- authors

### Business and marketing

- leads
- lead_campaigns
- promotional_banners
- courses
- advertisements
- advertisement_placements

### Shared infrastructure

- media_assets
- seo_metadata
- redirects
- content_revisions
- content_relationships
- translations (future)
- source_monitoring_logs (future)

## 18.2 Database Relationship Requirements

Examples:

- One organisation can have multiple recruitment boards or recruitment notices.
- One exam can have multiple notifications.
- One exam can have multiple exam stages.
- One exam can have multiple syllabus versions.
- One syllabus can have multiple subjects.
- One subject can have multiple topics.
- One topic can have multiple subtopics.
- One topic can link to multiple study materials.
- One examination can link to multiple question papers.
- One article can link to multiple examinations.
- One notification can link to one or more related examinations.
- One content record can have multiple media attachments.

Use proper foreign keys and database constraints.

## 18.3 Database Rules

- Use UUID primary keys where appropriate.
- Use unique slugs within their content type or canonical namespace.
- Use created_at and updated_at timestamps.
- Track published_at separately.
- Use soft deletion or archival for important content.
- Add indexes to search and filter columns.
- Use transactions for related multi-table updates.
- Validate all incoming data.
- Prevent orphaned relationships.
- Store date and time consistently using UTC timestamps.
- Store date-only recruitment dates as date values rather than artificial timestamps.
- Support multiple documents per notification.
- Support syllabus version history.

Do not place the entire notification or syllabus inside a single unstructured JSON column.

Use relational tables for important searchable fields.

JSONB may be used for genuinely flexible metadata, not as a substitute for a proper schema.

---

# 19. TECHNOLOGY STACK

Recommended production architecture:

## Frontend and application

- Next.js.
- React.
- TypeScript.
- App Router.
- Tailwind CSS.
- Accessible reusable UI components.

## Backend and database

- Supabase.
- PostgreSQL.
- Supabase Auth.
- Supabase Storage.
- Row Level Security.
- Server-side API routes / server actions where appropriate.

## Hosting

- Vercel for application deployment.
- Cloudflare for DNS, CDN and security.
- Managed database backups.

## Search

- PostgreSQL full-text search initially.
- Meilisearch or equivalent in a later phase if required.

## Analytics

- Google Analytics 4.
- Google Search Console.
- Vercel Analytics or equivalent.
- Sentry for error monitoring.

## Email

Use a managed transactional email service such as Resend or an equivalent provider.

## Automation

- Scheduled server-side jobs.
- Background task processing when required.
- Source monitoring workers in a future phase.

## File storage

Use Supabase Storage or compatible object storage.

Separate:
- Public approved media.
- Public educational resources.
- Restricted administrative documents.
- Temporary uploads.

Do not expose private administrative documents through public URLs.

---

# 20. APPLICATION ARCHITECTURE

Recommended architecture:

Public visitor
→ Next.js frontend
→ Server-side rendering / static generation
→ Server-side data access
→ PostgreSQL / Supabase

Admin user
→ Secure admin authentication
→ Admin permission verification
→ CMS interface
→ Validated server operations
→ PostgreSQL

Lead submission
→ Public form
→ Server validation
→ Spam protection
→ Lead database
→ Admin notification / authorised CRM integration

Official source monitoring (future)
→ Scheduled worker
→ Source detection
→ Document extraction
→ Verification queue
→ CMS approval
→ Public publishing

## 20.1 Rendering Strategy

Use the appropriate rendering approach for each page.

Static generation or revalidation:
- Permanent exam profiles.
- Syllabus pages.
- Static category pages.
- Frequently accessed educational guides.

Server rendering or dynamic rendering:
- Current notification listings.
- Search results.
- Frequently updated content.
- Date-sensitive information.

Use incremental revalidation or a reliable cache invalidation mechanism after CMS publication and updates.

Do not allow cached pages to continue showing outdated application dates after an important update.

## 20.2 API Architecture

Use server-side data access for sensitive operations.

Public endpoints should only expose approved published content.

Admin endpoints must require authentication and role validation.

Every API must:
- Validate request data.
- Validate permissions.
- Handle errors.
- Prevent unsafe queries.
- Avoid exposing internal secrets.
- Return predictable response structures.

---

# 21. SEO REQUIREMENTS

SEO is a primary product requirement, not an optional marketing addition.

The entire architecture must be SEO-first.

## 21.1 URL Architecture

Examples:

Government Jobs:

/government-jobs/

/government-jobs/central/

/government-jobs/kerala/

/government-jobs/tamil-nadu/

/government-jobs/qualification/graduation/

Notifications:

/notifications/ssc-cgl-2026/

/notifications/kerala-psc-ldc-2026/

Exams:

/exams/ssc-cgl/

/exams/upsc-civil-services/

/exams/kerala-psc-degree-level/

Syllabus:

/exams/ssc-cgl/syllabus/

/exams/ssc-cgl/syllabus/quantitative-aptitude/

/exams/ssc-cgl/syllabus/quantitative-aptitude/percentage/

Previous papers:

/previous-papers/ssc-cgl/

/previous-papers/kerala-psc-degree-level/

Study materials:

/study-materials/

/study-materials/quantitative-aptitude/

Current affairs:

/current-affairs/daily/

/current-affairs/december-2026/

Articles:

/articles/ssc-cgl-preparation-strategy/

/articles/how-to-prepare-for-kerala-psc/

All slugs must be editable through the CMS.

Slug changes must trigger a redirect-management process.

## 21.2 SEO Fields

Every indexable content record should support:

- SEO title.
- Meta description.
- Canonical URL.
- Slug.
- Open Graph title.
- Open Graph description.
- Open Graph image.
- Robots directive.
- Breadcrumb configuration where needed.
- Structured data where appropriate.

## 21.3 Technical SEO

Implement:

- Server-rendered meaningful page content.
- XML sitemap generation.
- Sitemap index for large content volumes.
- Robots.txt.
- Canonical tags.
- Correct redirects.
- Breadcrumbs.
- Mobile-first layouts.
- Semantic HTML.
- Proper H1-H6 hierarchy.
- Optimised images.
- Descriptive image alt text.
- Fast response times.
- Clean pagination.
- Internal linking.
- Search-friendly content structure.
- Duplicate URL protection.

## 21.4 Structured Data

Use applicable schema types:

- Organization.
- WebSite.
- BreadcrumbList.
- Article.
- NewsArticle, only when appropriate.
- Course, where eligible.
- Other relevant types supported by current search-engine guidelines.

Never add false reviews, ratings, exam results or unsupported structured information.

Validate structured data before launch.

Do not assume schema automatically guarantees enhanced search appearance.

## 21.5 SEO Content Quality

Every important page must have unique and useful information.

Avoid:
- Mass-generated thin content.
- Duplicate state pages.
- Copied recruitment descriptions.
- Keyword stuffing.
- Fake FAQs.
- Unnecessary indexed filter combinations.
- Automatically generated empty pages.

Each notification should provide genuine recruitment information and official source references.

Each syllabus page should provide meaningful educational value.

## 21.6 Search Console

Configure:
- Domain property.
- Sitemap submission.
- Index coverage monitoring.
- Core Web Vitals.
- Search performance.
- Important page monitoring.

---

# 22. PERFORMANCE REQUIREMENTS

The website must be lightweight and fast.

Target performance:

- Mobile-first.
- Fast initial page rendering.
- Minimal client-side JavaScript.
- Server-rendered content.
- Optimised images.
- Lazy loading below the fold.
- Efficient database queries.
- Pagination for long listings.
- Caching for stable content.
- Revalidation after updates.
- Avoid unnecessary third-party scripts.

Core Web Vitals targets:

- LCP: 2.5 seconds or less.
- INP: 200 milliseconds or less.
- CLS: 0.1 or less.

Targets should be measured using real-user field data where possible, not only local development tests.

Avoid:
- Heavy animation libraries.
- Large UI frameworks.
- Excessive icon packages.
- Unnecessary client components.
- Huge unoptimised PDFs loaded directly into pages.
- Repeated database queries.
- Uncontrolled advertisement scripts.

---

# 23. SECURITY REQUIREMENTS

Security must be implemented throughout development.

## 23.1 Authentication

- Secure admin login.
- Strong password requirements.
- MFA for Super Admin accounts.
- Secure session handling.
- Session expiry.
- Logout functionality.
- Password reset.
- Login rate limiting.

## 23.2 Authorisation

- Role-based access control.
- Server-side permission verification.
- Database-level access restrictions.
- Supabase RLS.
- No reliance on frontend-only checks.

## 23.3 Secret Management

- Store secrets in environment variables.
- Never expose service-role keys.
- Never hardcode database passwords.
- Never expose private API tokens.
- Never commit .env files.
- Provide .env.example with placeholder names only.

## 23.4 Input Security

- Validate all inputs.
- Sanitise rich text.
- Protect against SQL injection.
- Protect against XSS.
- Protect against CSRF where relevant.
- Rate-limit public forms.
- Implement bot protection.
- Validate uploaded files.

## 23.5 File Security

- Validate MIME types.
- Validate file extensions.
- Limit file sizes.
- Restrict upload permissions.
- Use secure storage policies.
- Scan suspicious uploads where feasible.
- Prevent executable file uploads.
- Prevent public exposure of private files.

## 23.6 Infrastructure Security

- Cloudflare WAF.
- Rate limiting.
- HTTPS.
- Secure headers.
- Database backups.
- Dependency scanning.
- Error monitoring.
- Audit logs.
- Regular security reviews.

Follow OWASP security recommendations and test the deployed application.

---

# 24. CONTENT GOVERNANCE AND TRUST

The platform's credibility depends on accurate information.

## 24.1 Source Attribution

Every recruitment notification should include:

- Original authority.
- Official website.
- Original notification URL.
- Original PDF, where permitted.
- Source publication date.
- Last checked date.
- Last updated date on the platform.

## 24.2 Verification

The editorial team must verify:
- Recruitment title.
- Vacancy count.
- Important dates.
- Eligibility.
- Age limits.
- Salary.
- Application fee.
- Selection process.
- Application URL.

Never invent missing information.

Use:
- Not specified.
- Not announced.
- Refer to official notification.
- To be announced.

Where appropriate.

## 24.3 Corrections

Provide an editorial correction process.

If an incorrect detail is discovered:
1. Edit the affected information.
2. Record the change.
3. Update the last modified date.
4. Add a public correction note if the error materially affected candidates.
5. Verify the corrected information against the source.

## 24.4 Editorial Policies

CMS-managed pages:
- About Us.
- Editorial Policy.
- Fact-checking Policy.
- Correction Policy.
- Privacy Policy.
- Terms and Conditions.
- Disclaimer.

---

# 25. MULTILINGUAL FUTURE ARCHITECTURE

The initial interface and editorial content will be English.

However, the architecture must support multilingual expansion.

Future languages:
- Malayalam.
- Hindi.
- Tamil.
- Kannada.
- Telugu.
- Other Indian languages.

## 25.1 Translation Architecture

Use translation-ready content structures.

A future translation record should connect:

Original content ID
→ Language
→ Translated title
→ Translated body
→ Translated metadata
→ Translated slug
→ Publication status.

Support language-specific canonical URLs and hreflang tags where appropriate.

Do not create duplicate records for the same translated content without a shared content relationship.

## 25.2 Official Documents in Native Languages

The platform must allow an official notification PDF in its original language.

Example:
- Website summary: English.
- Original notification: Malayalam.
- Official application page: Original recruitment authority.

This is acceptable in the initial release.

The system should support multiple official documents and language labels.

Never assume an English translation exists when it does not.

---

# 26. ADMIN WEBSITE SETTINGS

The CMS must provide a central settings area.

## General settings
- Website name.
- Logo.
- Favicon.
- Website description.
- Contact details.
- Social links.
- Default language.
- Time zone.

## Appearance
- Primary colour.
- Secondary colour.
- Global promotional banner.
- Homepage section visibility.
- Footer configuration.
- Navigation configuration.

## SEO
- Default SEO title pattern.
- Default meta description.
- Default social image.
- Default robots settings.
- Sitemap settings.

## Integrations
- Analytics IDs.
- Search Console verification.
- Email provider.
- CRM configuration.
- Advertising integrations.

Secret values must be stored securely and only accessible to Super Admins.

## Notifications
- Admin email alerts.
- Lead submission alerts.
- Content publishing alerts.
- Notification update alerts.

## Content configuration
- Job categories.
- Qualifications.
- States.
- UTs.
- Exam categories.
- Article categories.
- Current affairs categories.
- Resource categories.
- Notification statuses.

---

# 27. ANALYTICS AND TRACKING

Integrate analytics from the beginning.

Track:

- Page views.
- Organic landing pages.
- Notification detail views.
- Official application link clicks.
- Official PDF clicks.
- Study material downloads.
- Article engagement.
- Global search queries.
- Filter usage.
- Lead form starts.
- Lead form submissions.
- Mentor CTA clicks.
- Course CTA clicks.
- Advertisement impressions and clicks where supported.

Do not send personal information such as phone numbers or email addresses to Google Analytics.

Provide a consent-aware approach for analytics and advertising where required.

---

# 28. DESIGN SYSTEM AND UI REQUIREMENTS

## 28.1 Visual Direction

The website should look like a modern, premium educational information platform.

Avoid:
- Traditional cluttered job portal layouts.
- Excessive colour combinations.
- Unnecessary gradients.
- Overly decorative graphics.
- Excessive animations.
- Tiny text.
- Dense unstructured tables.
- Aggressive promotional sections.

## 28.2 Colour System

Suggested direction:

Primary: Deep Royal Blue.

Secondary: Emerald Green.

Background: White / Warm White.

Surface: Light Neutral Grey.

Text: Dark Navy / Charcoal.

Success: Green.

Warning: Amber.

Error: Red.

All colour combinations must meet accessibility contrast requirements.

## 28.3 Typography

Suggested fonts:
- Inter.
- Manrope.

Use a clear hierarchy for:
- Page headings.
- Section headings.
- Body content.
- Table content.
- Metadata.
- Buttons.

## 28.4 Component Library

Build reusable components:

- Header.
- Footer.
- Search bar.
- Search suggestions.
- Notification card.
- Exam card.
- Category card.
- State card.
- Information table.
- Status badge.
- Breadcrumb.
- Filter sidebar.
- Mobile filter drawer.
- Pagination.
- Article card.
- Resource card.
- PDF viewer/link component.
- CTA banner.
- Lead form.
- FAQ accordion.
- Related content section.
- Advertisement slot.
- Empty state.
- Loading state.
- Error state.

## 28.5 Responsive Requirements

Desktop:
- Full navigation.
- Multi-column layouts.
- Sidebar filters.
- Article sidebars where useful.

Tablet:
- Adaptive navigation.
- Reduced columns.
- Collapsible filters.

Mobile:
- Compact header.
- Easy search access.
- Single-column cards.
- Filter drawer.
- Readable tables.
- Touch-friendly controls.
- Clear buttons.
- No horizontal page overflow.

Mobile experience is a critical priority.

---

# 29. REQUIRED PUBLIC ROUTES

Implement these route families.

Home:
/

Jobs:
/government-jobs/
/government-jobs/central/
/government-jobs/states/
/government-jobs/states/[state-slug]/
/government-jobs/union-territories/[ut-slug]/
/government-jobs/category/[category-slug]/
/government-jobs/qualification/[qualification-slug]/

Notifications:
/notifications/
/notifications/[notification-slug]/

Exams:
/exams/
/exams/[exam-slug]/

Syllabus:
/exams/[exam-slug]/syllabus/
/exams/[exam-slug]/syllabus/[subject-slug]/
/exams/[exam-slug]/syllabus/[subject-slug]/[topic-slug]/

Previous papers:
/previous-papers/
/previous-papers/[exam-slug]/

Study materials:
/study-materials/
/study-materials/[resource-slug]/

Current affairs:
/current-affairs/
/current-affairs/daily/
/current-affairs/[year]/[month]/
/current-affairs/[article-slug]/

Articles:
/articles/
/articles/[article-slug]/
/articles/category/[category-slug]/

Business:
/courses/
/contact/
/about/
/privacy-policy/
/terms-and-conditions/
/disclaimer/
/editorial-policy/
/correction-policy/

Search:
/search/

System:
/robots.txt
/sitemap.xml

All routes must resolve to meaningful pages.

Do not publish empty placeholder pages.

---

# 30. REQUIRED ADMIN ROUTES

Suggested admin routes:

/admin/login

/admin/dashboard

/admin/notifications

/admin/notifications/new

/admin/notifications/[id]/edit

/admin/organisations

/admin/recruitment-boards

/admin/states

/admin/exams

/admin/exams/new

/admin/syllabus

/admin/previous-papers

/admin/study-materials

/admin/current-affairs

/admin/articles

/admin/faqs

/admin/media

/admin/homepage

/admin/navigation

/admin/advertisements

/admin/promotions

/admin/leads

/admin/seo

/admin/redirects

/admin/official-sources

/admin/users

/admin/settings

/admin/audit-logs

Protect every admin route and server operation.

---

# 31. DEVELOPMENT WORKFLOW

The application must be developed in controlled stages.

## Stage 1: Project Foundation

- Create Next.js project.
- Configure TypeScript.
- Configure Tailwind.
- Establish design system.
- Configure Supabase.
- Set up database migrations.
- Configure environment variables.
- Set up Git.
- Configure linting and formatting.
- Configure development and production environments.

Deliverable: Stable project foundation.

## Stage 2: Database and Authentication

- Create database schema.
- Configure relationships.
- Configure indexes.
- Configure RLS.
- Configure Supabase Auth.
- Create Super Admin.
- Create Content Manager.
- Implement permissions.
- Create audit logging.

Deliverable: Secure backend.

## Stage 3: CMS Development

- Dashboard.
- Notification management.
- Exam management.
- Syllabus management.
- PYQ management.
- Study material management.
- Article management.
- Current affairs management.
- Media library.
- Lead management.
- SEO management.
- Settings.

Deliverable: Functional content management system.

## Stage 4: Public Website

- Header.
- Footer.
- Homepage.
- Job listings.
- Notification pages.
- State pages.
- Exam directory.
- Exam pages.
- Syllabus pages.
- PYQ pages.
- Study materials.
- Articles.
- Current affairs.
- Search.

Deliverable: Fully functional public platform.

## Stage 5: Business Features

- Lead forms.
- Course promotion.
- Mentor CTA.
- Advertisement placements.
- Social sharing.
- Analytics events.

Deliverable: Lead-generation-ready website.

## Stage 6: SEO and Performance

- Metadata.
- Sitemap.
- Robots.
- Canonicals.
- Structured data.
- Internal links.
- Image optimisation.
- Caching.
- Core Web Vitals testing.

Deliverable: SEO-ready website.

## Stage 7: Quality Assurance

- Functional testing.
- Responsive testing.
- Database security testing.
- CMS permission testing.
- Form testing.
- SEO validation.
- Performance testing.
- Backup testing.
- Production deployment testing.

Deliverable: Production-ready website.

---

# 32. ACCEPTANCE CRITERIA

The MVP will not be considered complete until the following are satisfied.

## Public website

- [ ] Homepage works on desktop and mobile.
- [ ] Central Government listings work.
- [ ] All 28 states are available.
- [ ] All 8 UTs are available.
- [ ] State-wise pages work.
- [ ] Notification listing and filtering work.
- [ ] Notification details render correctly.
- [ ] Official source links work.
- [ ] Exam directory works.
- [ ] Exam detail pages work.
- [ ] Syllabus hierarchy works.
- [ ] PYQ library works.
- [ ] Study materials work.
- [ ] Current affairs work.
- [ ] Articles work.
- [ ] Global search works.
- [ ] Social sharing works.
- [ ] Lead forms work.
- [ ] Course promotional CTAs work.
- [ ] Advertisements render correctly.
- [ ] No broken links.
- [ ] No empty public content pages.

## CMS

- [ ] Super Admin can access all functions.
- [ ] Content Manager has restricted permissions.
- [ ] Notification creation works.
- [ ] Notification editing works.
- [ ] Notification update history works.
- [ ] Exam management works.
- [ ] Syllabus management works.
- [ ] PYQ management works.
- [ ] Study material management works.
- [ ] Article management works.
- [ ] Current affairs management works.
- [ ] Media uploads work.
- [ ] Homepage sections can be managed.
- [ ] Navigation can be managed.
- [ ] SEO fields can be edited.
- [ ] Leads can be viewed and exported securely.
- [ ] Advertisements can be managed.
- [ ] Content can be archived.
- [ ] Changes appear on the public website after revalidation.
- [ ] Audit logs record important actions.

## Security

- [ ] No exposed service-role keys.
- [ ] All privileged operations are server-authorised.
- [ ] RLS policies are tested.
- [ ] Admin routes are protected.
- [ ] File upload restrictions work.
- [ ] Lead forms are protected against spam.
- [ ] Input validation works.
- [ ] Backups are configured.
- [ ] HTTPS is enabled.

## SEO and performance

- [ ] Every public content type has metadata.
- [ ] Canonical tags work.
- [ ] Sitemap works.
- [ ] Robots.txt works.
- [ ] Structured data is validated.
- [ ] Images are optimised.
- [ ] Pages are mobile responsive.
- [ ] Core Web Vitals targets are tested.
- [ ] No unintended noindex directives.
- [ ] Important content is rendered in the initial HTML.
- [ ] No duplicate indexable filter URLs.

---

# 33. AI DEVELOPMENT RULES — MANDATORY

These rules apply throughout development, regardless of which AI coding tool is used.

The AI must treat this PRD as the authoritative product specification.

## Rule 1: Do not invent requirements

Do not add features that are not specified.

Do not create:
- Aspirant dashboards.
- User accounts.
- Subscription systems.
- Payment gateways.
- Student tracking.
- Extra admin roles.
- Active mock-test functionality in the MVP.

Future modules must remain inactive.

## Rule 2: Do not generate fake content

Never invent:
- Government notifications.
- Recruitment dates.
- Vacancy counts.
- Eligibility conditions.
- Salary figures.
- Exam patterns.
- Official sources.
- Government URLs.
- PYQs.

Use verified content only.

For development previews, use clearly labelled sample records and never present them as live recruitment information.

## Rule 3: Do not hardcode CMS content

All dynamic website content must come from the database.

Examples:
- Notifications.
- Exam information.
- Syllabus.
- Articles.
- Current affairs.
- Study materials.
- Homepage sections.
- Promotional banners.
- Navigation.
- Advertisement placements.
- FAQs.

Only structural UI elements and sensible default design configuration may remain in code.

## Rule 4: Every important module needs complete CRUD

Do not build a frontend that only displays content.

The CMS must allow the team to create, edit, preview, publish, archive and manage the associated content.

## Rule 5: Do not use dummy buttons

Every visible button must have a working action.

If a future feature is not active, do not show a non-functional button.

## Rule 6: Use reusable components

Avoid repeated page implementations.

Notification pages must use a common template.

Exam pages must use a common template.

Articles must use a common template.

The same applies to cards, tables, forms, navigation and admin interfaces.

## Rule 7: Preserve existing architecture

Before modifying the project:
- Inspect the repository.
- Inspect the current database schema.
- Inspect existing components.
- Review the environment setup.
- Review existing migrations.

Never overwrite or remove existing functionality without understanding its purpose.

## Rule 8: Use migrations

Every database change must be recorded in version-controlled migrations.

Never make undocumented production schema changes.

## Rule 9: Security first

Never bypass:
- Authentication.
- Authorisation.
- RLS.
- Server-side validation.
- Input sanitisation.

Never expose service-role keys.

## Rule 10: Do not sacrifice SEO for UI convenience

Use server-rendered content.

Avoid rendering all important information only after client-side JavaScript execution.

Ensure metadata, canonical URLs and structured content are correctly implemented.

## Rule 11: Avoid unnecessary dependencies

Use a small and reliable dependency set.

Do not install multiple packages for features already supported by the existing stack.

## Rule 12: Complete each stage before proceeding

For every development stage:
1. Inspect.
2. Plan.
3. Implement.
4. Test.
5. Fix errors.
6. Verify.
7. Document completion.

Do not claim completion when only the UI has been created.

## Rule 13: No fake integrations

Do not pretend that:
- Notifications are automatically collected when no monitoring integration exists.
- PDFs are officially verified when they have not been checked.
- Emails are sent when no email provider is configured.
- Leads reach a CRM when no integration is connected.

Clearly identify unconfigured integrations.

## Rule 14: Future functionality must be isolated

Build extensible relationships and interfaces without prematurely activating future functionality.

Mock tests, multilingual content and user accounts must not complicate the initial public experience.

## Rule 15: Deployment readiness

Before production:
- Run type checks.
- Run lint.
- Run build.
- Test all critical flows.
- Test database permissions.
- Test responsive layouts.
- Test SEO metadata.
- Verify environment variables.
- Verify backups.
- Verify production domain and SSL.

---

# 34. FINAL PRODUCT DEFINITION

The final MVP should deliver:

A modern, fast, secure and SEO-friendly public government examination information platform covering Central Government, all Indian States and Union Territories.

It must combine:
- Government recruitment notifications.
- Detailed recruitment information.
- Examination profiles.
- Syllabus breakdowns.
- Previous-year question papers.
- Study materials.
- Daily and monthly current affairs.
- Educational articles.
- Preparation guides.
- Global search.
- Lead generation.
- Coaching promotions.
- Advertisement placements.
- A fully manageable custom CMS.

The platform must be designed so the internal team can operate it independently without requiring developers to publish ordinary content or make routine website updates.

The public website must remain free to access initially and must focus on delivering genuine educational value.

The architecture must support future expansion into mock tests, user accounts, personalised preparation, multilingual content and automated notification collection.

## Final Product Philosophy

**Discover the opportunity. Understand the examination. Find the right resources. Prepare with confidence.**

The website should become a trusted daily information destination for government job aspirants across India.

---

**END OF MASTER PRD**

**Development instruction:** Treat this document as the master specification. Any implementation decision that changes product scope, data architecture, security, user permissions or public functionality must be documented and approved before proceeding.