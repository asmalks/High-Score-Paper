-- Migration 0005: Structural Reference Seed Data (No Fake Recruitment Data)
-- Seeds: 2 Admin Roles, 28 Indian States, 8 Union Territories, Qualifications,
-- Employment Types, Categories, Ad Placements, Navigation, Homepage Sections & Policy Pages

-- 1. Admin Roles (Strictly 2 roles per PRD §16.1)
INSERT INTO public.admin_roles (slug, name, description)
VALUES
  ('super_admin', 'Super Admin', 'Complete CMS, security, user role, SEO, lead, advertisement, and website settings control.'),
  ('content_manager', 'Content Manager', 'Editorial management for notifications, exams, syllabuses, PYQs, study materials, articles, current affairs, and media.')
ON CONFLICT (slug) DO NOTHING;

-- 2. All 28 Indian States (PRD §3.2)
INSERT INTO public.states (name, slug, code, psc_name, sort_order) VALUES
  ('Andhra Pradesh', 'andhra-pradesh', 'AP', 'Andhra Pradesh Public Service Commission (APPSC)', 1),
  ('Arunachal Pradesh', 'arunachal-pradesh', 'AR', 'Arunachal Pradesh Public Service Commission (APPSC)', 2),
  ('Assam', 'assam', 'AS', 'Assam Public Service Commission (APSC)', 3),
  ('Bihar', 'bihar', 'BR', 'Bihar Public Service Commission (BPSC)', 4),
  ('Chhattisgarh', 'chhattisgarh', 'CG', 'Chhattisgarh Public Service Commission (CGPSC)', 5),
  ('Goa', 'goa', 'GA', 'Goa Public Service Commission (GPSC)', 6),
  ('Gujarat', 'gujarat', 'GJ', 'Gujarat Public Service Commission (GPSC)', 7),
  ('Haryana', 'haryana', 'HR', 'Haryana Public Service Commission (HPSC)', 8),
  ('Himachal Pradesh', 'himachal-pradesh', 'HP', 'Himachal Pradesh Public Service Commission (HPPSC)', 9),
  ('Jharkhand', 'jharkhand', 'JH', 'Jharkhand Public Service Commission (JPSC)', 10),
  ('Karnataka', 'karnataka', 'KA', 'Karnataka Public Service Commission (KPSC)', 11),
  ('Kerala', 'kerala', 'KL', 'Kerala Public Service Commission (Kerala PSC)', 12),
  ('Madhya Pradesh', 'madhya-pradesh', 'MP', 'Madhya Pradesh Public Service Commission (MPPSC)', 13),
  ('Maharashtra', 'maharashtra', 'MH', 'Maharashtra Public Service Commission (MPSC)', 14),
  ('Manipur', 'manipur', 'MN', 'Manipur Public Service Commission (MPSC)', 15),
  ('Meghalaya', 'meghalaya', 'ML', 'Meghalaya Public Service Commission (MPSC)', 16),
  ('Mizoram', 'mizoram', 'MZ', 'Mizoram Public Service Commission (MPSC)', 17),
  ('Nagaland', 'nagaland', 'NL', 'Nagaland Public Service Commission (NPSC)', 18),
  ('Odisha', 'odisha', 'OD', 'Odisha Public Service Commission (OPSC)', 19),
  ('Punjab', 'punjab', 'PB', 'Punjab Public Service Commission (PPSC)', 20),
  ('Rajasthan', 'rajasthan', 'RJ', 'Rajasthan Public Service Commission (RPSC)', 21),
  ('Sikkim', 'sikkim', 'SK', 'Sikkim Public Service Commission (SPSC)', 22),
  ('Tamil Nadu', 'tamil-nadu', 'TN', 'Tamil Nadu Public Service Commission (TNPSC)', 23),
  ('Telangana', 'telangana', 'TG', 'Telangana State Public Service Commission (TGPSC)', 24),
  ('Tripura', 'tripura', 'TR', 'Tripura Public Service Commission (TPSC)', 25),
  ('Uttar Pradesh', 'uttar-pradesh', 'UP', 'Uttar Pradesh Public Service Commission (UPPSC)', 26),
  ('Uttarakhand', 'uttarakhand', 'UK', 'Uttarakhand Public Service Commission (UKPSC)', 27),
  ('West Bengal', 'west-bengal', 'WB', 'West Bengal Public Service Commission (WBPSC)', 28)
ON CONFLICT (slug) DO NOTHING;

