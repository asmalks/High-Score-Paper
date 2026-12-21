-- 0006: Content Managers can manage all website content.
-- Super Admin keeps sole control of: admin accounts and permissions, website settings
-- (integrations), reading audit logs, and permanently deleting leads.

-- Navigation, policy/static pages, lead campaigns and translations were Super Admin only.
DROP POLICY IF EXISTS "Super admins manage navigation" ON public.navigation_items;
CREATE POLICY "Admins manage navigation" ON public.navigation_items
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Super admins manage cms pages" ON public.cms_pages;
CREATE POLICY "Admins manage cms pages" ON public.cms_pages
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Super admins manage lead campaigns" ON public.lead_campaigns;
CREATE POLICY "Admins manage lead campaigns" ON public.lead_campaigns
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Super admins manage translations" ON public.translations;
CREATE POLICY "Admins manage translations" ON public.translations
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- New Content Manager accounts get every content permission by default.
ALTER TABLE public.admin_permissions
  ALTER COLUMN can_publish SET DEFAULT true,
  ALTER COLUMN can_archive SET DEFAULT true,
  ALTER COLUMN can_manage_leads SET DEFAULT true,
  ALTER COLUMN can_manage_ads SET DEFAULT true,
  ALTER COLUMN can_manage_seo SET DEFAULT true,
  ALTER COLUMN can_manage_homepage SET DEFAULT true;

-- Existing Content Managers get the same.
UPDATE public.admin_permissions ap
SET can_publish = true,
    can_archive = true,
    can_manage_leads = true,
    can_manage_ads = true,
    can_manage_seo = true,
    can_manage_homepage = true
FROM public.admin_users au
JOIN public.admin_roles ar ON ar.id = au.role_id
WHERE ap.admin_user_id = au.id
  AND ar.slug = 'content_manager';

UPDATE public.admin_roles
SET description = 'Full content control: notifications, exams, syllabus, papers, materials, articles, current affairs, homepage, navigation, pages, SEO, ads and leads.'
WHERE slug = 'content_manager';
