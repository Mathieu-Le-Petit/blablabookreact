-- Explicit Data API privileges, so the schema does not depend on the
-- project's "Grant API access to new tables automatically" setting.
--
-- Privileges decide which statements a role may run at all; the RLS
-- policies in 0001 and 0002 still decide which rows it can touch.
-- Every page needs a signed-in user, so anonymous visitors get nothing.

revoke all on table public.profiles, public.books, public.user_books from anon;

grant usage on schema public to authenticated;
grant usage on type public.shelf to authenticated;

-- Profiles are created by the signup trigger (security definer), never by the app.
grant select, update on table public.profiles to authenticated;

-- Books are a shared cache, filled with an upsert from search results.
grant select, insert, update on table public.books to authenticated;

grant select, insert, update, delete on table public.user_books to authenticated;
