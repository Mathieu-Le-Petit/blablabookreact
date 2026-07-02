create type shelf as enum ('want_to_read', 'reading', 'read');

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now()
);

create table books (
  id uuid primary key default gen_random_uuid(),
  google_books_id text not null unique,
  title text not null,
  authors text[] not null default '{}',
  cover_url text,
  description text,
  page_count int
);

create table user_books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references books (id) on delete cascade,
  shelf shelf not null default 'want_to_read',
  rating int check (rating between 1 and 5),
  review text,
  progress_pages int check (progress_pages >= 0),
  progress_percent int check (progress_percent between 0 and 100),
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, book_id)
);

alter table profiles enable row level security;
alter table books enable row level security;
alter table user_books enable row level security;

create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Authenticated users can view books" on books
  for select using (auth.role() = 'authenticated');
create policy "Authenticated users can insert books" on books
  for insert with check (auth.role() = 'authenticated');

create policy "Users can view own user_books" on user_books
  for select using (auth.uid() = user_id);
create policy "Users can insert own user_books" on user_books
  for insert with check (auth.uid() = user_id);
create policy "Users can update own user_books" on user_books
  for update using (auth.uid() = user_id);
create policy "Users can delete own user_books" on user_books
  for delete using (auth.uid() = user_id);

create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_user_books_updated_at
  before update on user_books
  for each row execute procedure public.set_updated_at();
