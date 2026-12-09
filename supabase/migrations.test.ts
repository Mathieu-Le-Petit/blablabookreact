// Runs the real migrations on PGlite (Postgres in WebAssembly), with a stub of
// the `auth` schema Supabase provides, to check the reading-stats triggers.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const MIGRATIONS = path.join(__dirname, 'migrations');
const U1 = '11111111-1111-1111-1111-111111111111';
const U2 = '22222222-2222-2222-2222-222222222222';
const book = (n: number) => `aaaaaaaa-0000-0000-0000-00000000000${n}`;
const userBook = (n: number) => `bbbbbbbb-0000-0000-0000-00000000000${n}`;

let db: PGlite;

async function rows<T>(sql: string): Promise<T[]> {
  return (await db.query<T>(sql)).rows;
}

async function pagesOf(n: number): Promise<number[]> {
  const result = await rows<{ pages: number }>(
    `select pages from reading_events where user_book_id = '${userBook(n)}' order by id`
  );
  return result.map((r) => r.pages);
}

async function datesOf(n: number) {
  const [row] = await rows<{ started_at: Date | null; finished_at: Date | null; updated_at: Date }>(
    `select started_at, finished_at, updated_at from user_books where id = '${userBook(n)}'`
  );
  return row;
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create function auth.role() returns text language sql stable
      as $$ select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), 'anon') $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on all functions in schema auth to anon, authenticated;
  `);

  const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
  const statsIndex = files.indexOf('0005_reading_stats.sql');
  for (const file of files.slice(0, statsIndex)) {
    await db.exec(readFileSync(path.join(MIGRATIONS, file), 'utf8'));
  }

  // Data as it stands before 0005: a finished book, one in progress, one unread.
  await db.exec(`
    insert into auth.users (id, email) values ('${U1}', 'a@example.com'), ('${U2}', 'b@example.com');
    insert into books (id, google_books_id, title, page_count) values
      ('${book(1)}', 'g1', 'Dune', 600),
      ('${book(2)}', 'g2', 'Sapiens', 400),
      ('${book(3)}', 'g3', 'Sans nombre de pages', null),
      ('${book(4)}', 'g4', 'Lu d’emblée', 200);
    insert into user_books (id, user_id, book_id, shelf, progress_percent) values
      ('${userBook(1)}', '${U1}', '${book(1)}', 'read', null),
      ('${userBook(2)}', '${U1}', '${book(2)}', 'reading', 25),
      ('${userBook(3)}', '${U1}', '${book(3)}', 'want_to_read', null);
    alter table user_books disable trigger set_user_books_updated_at;
    update user_books set updated_at = '2025-03-10T12:00:00Z' where id = '${userBook(1)}';
    update user_books set updated_at = '2026-11-02T12:00:00Z' where id = '${userBook(2)}';
    alter table user_books enable trigger set_user_books_updated_at;
  `);

  for (const file of files.slice(statsIndex)) {
    await db.exec(readFileSync(path.join(MIGRATIONS, file), 'utf8'));
  }
}, 30_000);

describe('0005 reading stats', () => {
  it('dates books already in « Lu » by their last change, without touching it', async () => {
    const dune = await datesOf(1);
    expect(dune.finished_at?.toISOString()).toBe('2025-03-10T12:00:00.000Z');
    expect(dune.updated_at.toISOString()).toBe('2025-03-10T12:00:00.000Z');
  });

  it('records the pages already read, in the month of the last change', async () => {
    const events = await rows<{ user_book_id: string; pages: number; read_at: Date }>(
      'select user_book_id, pages, read_at from reading_events order by user_book_id'
    );
    expect(events.map((e) => [e.user_book_id, e.pages, e.read_at.toISOString().slice(0, 10)])).toEqual([
      [userBook(1), 600, '2025-03-10'],
      [userBook(2), 100, '2026-11-02'], // 25 % of 400
    ]);
  });

  it('logs each change in pages read, corrections included, and nothing else', async () => {
    await db.exec(`update user_books set progress_percent = null, progress_pages = 150 where id = '${userBook(2)}'`);
    await db.exec(`update user_books set progress_pages = 120 where id = '${userBook(2)}'`);
    await db.exec(`update user_books set review = 'Passionnant' where id = '${userBook(2)}'`);
    expect(await pagesOf(2)).toEqual([100, 50, -30]);
  });

  it('caps pages at the page count', async () => {
    await db.exec(`update user_books set progress_pages = 900 where id = '${userBook(2)}'`);
    expect(sum(await pagesOf(2))).toBe(400);
    await db.exec(`update user_books set progress_pages = 120 where id = '${userBook(2)}'`);
    expect(sum(await pagesOf(2))).toBe(120);
  });

  it('finishing a book dates it and counts its remaining pages', async () => {
    await db.exec(`update user_books set shelf = 'read' where id = '${userBook(2)}'`);
    expect((await datesOf(2)).finished_at).not.toBeNull();
    expect(sum(await pagesOf(2))).toBe(400);
  });

  it('keeps the finish date while the book stays « Lu »', async () => {
    await db.exec(`update user_books set rating = 4, finished_at = '2020-01-01' where id = '${userBook(2)}'`);
    expect((await datesOf(2)).finished_at?.getUTCFullYear()).toBe(2020);
  });

  it('taking a book out of « Lu » clears its date and its unread pages', async () => {
    await db.exec(`update user_books set shelf = 'reading' where id = '${userBook(2)}'`);
    const dates = await datesOf(2);
    expect(dates.finished_at).toBeNull();
    expect(dates.started_at).not.toBeNull();
    expect(sum(await pagesOf(2))).toBe(120);
  });

  it('without a page count, counts pages but not percent or finishing', async () => {
    await db.exec(`update user_books set shelf = 'reading', progress_percent = 50 where id = '${userBook(3)}'`);
    await db.exec(`update user_books set progress_pages = 80 where id = '${userBook(3)}'`);
    await db.exec(`update user_books set shelf = 'read' where id = '${userBook(3)}'`);
    expect(await pagesOf(3)).toEqual([80]);
  });

  it('dates and counts a book added straight to « Lu »', async () => {
    await db.exec(
      `insert into user_books (id, user_id, book_id, shelf) values ('${userBook(4)}', '${U2}', '${book(4)}', 'read')`
    );
    expect((await datesOf(4)).finished_at).not.toBeNull();
    expect(await pagesOf(4)).toEqual([200]);
  });

  it('lets readers see only their own history, and write it only through the trigger', async () => {
    await db.exec(`
      set role authenticated;
      select set_config('request.jwt.claim.sub', '${U2}', false);
      select set_config('request.jwt.claim.role', 'authenticated', false);
    `);
    try {
      const owners = await rows<{ user_id: string }>('select distinct user_id from reading_events');
      expect(owners.map((r) => r.user_id)).toEqual([U2]);
      await expect(
        db.query(`insert into reading_events (user_id, user_book_id, pages) values ('${U2}', '${userBook(4)}', 5)`)
      ).rejects.toThrow(/permission denied/);
      await db.exec(`update user_books set shelf = 'reading', progress_pages = 50 where id = '${userBook(4)}'`);
      expect(sum(await pagesOf(4))).toBe(50);
    } finally {
      await db.exec('reset role');
    }
  });

  it('removing a book removes its history', async () => {
    await db.exec(`delete from user_books where id = '${userBook(4)}'`);
    expect(await pagesOf(4)).toEqual([]);
  });
});