-- 3. All 8 Indian Union Territories (PRD §3.2)
INSERT INTO public.union_territories (name, slug, code, authority_name, sort_order) VALUES
  ('Andaman and Nicobar Islands', 'andaman-and-nicobar-islands', 'AN', 'Andaman & Nicobar Administration', 1),
  ('Chandigarh', 'chandigarh', 'CH', 'Chandigarh Administration', 2),
  ('Dadra and Nagar Haveli and Daman and Diu', 'dadra-and-nagar-haveli-and-daman-and-diu', 'DN', 'U.T. Administration of DNH & DD', 3),
  ('Delhi', 'delhi', 'DL', 'Delhi Subordinate Services Selection Board (DSSSB)', 4),
  ('Jammu and Kashmir', 'jammu-and-kashmir', 'JK', 'Jammu & Kashmir Public Service Commission (JKPSC)', 5),
  ('Ladakh', 'ladakh', 'LA', 'Administration of UT of Ladakh', 6),
  ('Lakshadweep', 'lakshadweep', 'LD', 'Lakshadweep Administration', 7),
  ('Puducherry', 'puducherry', 'PY', 'Government of Puducherry Recruitment', 8)
ON CONFLICT (slug) DO NOTHING;

-- 4. Qualifications (PRD §5.2)
INSERT INTO public.qualifications (name, slug, sort_order) VALUES
  ('10th Pass', '10th-pass', 1),
  ('12th Pass', '12th-pass', 2),
  ('Diploma', 'diploma', 3),
  ('ITI', 'iti', 4),
  ('Undergraduate', 'undergraduate', 5),
  ('Graduate', 'graduation', 6),
  ('Postgraduate', 'postgraduate', 7),
  ('Professional Degree', 'professional-degree', 8),
  ('Other', 'other', 9)
ON CONFLICT (slug) DO NOTHING;

-- 5. Employment Types
INSERT INTO public.employment_types (name, slug) VALUES
  ('Permanent / Regular', 'permanent'),
  ('Contractual', 'contractual'),
  ('Apprenticeship', 'apprenticeship'),
  ('Deputation', 'deputation'),
  ('Temporary', 'temporary')
ON CONFLICT (slug) DO NOTHING;

-- 6. Central & State Job Categories (PRD §3.3)
INSERT INTO public.job_categories (name, slug, jurisdiction_scope, sort_order, is_featured) VALUES
  ('UPSC', 'upsc', 'central', 1, true),
  ('SSC', 'ssc', 'central', 2, true),
  ('Railway Recruitment Boards', 'railways', 'central', 3, true),
  ('Banking', 'banking', 'central', 4, true),
  ('Defence', 'defence', 'central', 5, true),
  ('Police and Paramilitary', 'police-paramilitary', 'both', 6, false),
  ('Central Government Ministries', 'central-ministries', 'central', 7, false),
  ('Public Sector Undertakings', 'psu', 'central', 8, false),
  ('Teaching and Education', 'teaching', 'both', 9, true),
  ('Medical and Healthcare', 'medical-healthcare', 'both', 10, false),
  ('Scientific and Research Institutions', 'scientific-research', 'central', 11, false),
  ('Universities and Central Institutions', 'universities', 'both', 12, false),
  ('Apprenticeships', 'apprenticeships', 'both', 13, false),
  ('State PSC', 'state-psc', 'state', 14, true),
  ('Other Recruitment', 'other', 'both', 15, false)
ON CONFLICT (slug) DO NOTHING;

-- 7. Exam Categories (PRD §6.1)
INSERT INTO public.exam_categories (name, slug, sort_order) VALUES
  ('UPSC', 'upsc', 1),
  ('SSC', 'ssc', 2),
  ('State PSC', 'state-psc', 3),
  ('Banking', 'banking', 4),
  ('Railway', 'railway', 5),
  ('Defence', 'defence', 6),
  ('Police', 'police', 7),
  ('Teaching', 'teaching', 8),
  ('University Recruitment', 'university-recruitment', 9),
  ('Other Competitive Examinations', 'other', 10)
ON CONFLICT (slug) DO NOTHING;

-- 8. Article Categories (PRD §11.1)
INSERT INTO public.article_categories (name, slug, sort_order) VALUES
  ('Exam Preparation', 'exam-preparation', 1),
  ('Preparation Strategies', 'preparation-strategies', 2),
  ('Subject-wise Guides', 'subject-wise-guides', 3),
  ('Tips and Tricks', 'tips-and-tricks', 4),
  ('Career Guidance', 'career-guidance', 5),
  ('Recruitment Updates', 'recruitment-updates', 6),
  ('Examination Analysis', 'examination-analysis', 7),
  ('Books and Resources', 'books-and-resources', 8),
  ('Current Affairs Analysis', 'current-affairs-analysis', 9),
  ('Interview Preparation', 'interview-preparation', 10),
  ('Last-minute Revision', 'last-minute-revision', 11),
  ('Time Management', 'time-management', 12),
  ('Study Planning', 'study-planning', 13),
  ('Frequently Asked Questions', 'faqs', 14)
