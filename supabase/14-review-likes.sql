-- MyChoice — visitors can like a public review
-- Run this once in Supabase Dashboard → SQL Editor.
--
-- Each browser gets a random visitor id. One visitor can like a review once.
-- The landing page shows the like count under every published review.

create table if not exists public.review_likes (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.decision_history_reviews (id) on delete cascade,
  visitor_id text not null,
  created_at timestamptz not null default now(),
  unique (review_id, visitor_id)
);

create index if not exists review_likes_review_id_idx on public.review_likes (review_id);

alter table public.review_likes enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, delete on public.review_likes to anon, authenticated;

drop policy if exists "review_likes public read" on public.review_likes;
create policy "review_likes public read"
  on public.review_likes for select
  to anon, authenticated
  using (true);

drop policy if exists "review_likes public insert" on public.review_likes;
create policy "review_likes public insert"
  on public.review_likes for insert
  to anon, authenticated
  with check (true);

-- A visitor can remove a like. The visitor id is generated in the browser.
drop policy if exists "review_likes public delete" on public.review_likes;
create policy "review_likes public delete"
  on public.review_likes for delete
  to anon, authenticated
  using (true);

-- Realtime so the like count updates on every open landing page.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'review_likes'
  ) then
    alter publication supabase_realtime add table public.review_likes;
  end if;
end $$;

select count(*) as likes from public.review_likes;
