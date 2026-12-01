-- MyChoice — read-only preflight for the backend test plan (B1–B9)
--
-- Run this in Supabase Dashboard → SQL Editor on the project you want to test,
-- or with: psql "$DATABASE_URL" -f supabase/tests/preflight.sql
--
-- It only reads catalogs and counts. It never inserts, updates or deletes, so it
-- is safe against a shared project. The result proves the structure that the
-- behavioural RLS tests (B3–B5, S2–S3) depend on; those need a real signed-in
-- session and are listed in LAPORAN_HASIL_PENGUJIAN.md as ⬜ until run.

-- ---------------------------------------------------------------------------
-- 1. Tables the console uses, and whether RLS is enabled
-- ---------------------------------------------------------------------------
select
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced,
  (select count(*) from pg_policy p where p.polrelid = c.oid) as policy_count
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in (
    'profiles', 'pengguna', 'users',
    'kategori', 'categories',
    'sub_kategori', 'subcategories',
    'kriteria', 'criteria',
    'pilihan_katalog', 'catalog_options',
    'reviews', 'decision_history_reviews',
    'admin_settings', 'waitlist_signups', 'candidates'
  )
order by c.relname;

-- ---------------------------------------------------------------------------
-- 2. is_admin() exists, is SECURITY DEFINER and points at a real table
-- ---------------------------------------------------------------------------
select
  p.proname as function_name,
  p.prosecdef as security_definer,
  pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('is_admin', 'handle_new_user', 'guard_user_privileges', 'waitlist_count');

-- ---------------------------------------------------------------------------
-- 3. Triggers that must exist (B1 account creation, privilege guard)
-- ---------------------------------------------------------------------------
select
  event_object_schema as schema_name,
  event_object_table as table_name,
  trigger_name,
  action_timing,
  event_manipulation
from information_schema.triggers
where trigger_name in ('on_auth_user_created', 'users_guard_privileges')
order by table_name, trigger_name;

-- ---------------------------------------------------------------------------
-- 4. Constraints used by B6 (weights / attribute type) and B7 (rating 1–5)
-- ---------------------------------------------------------------------------
select
  conrelid::regclass::text as table_name,
  conname as constraint_name,
  pg_get_constraintdef(oid) as definition
from pg_constraint
where connamespace = 'public'::regnamespace
  and conrelid::regclass::text in (
    'public.criteria', 'public.kriteria',
    'public.reviews', 'public.decision_history_reviews',
    'public.users', 'public.pengguna', 'public.profiles',
    'public.waitlist_signups'
  )
order by table_name, constraint_name;

-- ---------------------------------------------------------------------------
-- 5. Seed data the admin console expects (B9)
-- ---------------------------------------------------------------------------
select 'public.criteria' as source, count(*) as rows
from public.criteria
union all
select 'public.candidates', count(*) from public.candidates
union all
select 'public.waitlist_signups', count(*) from public.waitlist_signups
union all
select 'public.admin_settings', count(*) from public.admin_settings;

-- ---------------------------------------------------------------------------
-- 6. Accounts: how many administrators exist (B2 needs at least one)
-- ---------------------------------------------------------------------------
select role, count(*) as accounts
from public.users
group by role
order by role;

-- ---------------------------------------------------------------------------
-- 7. Migration idempotency aid (B8): duplicate objects with the old names that
--     should no longer be used by any policy
-- ---------------------------------------------------------------------------
select
  c.relname as leftover_table
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in ('pengguna', 'kategori', 'sub_kategori', 'pilihan_katalog', 'reviews')
order by c.relname;