ON CONFLICT (slug) DO NOTHING;

-- 9. Current Affairs Categories (PRD §10.1)
INSERT INTO public.current_affairs_categories (name, slug, sort_order) VALUES
  ('National Affairs', 'national-affairs', 1),
  ('International Affairs', 'international-affairs', 2),
  ('Economy', 'economy', 3),
  ('Banking', 'banking', 4),
  ('Government Schemes', 'government-schemes', 5),
  ('Science and Technology', 'science-and-technology', 6),
  ('Defence', 'defence', 7),
  ('Environment', 'environment', 8),
  ('Appointments', 'appointments', 9),
  ('Awards', 'awards', 10),
  ('Important Days', 'important-days', 11),
  ('Sports', 'sports', 12),
  ('Summits', 'summits', 13),
  ('Reports and Indexes', 'reports-and-indexes', 14),
  ('Important Persons and Places', 'important-persons-and-places', 15)
ON CONFLICT (slug) DO NOTHING;

-- 10. Advertisement Placements (PRD §13.1)
INSERT INTO public.advertisement_placements (slot_key, name, description) VALUES
  ('homepage_banner', 'Homepage Banner', 'Promotional slot between homepage discovery sections.'),
  ('sidebar_ad', 'Sidebar Advertisement', 'Desktop sidebar placement on listings and detail pages.'),
  ('in_content_ad', 'In-Content Advertisement', 'Non-intrusive placement inside educational content.'),
  ('listing_page_ad', 'Listing Page Advertisement', 'Placement within notification or exam listing feeds.'),
  ('article_ad', 'Article Advertisement', 'Placement within preparation articles and guides.'),
  ('footer_promo_banner', 'Footer Promotional Banner', 'Banner above footer across public pages.'),
  ('sponsored_content', 'Sponsored Content', 'Clearly labelled sponsored educational announcement.'),
  ('external_network_slot', 'External Ad Network Placement', 'Configurable container for approved external ad networks.')
ON CONFLICT (slot_key) DO NOTHING;

-- 11. Website Settings Default Row
INSERT INTO public.website_settings (setting_key)
VALUES ('global')
ON CONFLICT (setting_key) DO NOTHING;

-- 12. CMS Navigation Items (PRD §3.1)
INSERT INTO public.navigation_items (location, label, href, sort_order) VALUES
  ('header', 'Home', '/', 1),
  ('header', 'Government Jobs', '/government-jobs', 2),
  ('header', 'Exams', '/exams', 3),
  ('header', 'Syllabus', '/exams', 4),
  ('header', 'Previous Papers', '/previous-papers', 5),
  ('header', 'Study Materials', '/study-materials', 6),
  ('header', 'Current Affairs', '/current-affairs', 7),
  ('header', 'Articles & Guides', '/articles', 8),
  ('header', 'Courses', '/courses', 9),
  ('header', 'Free Mentor Consultation', '/contact', 10),
  ('footer_primary', 'About Us', '/about', 1),
  ('footer_primary', 'Contact Us', '/contact', 2),
  ('footer_primary', 'Courses & Coaching', '/courses', 3),
  ('footer_primary', 'Official Sources', '/official-sources', 4),
  ('footer_legal', 'Privacy Policy', '/privacy-policy', 1),
  ('footer_legal', 'Terms & Conditions', '/terms-and-conditions', 2),
  ('footer_legal', 'Disclaimer', '/disclaimer', 3),
  ('footer_legal', 'Editorial Policy', '/editorial-policy', 4),
  ('footer_legal', 'Correction Policy', '/correction-policy', 5),
  ('footer_categories', 'Central Govt Jobs', '/government-jobs/central', 1),
  ('footer_categories', 'State Govt Jobs', '/government-jobs/states', 2),
  ('footer_categories', 'UPSC', '/government-jobs/category/upsc', 3),
  ('footer_categories', 'SSC', '/government-jobs/category/ssc', 4),
  ('footer_categories', 'Railways', '/government-jobs/category/railways', 5),
  ('footer_categories', 'Banking', '/government-jobs/category/banking', 6)
ON CONFLICT DO NOTHING;

