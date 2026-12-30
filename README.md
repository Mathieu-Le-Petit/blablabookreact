# BlaBlaBook

A reading tracker: search for books, put them on your shelves (« À lire », « En cours », « Lu »: want to read, reading, read), rate them, write a review and follow your reading progress.

This is a rebuild in React / Next.js of a project I first made during my web developer training at O'Clock. It was built with Claude Code, following a written spec and plan (see [How it was built](#how-it-was-built)).

**Live:** https://blablabook.appartement.workers.dev

**Demo account:** a demo account shows the site in use, without signing up first. Its library holds seven books across the three shelves (*Sapiens* and *Dune* in « En cours », *Les Misérables* and two *Fondation* books in « À lire », *Le Petit Prince* and *L’Étranger* in « Lu »), with ratings, reviews and reading progress. Login details on request.

The interface is in French.

![The home page for visitors: a library banner, what BlaBlaBook does, and four books picked at random](docs/screenshots/home.png)

![The library page, with the En cours, À lire and Lu shelves](docs/screenshots/library.png)

![A book page, with shelf, rating, reading progress and review](docs/screenshots/book-detail.png)

![The statistics page: books read, books and pages read this year, pages read per month and books read per year](docs/screenshots/stats.png)

_Screenshots taken with sample data._

## Features

- A home page for visitors: what the site does (on phones, its three features sit in a row you swipe), and four well-known books picked at random on every visit from a hand-curated list
- Sign up and log in with email and password
- Search Google Books and add a result to your « À lire » (want to read) shelf. An ISBN typed in the search finds its book, through Google Books then Open Library
- Scan a book's barcode with your phone's camera, then pick its shelf (and, for « Lu », the date you read it, or « Je ne sais plus »)
- Library grouped by shelf, with reading progress and ratings shown under each cover
- Book page: move the book to another shelf, rate it from 1 to 5, track progress in pages or percent, write a review, or remove it from your library (after a confirmation)
- Reading statistics: books read, books and pages read this year, pages read per month over the last twelve months and books read per year, as charts with their data table. A book in « Lu » whose reading date is « Je ne sais plus » counts in « Livres lus » only, not in a year or a month
- Account page, where users can delete their account and all their data (password required)
- Each user only ever sees their own data, enforced in the database with Row Level Security

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Data and auth | Supabase (Postgres + Auth) via `@supabase/ssr` |
| External APIs | Google Books API, Open Library API (fallback for ISBN lookups) |
| Tests | Vitest (unit, and the SQL migrations on PGlite), Playwright (end-to-end, in CI) |
| Hosting | Cloudflare Workers (free plan) via `@opennextjs/cloudflare` |

## Architecture

- **Reads** happen in Server Components, which query Supabase directly on the server.
- **Writes** all go through Server Actions, which validate their input, write to Supabase and revalidate the affected page. There is no separate `/api` layer: no other client (mobile app, public API) needs one.
- **Sessions** are refreshed in `middleware.ts`, which also redirects signed-out visitors away from `/library`, `/search`, `/books/*`, `/stats` and `/account`.
- **Google Books and Open Library** are only called from the server, so the API key never reaches the browser. The barcode reader's WebAssembly (`public/zxing`, a copy of the file shipped by `zxing-wasm`, checked by a test) is served from the site itself: scanning makes no third-party request from the browser.
- **Security** relies on Row Level Security policies in Postgres (`supabase/migrations`): a user can only read and change their own `user_books` rows, and only read their own `reading_events`, whatever the application code does.
- **Reading statistics** come from the database: a trigger dates each book when it moves to « En cours » or « Lu », and another records every change in pages read in `reading_events`, so pages per month count what was actually read and when. Readers can only read that history; only the trigger writes it.
- **Account deletion** goes through a SQL function, `delete_own_account()`, that can only delete its caller, and only if they gave their password in the last 5 minutes, so the app never holds Supabase's service role key. It refuses the demo account.
- **Keep-alive**: Supabase pauses free projects after 7 days without database activity, so a daily Cloudflare cron (`worker.ts`) calls a trivial `keep_alive()` SQL function.

Data model:

- `profiles`: one row per user, created by a trigger on signup
- `books`: shared book metadata, stored once for all users. Each row comes from Google Books (`google_books_id`) or Open Library (`open_library_id`), at least one of the two (`books_has_source`), and may carry an `isbn`
- `user_books`: what a user did with a book (shelf, rating, review, progress, start and finish dates); the core table of the app
- `reading_events`: one row per change in pages read, signed (a correction is negative), filled by a trigger

The full design is in [`docs/superpowers/specs`](docs/superpowers/specs): the [MVP spec](docs/superpowers/specs/2026-07-02-book-tracker-mvp-design.md), then one spec per later feature.

## How it was built

