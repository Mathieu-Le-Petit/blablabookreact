// Runs the real migrations on PGlite (Postgres in WebAssembly), with a stub of
// the `auth` schema Supabase provides, to check the reading-stats triggers.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const MIGRATIONS = path.join(__dirname, 'migrations');
const U1 = '11111111-1111-1111-1111-111111111111';
const U2 = '22222222-2222-2222-2222-222222222222';
const DEMO = '33333333-3333-3333-3333-333333333333';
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
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb, raw_app_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create function auth.role() returns text language sql stable
      as $$ select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), 'anon') $$;
    create function auth.jwt() returns jsonb language sql stable
      as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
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
    insert into auth.users (id, email) values ('${U1}', 'a@example.com'), ('${U2}', 'b@example.com'),
      ('${DEMO}', 'test-cloudflare-preview@example.com');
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

  it('keeps the date of a book added straight to « Lu », and counts its pages then', async () => {
    await db.exec(
      `insert into user_books (id, user_id, book_id, shelf, finished_at)
       values ('${userBook(4)}', '${U2}', '${book(4)}', 'read', '2024-05-01T00:00:00Z')`
    );
    expect((await datesOf(4)).finished_at?.toISOString().slice(0, 10)).toBe('2024-05-01');
    const events = await rows<{ pages: number; read_at: Date }>(
      `select pages, read_at from reading_events where user_book_id = '${userBook(4)}' order by id`
    );
    expect(events.map((e) => [e.pages, e.read_at.toISOString().slice(0, 10)])).toEqual([[200, '2024-05-01']]);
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

describe('0006 ISBN books and reading dates', () => {
  const today = () => new Date().toISOString().slice(0, 10);

  async function eventsOf(n: number) {
    const events = await rows<{ pages: number; read_at: Date }>(
      `select pages, read_at from reading_events where user_book_id = '${userBook(n)}' order by id`
    );
    return events.map((e) => [e.pages, e.read_at.toISOString().slice(0, 10)]);
  }

  it('inserts a Google book and an Open Library book; refuses one with neither id', async () => {
    await db.exec(`
      insert into books (id, google_books_id, isbn, title) values ('${book(5)}', 'g5', '9782070368228', 'Google');
      insert into books (id, open_library_id, isbn, title, page_count) values ('${book(6)}', 'OL1M', '9782070368228', 'Open Library', 300);
    `);
    await expect(db.query(`insert into books (title) values ('Sans source')`)).rejects.toThrow(/books_has_source/);
  });

  it('a « Lu » insert with no date stays undated and logs nothing', async () => {
    await db.exec(
      `insert into user_books (id, user_id, book_id, shelf) values ('${userBook(5)}', '${U1}', '${book(6)}', 'read')`
    );
    expect((await datesOf(5)).finished_at).toBeNull();
    expect(await pagesOf(5)).toEqual([]);
  });

  it('an undated « Lu » book logs nothing when its rating changes', async () => {
    await db.exec(`update user_books set rating = 4 where id = '${userBook(5)}'`);
    expect(await pagesOf(5)).toEqual([]);
  });

  it('refuses a reading date in the future', async () => {
    await expect(
      db.query(
        `insert into user_books (id, user_id, book_id, shelf, finished_at)
         values ('${userBook(6)}', '${U2}', '${book(6)}', 'read', now() + interval '1 day')`
      )
    ).rejects.toThrow(/finished_at cannot be in the future/);
    await db.exec(
      `insert into user_books (id, user_id, book_id, shelf, finished_at)
       values ('${userBook(6)}', '${U1}', '${book(5)}', 'read', now())`
    );
  });

  it('an undated « Lu » book moved to « En cours » logs no negative row, and is dated today when it comes back', async () => {
    await db.exec(`update user_books set shelf = 'reading', progress_pages = 30 where id = '${userBook(5)}'`);
    expect(await pagesOf(5)).toEqual([30]);
    await db.exec(`update user_books set shelf = 'read' where id = '${userBook(5)}'`);
    expect((await datesOf(5)).finished_at?.toISOString().slice(0, 10)).toBe(today());
    expect(sum(await pagesOf(5))).toBe(300);
  });

  it('a « Lu » book dated 2019 moved to « En cours » with 100 pages takes its pages off 2019', async () => {
    await db.exec(`
      insert into books (id, google_books_id, title, page_count) values ('${book(7)}', 'g7', 'Ancien', 400);
      insert into user_books (id, user_id, book_id, shelf, finished_at)
        values ('${userBook(7)}', '${U1}', '${book(7)}', 'read', '2019-03-12T00:00:00Z');
    `);
    await db.exec(`update user_books set shelf = 'reading', progress_pages = 100 where id = '${userBook(7)}'`);
    expect(await eventsOf(7)).toEqual([
      [400, '2019-03-12'],
      [-400, '2019-03-12'],
      [100, today()],
    ]);
  });

  it('a book read through « En cours » first only loses, on leaving « Lu », what its finishing counted', async () => {
    await db.exec(`
      insert into books (id, google_books_id, title, page_count) values ('${book(8)}', 'g8', 'Par étapes', 400);
      insert into user_books (id, user_id, book_id, shelf, progress_pages)
        values ('${userBook(8)}', '${U1}', '${book(8)}', 'reading', 100);
      update reading_events set read_at = '2026-01-15T12:00:00Z' where user_book_id = '${userBook(8)}';
      update user_books set shelf = 'read' where id = '${userBook(8)}';
      update user_books set finished_at = '2026-03-10T12:00:00Z' where id = '${userBook(8)}';
      update reading_events set read_at = '2026-03-10T12:00:00Z' where user_book_id = '${userBook(8)}' and pages = 300;
      update user_books set shelf = 'reading', progress_pages = 100 where id = '${userBook(8)}';
    `);
    const events = await rows<{ month: string; pages: number }>(
      `select to_char(read_at, 'YYYY-MM') as month, sum(pages)::int as pages
       from reading_events where user_book_id = '${userBook(8)}' group by 1 order by 1`
    );
    expect(events.map((e) => [e.month, e.pages])).toEqual([
      ['2026-01', 100],
      ['2026-03', 0],
    ]);
    expect(sum(await pagesOf(8))).toBe(100);
  });
});

// Last: it deletes the first user, whose books the tests above rely on.
describe('0007 and 0008 delete own account', () => {
  const passwordGiven = (secondsAgo: number) => ({
    amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) - secondsAgo }],
  });

  async function deleteAs(role: 'anon' | 'authenticated', userId: string, claims: object = passwordGiven(5)) {
    await db.exec(`
      set request.jwt.claim.sub = '${userId}';
      set request.jwt.claims = '${JSON.stringify(claims)}';
      set role ${role};
    `);
    try {
      await db.exec('select public.delete_own_account()');
    } finally {
      await db.exec(`reset role; set request.jwt.claim.sub = ''; set request.jwt.claims = '';`);
    }
  }
  const userIds = async () =>
    (await rows<{ id: string }>('select id from auth.users order by id')).map((r) => r.id);

  it('refuses anonymous callers, and a caller without a user', async () => {
    await expect(deleteAs('anon', U1)).rejects.toThrow(/permission denied/);
    await expect(deleteAs('authenticated', '')).rejects.toThrow('not_authenticated');
    expect(await userIds()).toEqual([U1, U2, DEMO]);
  });

  it('refuses the demo account, even with another e-mail', async () => {
    await db.exec(`update auth.users set email = 'other@example.com' where id = '${DEMO}'`);
    await expect(deleteAs('authenticated', DEMO)).rejects.toThrow('demo_account');
    expect(await userIds()).toEqual([U1, U2, DEMO]);
  });

  it('refuses a session whose password was not given recently', async () => {
    const otherMethod = { amr: [{ ...passwordGiven(5).amr[0], method: 'otp' }] };
    for (const claims of [{}, otherMethod, passwordGiven(600)]) {
      await expect(deleteAs('authenticated', U1, claims)).rejects.toThrow('reauthentication_required');
    }
    expect(await userIds()).toEqual([U1, U2, DEMO]);
  });

  it('deletes the caller with all their data, and nobody else', async () => {
    await db.exec(`insert into user_books (user_id, book_id, shelf, finished_at) values ('${U2}', '${book(1)}', 'read', '2026-01-10')`);
    const [{ count: booksBefore }] = await rows<{ count: number }>('select count(*)::int from books');

    await deleteAs('authenticated', U1);

    expect(await userIds()).toEqual([U2, DEMO]);
    for (const [table, column] of [['profiles', 'id'], ['user_books', 'user_id'], ['reading_events', 'user_id']]) {
      const owners = await rows<{ owner: string }>(`select distinct ${column} as owner from ${table}`);
      expect(owners.map((r) => r.owner)).not.toContain(U1);
      expect(owners.map((r) => r.owner)).toContain(U2);
    }
    expect(await rows('select count(*)::int from books')).toEqual([{ count: booksBefore }]);
  });
});
