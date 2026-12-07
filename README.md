# High Score Paper (`highscorepaper.com`) — Government Jobs, Exams & Preparation Platform

Built according to [Product details.md](./Product%20details.md) (Master PRD v1.0) using **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL + Auth + Storage + RLS)**.

## 1. Environment Setup

1. Copy `.env.example` to `.env.local` and configure your Supabase project credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose to client code)
   - `NEXT_PUBLIC_SITE_URL`
2. Optional integrations (leave blank if unused):
   - `NEXT_PUBLIC_GA4_MEASUREMENT_ID`, `NEXT_PUBLIC_GSC_VERIFICATION`
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_ALERT_EMAIL`
   - `EXTERNAL_CRM_WEBHOOK_URL`, `EXTERNAL_CRM_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`

## 2. Database Migrations & Seed Data

Apply the 5 version-controlled SQL migrations in `supabase/migrations/` in order via Supabase SQL Editor or Supabase CLI:

1. `0001_extensions_and_system.sql` — Extensions, RBAC tables, audit logs, settings, navigation, homepage sections, geography, taxonomies, SEO, redirects, and future-ready isolated tables.
2. `0002_notifications_and_exams.sql` — Permanent exams, stages, eligibility, patterns, notifications, vacancies, dates, fees, documents, and update history.
3. `0003_syllabus_pyqs_and_content.sql` — Versioned syllabus hierarchy, PYQs, study materials, authors, articles, daily & monthly current affairs, and FAQs.
4. `0004_business_search_and_rls.sql` — Lead campaigns, leads, courses, promo banners, ads, PostgreSQL Full-Text Search triggers + `global_search` RPC, Row Level Security policies on all tables, and 4 Storage buckets.
5. `0005_seed_structural_data.sql` — Seeds `super_admin` & `content_manager` roles, all 28 Indian States, all 8 Union Territories, 9 qualifications, employment types, categories, ad placements, navigation, homepage sections, and default policy pages.

## 3. Creating Your First Super Admin

1. Create a user in **Supabase Auth -> Users** (email + strong password).
2. Insert the matching user row into `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (id, role_id, full_name, email, is_active, mfa_required)
   SELECT '<AUTH_USER_UUID>', id, 'Primary Super Admin', '<ADMIN_EMAIL>', true, true
   FROM public.admin_roles WHERE slug = 'super_admin';
   ```
3. Enroll a TOTP MFA factor on the Super Admin account in Supabase Auth and sign in at `/admin/login`.

## 4. Development & Verification Commands

```bash
npm run dev        # Start local dev server
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm run test       # Run Vitest unit & security tests
npm run build      # Production build
```
