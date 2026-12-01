-- MyChoice — pre-launch (waitlist) signups
-- Run this once in Supabase Dashboard → SQL Editor.
--
-- The landing CTA stores emails here instead of the dev-only local file, so the
-- count is the same for every visitor and survives deployments.
--
-- Anyone may INSERT an email (write-only). Only administrators may read the list,
-- and a public counter function exposes just the total.

create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text not null default 'landing-cta',
  path text,
  created_at timestamptz not null default now(),
  constraint waitlist_signups_email_key unique (email)
);

alter table public.waitlist_signups enable row level security;

-- Public form: insert only, no select.
grant insert on public.waitlist_signups to anon, authenticated;

drop policy if exists "waitlist_signups public insert" on public.waitlist_signups;
create policy "waitlist_signups public insert"
  on public.waitlist_signups for insert
  to anon, authenticated
  with check (true);

-- Administrators can read the list in the console.
grant select on public.waitlist_signups to authenticated;

drop policy if exists "waitlist_signups admin read" on public.waitlist_signups;
create policy "waitlist_signups admin read"
  on public.waitlist_signups for select
  to authenticated
  using (public.is_admin());

-- Public total, without exposing the email addresses.
create or replace function public.waitlist_count()
returns bigint
language sql
security definer
set search_path = public, pg_temp
as $$
  select count(*) from public.waitlist_signups
$$;

revoke all on function public.waitlist_count() from public;
grant execute on function public.waitlist_count() to anon, authenticated;

-- Keep the signup that was collected locally before this table existed.
insert into public.waitlist_signups (email, source, path, created_at)
values ('nandaadrian10@gmail.com', 'landing-cta', '/', '2026-11-24T06:28:49.440Z')
on conflict (email) do nothing;

-- Verification
select count(*) as waitlist_total from public.waitlist_signups;
select public.waitlist_count() as public_counter;
