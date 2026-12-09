# Reading statistics — design

## Intent

The README's "What's next" lists reading statistics: books read per year and
pages per month. A reader should see how much they read, on a page of its own.

## What the data lacks today

- `user_books.started_at` and `finished_at` exist since `0001`, but nothing
  ever fills them: every row has them `null`.
- Progress is a single current value (`progress_pages` or `progress_percent`):
  nothing records when pages were read.

## Decisions (made by the user)

- **Pages per month counts the pages actually read**, from a history of
  progress, not the whole page count of books finished that month.
- **Books already in « Lu »** get `finished_at = updated_at`, their last
  change: approximate, but they count. The same rule dates the pages already
  recorded: existing progress counts in the month of the row's last change.

## Design

### Database — `supabase/migrations/0005_reading_stats.sql`

- **Dates, by trigger** (`before insert or update` on `user_books`), so that
  every write path gets them, whatever the app code does:
  - shelf becomes « En cours » and `started_at` is empty → `started_at = now()`;
  - shelf becomes « Lu » (insert, or update from another shelf) →
    `finished_at = now()`; it stays as is while the book stays « Lu »;
  - shelf leaves « Lu » → `finished_at = null` (a re-read gets a new date).
- **`reading_events`**: one row per change in pages read
  (`user_id`, `user_book_id`, `pages`, `read_at`).
  - Written only by an `after insert or update` trigger on `user_books`
    (`security definer`); readers can only `select` their own rows (RLS).
  - `pages` is the difference in **pages read** before and after the write,
    with `pages_read(shelf, progress_pages, progress_percent, page_count)`:
    1. « Lu » with a known page count → the whole book;
    2. else `progress_pages` (capped at the page count when known);
    3. else `progress_percent × page_count`;
    4. else 0.
  - The difference may be negative (a correction, or a book moved back from
    « Lu »), so that each month's total stays the net of what was entered.
    A month shows `max(0, sum)`.
  - `on delete cascade` from `user_books`: removing a book removes its
    history, like its rating and review.
- **Backfill**, in the same migration, before the triggers exist:
  `finished_at = updated_at` for « Lu » books (with the `updated_at` trigger
  disabled, so the library order doesn't change), and one event per book
  with pages read, dated `updated_at`.

### Page — `/stats` « Mes statistiques »

- Linked from the main navigation; signed-out visitors are redirected to
  `/login` like on `/library`.
- Three figures: books read in all, books read this year, pages read this
  year.
- « Livres lus par année »: columns from the first year with a dated book to
  this year, empty years at 0.
- « Pages lues par mois »: columns for the last 12 months, this month last.
- Months and years are counted in the `Europe/Paris` time zone (the site is
  French; the server runs in UTC).
- An empty state when nothing is read yet, pointing to the library.

### Charts

- One series each, so one color (`library` green), no legend; the heading says
  what is plotted.
- Columns at most 24 px wide, 4 px rounded top, square on the baseline;
  hairline gridlines with clean ticks.
- Each column is focusable; hover and focus show the period and its value.
- A « Voir les données » disclosure holds the same values as a table, so
  nothing depends on hovering or on seeing the chart.

## Tests

- Unit (Vitest): month and year bucketing in Paris time (including a book
  finished on 31 December at 23:30 UTC), the last-12-months window with
  empty months, negative months shown as 0, the per-year range with gaps,
  tick rounding.
- Migration: run against PGlite (Postgres in WebAssembly) with a stub
  `auth` schema: dates set and cleared, events and their deltas, backfill.
- End-to-end: the smoke test marks Dune as read and checks `/stats`.

## Deployment

The migration must be run in the Supabase SQL editor **before** the merge
deploys the page: otherwise `/stats` fails on the missing table.
