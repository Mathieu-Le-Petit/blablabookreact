# BlaBlaBook MVP Design

## Purpose

A multi-user book reading/library tracker (Goodreads/StoryGraph-style): users search for books, add them to a shelf (Want to Read / Reading / Read), rate and review them, and track reading progress.

## Scope (MVP)

- Multi-user accounts with email/password auth
- Shelves: Want to Read, Reading, Read
- Ratings (1-5) and written reviews per book
- Reading progress tracking (current page and/or percent complete)
- Book search and import via the Google Books API
- Local development only for now (no deployment target yet)

Out of scope for MVP: social features (following users, shared reviews, comments), OAuth/magic-link sign-in, mobile app / public API, deployment configuration.

## Architecture

- **Framework:** Next.js 15 (App Router), TypeScript
- **Backend:** Supabase (Postgres + Auth), accessed via `@supabase/ssr`
- **Styling:** Tailwind CSS
- **Data access pattern:** Server Components read directly from Supabase on the server. All mutations go through Next.js Server Actions, which write to Supabase and call `revalidatePath`. There is no separate `/api` layer — this was chosen over a Route Handler + client-fetching approach because there is no planned external API consumer (e.g. a separate mobile app) that would justify the extra layer.
- **Session handling:** `middleware.ts` refreshes the Supabase session on each request and redirects unauthenticated users away from protected routes (`/library`, `/search`, `/books/[id]`) to `/login`.
- **External API:** Google Books API is called only from the server (Server Action), so no API key or quota is exposed to the client.

## Data Model

Postgres tables in Supabase, with Row Level Security enabled on all tables.

### `profiles`
Mirrors `auth.users`, created via a trigger on signup.
- `id` (uuid, references `auth.users.id`, primary key)
- `username` (text)
- `created_at` (timestamptz)

### `books`
Shared cache of book metadata, keyed by Google Books ID, so repeated searches/imports across users don't duplicate rows.
- `id` (uuid, primary key)
- `google_books_id` (text, unique)
- `title` (text)
- `authors` (text[])
- `cover_url` (text, nullable)
- `description` (text, nullable)
- `page_count` (int, nullable)

RLS: readable by any authenticated user; insertable/upsertable by any authenticated user (needed so imports from search work for all users).

### `user_books`
The per-user join table — the core of the app.
- `id` (uuid, primary key)
- `user_id` (uuid, references `auth.users.id`)
- `book_id` (uuid, references `books.id`)
- `shelf` (enum: `want_to_read`, `reading`, `read`)
- `rating` (int, nullable, 1-5)
- `review` (text, nullable)
- `progress_pages` (int, nullable)
- `progress_percent` (int, nullable)
- `started_at` (timestamptz, nullable)
- `finished_at` (timestamptz, nullable)
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

RLS: a user may only select/insert/update/delete rows where `user_id = auth.uid()`.

## Routes

- `/login`, `/signup` — email/password auth forms
- `/library` — default landing page post-login; shows the three shelves
- `/search` — search Google Books and add results to a shelf
- `/books/[id]` — book detail: shelf selector, rating, review, progress form

## Data Flow

1. Server Components fetch `user_books` (joined with `books`) directly from Supabase per request for `/library` and `/books/[id]`.
2. `/search` is a client component (needs a debounced input and live results) that calls a Server Action which fetches from the Google Books API and returns plain JSON results.
3. Selecting a search result calls a second Server Action that upserts into `books` (by `google_books_id`) and inserts a `user_books` row for the current user on the `want_to_read` shelf by default.
4. Changing shelf, rating, review, or progress on `/books/[id]` calls a Server Action that updates the `user_books` row and revalidates the page.

## Error Handling

- Server Actions return `{ error }` shapes for expected failures (validation, RLS denial) rather than throwing, so forms can show inline messages.
- Google Books API failures degrade to a "search unavailable, try again" message rather than crashing the search page.
- Unexpected Supabase errors are caught at the Server Action boundary and surfaced the same way as validation errors.

## Testing

- **Vitest** for unit tests: Google Books response mapping (API JSON → internal book shape), shelf/progress transition logic.
- **Playwright** scaffolded for e2e, with one smoke test initially: sign up → search and add a book → rate it. More e2e coverage added as features grow.
