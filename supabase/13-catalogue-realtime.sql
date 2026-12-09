-- MyChoice — realtime catalogue updates for the admin console
-- Run this once in Supabase Dashboard → SQL Editor.
--
-- The admin catalogue page listens for changes on these four tables. Without
-- this script, Realtime sends nothing and the page will not refresh by itself.
-- Nothing is dropped and existing data is kept.

do $$
declare
  t text;
begin
  foreach t in array array['categories', 'subcategories', 'criteria', 'catalog_options'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- Verification: the four tables must be listed here.
select tablename
from pg_publication_tables
where pubname = 'supabase_realtime'
  and schemaname = 'public'
  and tablename in ('categories', 'subcategories', 'criteria', 'catalog_options')
order by tablename;
