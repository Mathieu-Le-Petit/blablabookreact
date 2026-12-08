-- A trivial query for the daily keep-alive cron (src/lib/keep-alive.ts).
-- Supabase pauses free projects after 7 days without database activity.
-- It reads no table, so anonymous callers learn nothing from it.

create function public.keep_alive()
returns int
language sql
stable
as $$ select 1 $$;

revoke execute on function public.keep_alive() from public;
grant execute on function public.keep_alive() to anon, authenticated;