-- 13. Homepage Sections (PRD §4.1)
INSERT INTO public.homepage_sections (section_key, title, subtitle, cta_label, cta_href, sort_order, is_enabled) VALUES
  ('hero', 'Your Government Exam Journey Starts Here.', 'Discover the latest government job notifications, explore complete exam syllabuses and prepare with reliable study resources — all in one place.', 'Explore Government Jobs', '/government-jobs', 1, true),
  ('browse_category', 'Browse by Category', 'Explore central and state recruitment boards across major sectors.', 'View All Jobs', '/government-jobs', 2, true),
  ('latest_notifications', 'Latest Government Notifications', 'Verified recruitment updates with official source attribution and closing dates.', 'View All Notifications', '/notifications', 3, true),
  ('browse_state', 'Browse by State & Union Territory', 'Dedicated recruitment portals for all 28 Indian States and 8 Union Territories.', 'All States & UTs', '/government-jobs/states', 4, true),
  ('popular_exams', 'Popular Examinations', 'Permanent examination profiles, eligibility, patterns and connected recruitment cycles.', 'Browse Exam Directory', '/exams', 5, true),
  ('syllabus_resources', 'Syllabus & Preparation Resources', 'Structured subject-wise syllabuses, previous-year papers and downloadable revision guides.', 'Explore Study Materials', '/study-materials', 6, true),
  ('current_affairs', 'Current Affairs & Daily Analysis', 'Daily exam-oriented national, international, economy and policy updates.', 'Read Daily Current Affairs', '/current-affairs', 7, true),
  ('latest_articles', 'Latest Articles & Preparation Guides', 'Original preparation strategies, subject guides and exam analysis.', 'Read All Articles', '/articles', 8, true),
  ('course_promotion', 'Preparing for your next government examination?', 'Get structured preparation and expert guidance from our learning team.', 'Explore Courses', '/courses', 9, true)
ON CONFLICT (section_key) DO NOTHING;

-- 14. Default Lead Campaign
INSERT INTO public.lead_campaigns (name, slug, heading, subheading, cta_label)
VALUES (
  'Free Mentor Consultation',
  'free-mentor-consultation',
  'Talk to an Exam Mentor',
  'Share your target examination and get structured guidance on syllabus, study plan, and coaching options.',
  'Request Free Guidance'
)
ON CONFLICT (slug) DO NOTHING;

-- 15. Default Editorial & Policy Pages (PRD §24.4)
INSERT INTO public.cms_pages (slug, title, summary, body_html) VALUES
  ('about', 'About Us', 'Independent government examination information and preparation knowledge base.', '<p>We are an independent educational information and examination preparation resource helping aspirants across India discover verified Central, State, and Union Territory recruitment notifications, permanent examination profiles, structured syllabuses, previous-year question papers, and preparation guides.</p><p>We are not a government website, recruitment authority, or official application portal. Every recruitment notice links back to its original official government source.</p>'),
  ('editorial-policy', 'Editorial & Verification Policy', 'How we verify recruitment information against official government sources.', '<p>Every recruitment notification published on our platform is verified against official government websites, employment news publications, or official PDF notifications. Unannounced dates and unverified figures are never invented — missing fields are explicitly marked as not specified or to be announced.</p>'),
  ('correction-policy', 'Correction Policy', 'Our process for correcting errors and logging material notification updates.', '<p>When a recruitment authority issues a corrigendum, extends an application deadline, or when our editorial team identifies an error, we update the affected record immediately, log the previous and updated values in the Notification Update History, and update the last verified timestamp.</p>'),
  ('disclaimer', 'Disclaimer', 'Important notice regarding official government sources.', '<p>This platform is an independent educational information portal and is not affiliated with any Government of India ministry, State PSC, UPSC, SSC, RRB, or other recruitment board. Candidates must always verify final instructions and submit applications only through the official recruitment authority website linked on each notification page.</p>'),
  ('privacy-policy', 'Privacy Policy', 'How visitor data and enquiry consent are handled.', '<p>Public browsing of job notifications, syllabuses, and free resources does not require creating an account. When you voluntarily submit an enquiry or mentor consultation form, your name, mobile number, target exam, and optional details are stored securely solely to respond to your request in accordance with your explicit consent.</p>'),
  ('terms-and-conditions', 'Terms and Conditions', 'Terms governing use of this educational information platform.', '<p>All educational guides, articles, and structured syllabus explanations are provided for aspirant preparation purposes. Official recruitment PDFs and external links remain the property and responsibility of their respective issuing authorities.</p>')
ON CONFLICT (slug) DO NOTHING;
