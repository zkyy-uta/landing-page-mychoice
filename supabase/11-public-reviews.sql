-- MyChoice — public reviews for the landing page
-- Run this once in Supabase Dashboard → SQL Editor, after 09-feedback-table.sql.
--
-- The landing page shows published reviews. Visitors are not signed in, so the
-- anonymous role needs a read policy on published rows only. Nothing is dropped.

-- 1. Visitors may read published reviews (hidden / resolved drafts stay private).
drop policy if exists "decision_history_reviews public read" on public.decision_history_reviews;
create policy "decision_history_reviews public read"
  on public.decision_history_reviews for select
  to anon, authenticated
  using (status = 'published');

-- 2. Only the public columns are readable; author email stays admin-only.
grant select (id, author_name, rating, review, category, created_at)
  on public.decision_history_reviews to anon;

-- 3. Realtime so new reviews reach the landing page without a refresh.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'decision_history_reviews'
  ) then
    alter publication supabase_realtime add table public.decision_history_reviews;
  end if;
end $$;

-- 4. Verification
select count(*) as published_reviews
from public.decision_history_reviews
where status = 'published';
