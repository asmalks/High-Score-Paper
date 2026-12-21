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
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (required once Supabase is connected: public forms refuse submissions without them)
   - `PREVIEW_ADMIN_PASSCODE` (only for a deployed preview without Supabase; 12+ characters. Without it, preview admin is off in production)

## 2. Database Migrations & Seed Data

Apply the 12 version-controlled SQL migrations in `supabase/migrations/` in order via Supabase SQL Editor or Supabase CLI:

1. `0001_extensions_and_system.sql` — Extensions, RBAC tables, audit logs, settings, navigation, homepage sections, geography, taxonomies, SEO, redirects, and future-ready isolated tables.
2. `0002_notifications_and_exams.sql` — Permanent exams, stages, eligibility, patterns, notifications, vacancies, dates, fees, documents, and update history.
3. `0003_syllabus_pyqs_and_content.sql` — Versioned syllabus hierarchy, PYQs, study materials, authors, articles, daily & monthly current affairs, and FAQs.
4. `0004_business_search_and_rls.sql` — Lead campaigns, leads, courses, promo banners, ads, PostgreSQL Full-Text Search triggers + `global_search` RPC, Row Level Security policies on all tables, and 4 Storage buckets.
5. `0005_seed_structural_data.sql` — Seeds `super_admin` & `content_manager` roles, all 28 Indian States, all 8 Union Territories, 9 qualifications, employment types, categories, ad placements, navigation, homepage sections, and default policy pages.
6. `0006_content_manager_full_access.sql` — Content Managers get full content control (navigation, pages, SEO, ads, leads, publish, archive). Super Admin keeps admin accounts, settings, audit log and permanent lead deletion.
7. `0007_correction_reports.sql` — "Report incorrect information" submissions, reviewed in Admin → Error Reports.
8. `0008_exam_roadmap_fields.sql` — Complete Exam Roadmap fields (attempts, salary, interview, cut-offs, optional subjects, mock tests, verification) and the 9 beginner exam categories.
9. `0009_calendar_events.sql` — Exam calendar dates from official annual calendars (UPSC, SSC, Kerala PSC programme), managed in Admin → Exam Calendar.
10. `0010_gk_interview_community.sql` — GK library notes, Interview Corner guides and candidate experiences (private contact details; served only through the app with the service-role key), and community channel links.
11. `0011_content_intake.sql` — Content intake board, verification record on notifications (who checked it, when, which items), and who last checked each official source. Clears earlier automatic "verified" stamps.
12. `0012_security_hardening.sql` — Rate-limit table and `hit_rate_limit` (service role only), and `save_notification`, which saves a notification with its vacancies, dates, fees, eligibility, documents, qualifications, exam link and update entry in one transaction.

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

`npm run test` also applies every migration to an in-memory Postgres (PGlite, a dev dependency) and checks the database functions and row security. If you add a column to a table the admin edits, regenerate the admin API field whitelist with `UPDATE_ENTITY_COLUMNS=1 npx vitest run tests/db/entity-columns.test.ts`.
