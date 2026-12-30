-- delete_own_account() now checks by itself that the password was given in the
-- last 5 minutes: before, a stolen session could call it without the password.
-- The account page signs in again with the password just before the call, which
-- gives the session a fresh timestamp. Refreshing a session keeps the old one.

create or replace function public.delete_own_account()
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

  -- "amr" lists how the session was authenticated, and when (epoch seconds).
  if not exists (
    select 1
    from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) as a
    where a ->> 'method' = 'password'
      and (a ->> 'timestamp')::bigint > extract(epoch from now()) - 300
  ) then
    raise exception 'reauthentication_required';
  end if;

  delete from auth.users where id = v_user_id;
end;
$$;
