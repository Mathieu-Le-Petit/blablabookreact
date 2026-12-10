-- Books found by ISBN (Google Books or Open Library), and a reading date given
-- when a book is added straight to « Lu ».
-- See docs/superpowers/specs/2026-12-10-isbn-scan-design.md.

begin;

alter table public.books alter column google_books_id drop not null;
alter table public.books add column open_library_id text unique;
alter table public.books add column isbn text;
alter table public.books add constraint books_has_source
  check (google_books_id is not null or open_library_id is not null);

-- Pages a row counts for: an undated « Lu » book counts for none.
create function public.counted_pages(
  p_shelf public.shelf,
  p_finished_at timestamptz,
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
    when p_shelf = 'read' and p_finished_at is null then 0
    else public.pages_read(p_shelf, p_progress_pages, p_progress_percent, p_page_count)
  end
$$;

-- Reading dates follow the shelf. A book inserted into « Lu » keeps the date it
-- is sent with (null = unknown), which cannot be in the future.
create or replace function public.set_reading_dates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.shelf = 'reading' and new.started_at is null then
    new.started_at := now();
  end if;

  if new.shelf = 'read' then
    if tg_op = 'INSERT' then
      if new.finished_at > now() then
        raise exception 'finished_at cannot be in the future';
      end if;
    elsif old.shelf <> 'read' then
      new.finished_at := now();
    end if;
  else
    -- A book taken out of « Lu » is no longer finished; a re-read gets a new date.
    new.finished_at := null;
  end if;

  return new;
end;
$$;

-- A book leaving « Lu » takes off only what its finishing counted: the rows
-- logged at its finish date (a book read through « En cours » first had its
-- earlier pages logged earlier, and they stay). What is left of its new state
-- is logged today.
create or replace function public.log_reading_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_page_count int;
  v_new int;
  v_old int := 0;
  v_finish int;
begin
  select b.page_count into v_page_count from public.books b where b.id = new.book_id;

  v_new := public.counted_pages(new.shelf, new.finished_at, new.progress_pages, new.progress_percent, v_page_count);
  if tg_op = 'UPDATE' then
    v_old := public.counted_pages(old.shelf, old.finished_at, old.progress_pages, old.progress_percent, v_page_count);
  end if;

  if tg_op = 'INSERT' then
    -- finished_at is null unless the book is in « Lu ».
    if v_new <> 0 then
      insert into public.reading_events (user_id, user_book_id, pages, read_at)
      values (new.user_id, new.id, v_new, coalesce(new.finished_at, now()));
    end if;
  elsif old.shelf = 'read' and new.shelf <> 'read' then
    -- Finishing, and inserts into « Lu », log at exactly finished_at.
    select coalesce(sum(e.pages), 0) into v_finish
    from public.reading_events e
    where e.user_book_id = old.id and e.read_at = old.finished_at;

    if v_finish <> 0 then
      insert into public.reading_events (user_id, user_book_id, pages, read_at)
      values (new.user_id, new.id, -v_finish, old.finished_at);
    end if;
    if v_new - (v_old - v_finish) <> 0 then
      insert into public.reading_events (user_id, user_book_id, pages, read_at)
      values (new.user_id, new.id, v_new - (v_old - v_finish), now());
    end if;
  elsif v_new - v_old <> 0 then
    insert into public.reading_events (user_id, user_book_id, pages, read_at)
    values (new.user_id, new.id, v_new - v_old, now());
  end if;

  return null;
end;
$$;

commit;
