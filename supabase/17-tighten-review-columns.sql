-- MyChoice — limit anonymous reads of decision_history_reviews to public columns
-- Run this once in Supabase Dashboard → SQL Editor, after 11-public-reviews.sql.
--
-- 11-public-reviews.sql added column grants for anon, but the older schema
-- script also granted SELECT on the whole table to anon. Postgres keeps both
-- grants, so anon could still read author_email, status, resolved, featured and
-- the other moderation columns. This migration removes the table-level SELECT
-- right from anon and grants back only the columns the public page needs.
--
-- Row level security (policy "decision_history_reviews public read") still
-- limits anon to rows where status = 'published'. Nothing is dropped and no
-- data is changed.

revoke select on public.decision_history_reviews from anon;

grant select (id, author_name, rating, review, category, created_at)
  on public.decision_history_reviews to anon;

-- Verification: anon should be able to read the public columns, and requests
-- for author_email / status / resolved should return 401 or 403.
-- Run `npm run test:rls` after this script to check with the anon key.
