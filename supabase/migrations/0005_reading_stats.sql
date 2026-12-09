-- Reading statistics: reading dates on user_books, and a history of pages
-- read (reading_events). See docs/superpowers/specs/2026-12-09-reading-stats-design.md.

begin;

-- How many pages of a book count as read, from its current state.
create function public.pages_read(
  p_shelf public.shelf,
  p_progress_pages int,
  p_progress_percent int,
  p_page_count int
)
returns int
language sql
immutable
set search_path = ''
as $$
  select case
    when p_shelf = 'read' and p_page_count is not null then p_page_count
    when p_progress_pages is not null then least(p_progress_pages, coalesce(p_page_count, p_progress_pages))
    when p_progress_percent is not null and p_page_count is not null
      then round(p_progress_percent * p_page_count / 100.0)::int
    else 0
  end
$$;

-- One row per change in pages read. Signed: a correction downwards, or a
-- book moved back from « Lu », is a negative row, so each month is a net total.
create table public.reading_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  user_book_id uuid not null references public.user_books (id) on delete cascade,
  pages int not null check (pages <> 0),
  read_at timestamptz not null default now()
);

create index reading_events_user_id_read_at on public.reading_events (user_id, read_at);

alter table public.reading_events enable row level security;

-- Readers only read their history; the trigger below is the only writer.
create policy "Users can view own reading_events" on public.reading_events
  for select using ((select auth.uid()) = user_id);

revoke all on table public.reading_events from anon, authenticated;
grant select on table public.reading_events to authenticated;

-- Backfill, before the triggers exist. Books already in « Lu » have no
-- finish date: their last change stands in for it. The updated_at trigger is
-- off meanwhile, so the library keeps its order.
alter table public.user_books disable trigger set_user_books_updated_at;

update public.user_books
set finished_at = updated_at
where shelf = 'read' and finished_at is null;

alter table public.user_books enable trigger set_user_books_updated_at;

-- Pages already recorded count in the month of the row's last change.
insert into public.reading_events (user_id, user_book_id, pages, read_at)
select ub.user_id, ub.id, p.pages, ub.updated_at
from public.user_books ub
join public.books b on b.id = ub.book_id
cross join lateral (
  select public.pages_read(ub.shelf, ub.progress_pages, ub.progress_percent, b.page_count) as pages
) p
where p.pages <> 0;

-- Reading dates follow the shelf, whatever writes the row.
create function public.set_reading_dates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.shelf = 'reading' and new.started_at is null then
    new.started_at := now();
  end if;

  if new.shelf = 'read' then
    if tg_op = 'INSERT' or old.shelf <> 'read' then
      new.finished_at := now();
    end if;
  else
    -- A book taken out of « Lu » is no longer finished; a re-read gets a new date.
    new.finished_at := null;
  end if;

  return new;
end;
$$;

create trigger set_user_books_reading_dates
  before insert or update on public.user_books
  for each row execute procedure public.set_reading_dates();

-- Security definer: readers have no insert right on reading_events.
create function public.log_reading_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_page_count int;
  v_pages int;
begin
  select b.page_count into v_page_count from public.books b where b.id = new.book_id;

  v_pages := public.pages_read(new.shelf, new.progress_pages, new.progress_percent, v_page_count);
  if tg_op = 'UPDATE' then
    v_pages := v_pages - public.pages_read(old.shelf, old.progress_pages, old.progress_percent, v_page_count);
  end if;

  if v_pages <> 0 then
    insert into public.reading_events (user_id, user_book_id, pages)
    values (new.user_id, new.id, v_pages);
  end if;

  return null;
end;
$$;

revoke execute on function public.log_reading_progress() from public;

create trigger log_user_books_reading_progress
  after insert or update on public.user_books
  for each row execute procedure public.log_reading_progress();

commit;
