-- ============================================================================
-- 0013 — Fixes from the Supabase security advisor
--   1. Admin-check helpers move out of the API: no longer callable at /rest/v1/rpc.
--   2. Fixed search_path on the functions that didn't set one.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Admin-check helpers -> private schema
-- ---------------------------------------------------------------------------
-- is_active_admin(), is_super_admin() and admin_has_permission() are SECURITY
-- DEFINER, and in `public` PostgREST exposes them as RPC endpoints to anyone.
-- They can't simply lose EXECUTE for anon: the row-level security policies call
-- them for every visitor, signed in or not. Moving them to a schema PostgREST
-- doesn't expose removes the endpoints and keeps the policies working.
-- Policies point at functions by internal id, not by name, so they follow the
-- move without being recreated. The app never calls these over RPC.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;

ALTER FUNCTION public.is_active_admin() SET SCHEMA private;
ALTER FUNCTION public.is_super_admin() SET SCHEMA private;
ALTER FUNCTION public.admin_has_permission(text) SET SCHEMA private;

-- admin_has_permission() names is_super_admin() in its body, and a SQL function
-- body is looked up by name each time it runs, so point it at the new schema.
CREATE OR REPLACE FUNCTION private.admin_has_permission(perm_key text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT private.is_super_admin() OR EXISTS (
    SELECT 1
    FROM public.admin_users au
    JOIN public.admin_permissions ap ON ap.admin_user_id = au.id
    WHERE au.id = auth.uid()
      AND au.is_active = true
      AND (
        (perm_key = 'can_publish' AND ap.can_publish = true) OR
        (perm_key = 'can_archive' AND ap.can_archive = true) OR
        (perm_key = 'can_manage_leads' AND ap.can_manage_leads = true) OR
        (perm_key = 'can_manage_ads' AND ap.can_manage_ads = true) OR
        (perm_key = 'can_manage_seo' AND ap.can_manage_seo = true) OR
        (perm_key = 'can_manage_homepage' AND ap.can_manage_homepage = true)
      )
  );
$$;

-- The policies still need to run these for every role.
GRANT EXECUTE ON FUNCTION private.is_active_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_super_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.admin_has_permission(text) TO anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2. Fixed search_path
-- ---------------------------------------------------------------------------
-- These only use built-ins and fully qualified public.* tables, apart from
-- global_search's similarity(), which pg_trgm installs in public.
ALTER FUNCTION public.set_updated_at() SET search_path = public;
ALTER FUNCTION public.update_search_vector_notifications() SET search_path = public;
ALTER FUNCTION public.update_search_vector_title_desc() SET search_path = public;
ALTER FUNCTION public.global_search(text, integer) SET search_path = public;
