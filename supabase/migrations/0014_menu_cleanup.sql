-- ============================================================================
-- 0014 — Menu clean-up after the header was regrouped in code
-- ============================================================================
-- Study Materials has no content yet, so it leaves the header (roadmap P4.3)
-- and the homepage stops sending people to an empty page. The header link is
-- switched off, not deleted, so it can be turned back on from Admin → Navigation.

UPDATE public.navigation_items
   SET is_active = false
 WHERE location = 'header'
   AND href = '/study-materials';

UPDATE public.homepage_sections
   SET cta_label = 'Browse exams & syllabus',
       cta_href = '/exams'
 WHERE section_key = 'syllabus_resources'
   AND cta_href = '/study-materials';
