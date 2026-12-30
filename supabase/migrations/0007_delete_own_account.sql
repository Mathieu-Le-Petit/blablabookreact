-- Lets signed-in users delete their own account, except the shared demo one.
-- See docs/superpowers/specs/2026-12-30-delete-account-design.md.

begin;

-- app_metadata can't be edited by users, unlike their e-mail. On a project
-- without the demo account, this changes nothing.
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"demo": true}'::jsonb
where email = 'test-cloudflare-preview@example.com';

-- Security definer: users have no rights on auth.users. It takes no argument,
-- so callers can only ever delete themselves. Their profile, library and
-- reading history go with the row (on delete cascade).
create function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'not_authenticated';
  end if;

  if exists (
    select 1 from auth.users u
    where u.id = v_user_id and u.raw_app_meta_data @> '{"demo": true}'::jsonb
  ) then
    raise exception 'demo_account';
  end if;

  delete from auth.users where id = v_user_id;
end;
$$;

-- Supabase grants new functions to anon by default, hence the explicit revoke.
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

commit;
