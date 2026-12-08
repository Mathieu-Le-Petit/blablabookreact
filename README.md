# BlaBlaBook

A reading tracker: search for books, put them on your shelves (Want to Read, Reading, Read), rate them, write a review and follow your reading progress.

This is a rebuild in React / Next.js of a project I first made during my web developer training at O'Clock. It was built with Claude Code, following a written spec and plan (see [How it was built](#how-it-was-built)).

![The library page, with the Reading, Want to Read and Read shelves](docs/screenshots/library.png)

![A book page, with shelf, rating, reading progress and review](docs/screenshots/book-detail.png)

_Screenshots taken with sample data._

## Features

- Sign up and log in with email and password
- Search Google Books and add a result to your Want to Read shelf
- Library grouped by shelf, with reading progress and ratings shown under each cover
- Book page: move the book to another shelf, rate it from 1 to 5, track progress in pages or percent, write a review
- Each user only ever sees their own data, enforced in the database with Row Level Security

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Data and auth | Supabase (Postgres + Auth) via `@supabase/ssr` |
| External API | Google Books API |
| Tests | Vitest (unit), Playwright (end-to-end) |

## Architecture

- **Reads** happen in Server Components, which query Supabase directly on the server.
- **Writes** all go through Server Actions, which validate their input, write to Supabase and revalidate the affected page. There is no separate `/api` layer: no other client (mobile app, public API) needs one.
- **Sessions** are refreshed in `middleware.ts`, which also redirects signed-out visitors away from `/library`, `/search` and `/books/*`.
- **Google Books** is only called from the server, so the API key never reaches the browser.
- **Security** relies on Row Level Security policies in Postgres (`supabase/migrations`): a user can only read and change their own `user_books` rows, whatever the application code does.

Data model:

- `profiles`: one row per user, created by a trigger on signup
- `books`: shared cache of Google Books metadata, keyed by `google_books_id`, so the same book is stored once for all users
- `user_books`: what a user did with a book (shelf, rating, review, progress); the core table of the app

The full design is in [`docs/superpowers/specs`](docs/superpowers/specs/2026-07-02-book-tracker-mvp-design.md).

## How it was built

The project was built with [Claude Code](https://claude.com/claude-code), using a spec-first workflow:

1. **Spec**: the scope, architecture, data model and error handling were written down before any code ([spec](docs/superpowers/specs/2026-07-02-book-tracker-mvp-design.md)).
2. **Plan**: the spec was split into 9 tasks, each with the files to touch, the tests to write and how to check the result ([plan](docs/superpowers/plans/2026-07-02-book-tracker-mvp.md)).
3. **Implementation**: one branch per task, with unit tests for the logic, merged into `develop` through pull requests.
4. **Review**: each task was reviewed against the plan, then the whole branch got a final review. Findings were fixed in their own commits, for example an explicit ownership check on book updates and a missing database policy.

My role was to frame each task, review what the agent produced, and decide what went in. The commit history shows that process task by task.

## Running it locally

Requirements: Node.js 18.18 or later and a free [Supabase](https://supabase.com) project.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create the database: in the Supabase SQL editor, run the files in `supabase/migrations` in order. In Authentication settings, turn off "Confirm email" so new accounts can log in straight away.

3. Create `.env.local` at the root of the project:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   # Recommended: without a key, Google Books uses a small shared quota that runs out quickly.
   GOOGLE_BOOKS_API_KEY=your-google-books-key
   ```

4. Start the app and open http://localhost:3000:

   ```bash
   npm run dev
   ```

## Tests

```bash
npm test          # unit tests (validation, shelf grouping, progress, Google Books mapping)
npm run test:e2e  # end-to-end: sign up, search, add a book, rate it (needs a running Supabase project)
npm run lint
```

## What's next

- Component tests with Testing Library
- Public deployment with a demo account
- Remove a book from the library
- Reading statistics (books read per year, pages per month)