The project was built with [Claude Code](https://claude.com/claude-code), using a spec-first workflow:

1. **Spec**: the scope, architecture, data model and error handling were written down before any code ([spec](docs/superpowers/specs/2026-07-02-book-tracker-mvp-design.md)).
2. **Plan**: the spec was split into 9 tasks, each with the files to touch, the tests to write and how to check the result ([plan](docs/superpowers/plans/2026-07-02-book-tracker-mvp.md)).
3. **Implementation**: one branch per task, with unit tests for the logic, merged into `develop` through pull requests.
4. **Review**: each task was reviewed against the plan, then the whole branch got a final review. Findings were fixed in their own commits, for example an explicit ownership check on book updates and a missing database policy.

Every feature since (French interface, home page, removing a book, reading statistics, end-to-end tests in CI) followed the same steps on a smaller scale: a spec, a plan when the work called for one, a branch and a pull request into `main`, merged only once CI passes.

My role was to frame each task, review what the agent produced, and decide what went in. The commit history shows that process task by task.

## Running it locally

Requirements: Node.js 22.12 or later, npm 11 (the npm 10 bundled with Node 22 rejects the lockfile: `npm install -g npm@11`, or prefix commands with `npx npm@11`) and a free [Supabase](https://supabase.com) project.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create the database: in the Supabase SQL editor, run the files in `supabase/migrations` in order (`0001` to `0008`). They create the tables, the Row Level Security policies, the API privileges, the keep-alive function, the reading-statistics triggers and the account deletion function. In Authentication settings, turn off "Confirm email" so new accounts can log in straight away.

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

## Deployment

The app runs on Cloudflare Workers through the [OpenNext adapter](https://opennext.js.org/cloudflare). The free plan is enough: the worker is about 1.3 MiB compressed, under the 3 MiB limit.

1. Set up Supabase and `.env.local` as in [Running it locally](#running-it-locally). The build reads `.env.local`: the `NEXT_PUBLIC_*` values are inlined into the code, and the Google Books key is bundled into the server code only, never sent to the browser.

2. Log in to Cloudflare once:

   ```bash
   npx wrangler login
   ```

3. Try the production build locally in the Workers runtime, then deploy:

   ```bash
   npm run preview   # http://localhost:8787
   npm run deploy
   ```

4. In Supabase, under Authentication → URL Configuration, set the Site URL to the `*.workers.dev` address that the deploy prints.

Configuration lives in `wrangler.jsonc`. The entry point is `worker.ts`: it serves the OpenNext worker and adds the daily keep-alive cron (06:00 UTC). To check that the cron works locally, run `npx wrangler dev --test-scheduled` after a build and open `http://localhost:8787/__scheduled`. In production, its runs show in the Cloudflare dashboard under Workers → blablabook → Logs.

Since the build bundles `.env.local`, changing an environment variable means deploying again.

### Continuous deployment

GitHub Actions (`.github/workflows/ci.yml`) runs lint, type checks and unit tests on every pull request, then the end-to-end tests on the production build. On every push to `main`, it runs the same checks and tests, then builds and deploys to Cloudflare. It needs these repository secrets:

| Secret | Where to find it |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare dashboard → My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" template |
| `CLOUDFLARE_ACCOUNT_ID` | `npx wrangler whoami` |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GOOGLE_BOOKS_API_KEY` | Same values as `.env.local` |
| `E2E_SUPABASE_URL`, `E2E_SUPABASE_ANON_KEY` | A second Supabase project, for the end-to-end tests only (see below) |

The end-to-end tests sign up a new user on every run, so they use a Supabase project of their own, never the production one. To set it up: create a second free project, run the migrations in `supabase/migrations` in its SQL editor, and turn off "Confirm email" as for production. A daily workflow (`.github/workflows/keep-alive-e2e-db.yml`) keeps it from being paused; GitHub stops scheduled workflows after 60 days without a commit, so after a long pause, run it once by hand from the Actions tab, or restore the project in Supabase.

Each new migration must be run on both projects. Run it on the e2e project **before the pull request is opened** (CI's end-to-end job runs on the pull request against that project), and on production before merging, because the new code relies on it.

## Tests

```bash
npm test          # unit tests (validation, shelf grouping, progress, ISBN parsing, Google Books and Open Library mapping, featured books, statistics), and the migrations run on PGlite
npm run test:e2e  # end-to-end: the visitor home page; sign up, search, add a book, rate it, finish it and see it in the statistics, remove it
npm run lint
```

The end-to-end tests run in CI on every pull request, against the test project described in [Continuous deployment](#continuous-deployment). To run them locally, `.env.local` must point to a Supabase project: each run signs up a new `smoke-…@example.com` user there, so prefer the test project to production.

## What's next

- Component tests with Testing Library

## Credits

Home page banner: [*Long Room Interior, Trinity College Dublin, Ireland*](https://commons.wikimedia.org/wiki/File:Long_Room_Interior,_Trinity_College_Dublin,_Ireland_-_Diliff.jpg) by David Iliff (Diliff), via Wikimedia Commons, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Cropped and recompressed for the site; the cropped image is shared under the same license.

Book covers are displayed from Google Books.
