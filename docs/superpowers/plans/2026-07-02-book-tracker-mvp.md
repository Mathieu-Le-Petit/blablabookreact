# BlaBlaBook MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the BlaBlaBook MVP — a multi-user book tracker (shelves, ratings, reviews, reading progress, Google Books search) on Next.js 15 + Supabase.

**Architecture:** Next.js 15 App Router with TypeScript. Server Components read from Supabase directly; all mutations go through Server Actions. `middleware.ts` refreshes the Supabase session and gates `/library`, `/search`, `/books/*`. Google Books API is called only from the server. Tailwind CSS v4 for styling.

**Tech Stack:** Next.js 15, React 19, TypeScript 5, Tailwind CSS v4, Supabase (`@supabase/ssr`, `@supabase/supabase-js`), Vitest, Playwright.

## Global Constraints

- Node.js >= 18.18.0 (required by Next.js 15).
- Path alias `@/*` maps to `./src/*` (set in `tsconfig.json` and `vitest.config.ts`).
- Env vars (see `.env.local.example`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GOOGLE_BOOKS_API_KEY` (optional — Google Books API works unauthenticated at a lower quota).
- Postgres table/column names are exactly as specified in the spec: `profiles`, `books` (`google_books_id`, `cover_url`, `page_count`), `user_books` (`user_id`, `book_id`, `shelf`, `progress_pages`, `progress_percent`, `started_at`, `finished_at`).
- `shelf` values are exactly: `want_to_read`, `reading`, `read`.
- Server Actions return `{ error?: string }` (or `{ results?, error? }`) shapes for expected failures — never throw for validation/RLS errors.
- Automated verification in this plan does not require a live Supabase project (the code compiles and pure-logic unit tests run without one). Full functional verification (signup, search, saving data) requires a real Supabase project's URL/anon key in `.env.local` — this is called out explicitly wherever it applies.

---

## Prerequisites (manual, one-time, before Task 4's migration matters)

1. Create a free project at https://supabase.com.
2. In Project Settings → API, copy the **Project URL** and **anon public** key.
3. These are needed starting at Task 3 (to create `.env.local`) and the migration in Task 4 needs to be run against this project's SQL Editor.

---

### Task 1: Project scaffold (Next.js + TypeScript + Tailwind)

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `postcss.config.mjs`
- Create: `eslint.config.mjs`
- Create: `.gitignore`
- Create: `.env.local.example`
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Create: `src/app/page.tsx`

**Interfaces:**
- Consumes: nothing (first task)
- Produces: a buildable Next.js app at `src/app/*`, path alias `@/*` → `./src/*`, Tailwind available via `globals.css`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "blablabookreact",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@supabase/ssr": "^0.5.2",
    "@supabase/supabase-js": "^2.47.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "@types/node": "^22.10.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/postcss": "^4.0.0",
    "eslint": "^9.17.0",
    "eslint-config-next": "^15.1.0",
    "@eslint/eslintrc": "^3.2.0",
    "vitest": "^2.1.8",
    "@playwright/test": "^1.49.1"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create `next.config.ts`**

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {};

export default nextConfig;
```

- [ ] **Step 4: Create `postcss.config.mjs`**

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
```

- [ ] **Step 5: Create `eslint.config.mjs`**

```js
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
});

const eslintConfig = [...compat.extends('next/core-web-vitals', 'next/typescript')];

export default eslintConfig;
```

- [ ] **Step 6: Create `.gitignore`**

```
node_modules
.next
.env.local
.env*.local
coverage
playwright-report
test-results
```

- [ ] **Step 7: Create `.env.local.example`**

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GOOGLE_BOOKS_API_KEY=
```

- [ ] **Step 8: Create `src/app/globals.css`**

```css
@import "tailwindcss";
```

- [ ] **Step 9: Create `src/app/layout.tsx`**

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BlaBlaBook',
  description: 'Track what you read.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 10: Create `src/app/page.tsx`**

```tsx
export default function HomePage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold">BlaBlaBook</h1>
      <p className="text-gray-600">Coming soon.</p>
    </main>
  );
}
```

- [ ] **Step 11: Install dependencies and build**

Run: `npm install && npm run build`
Expected: build completes with `✓ Compiled successfully` and no errors.

- [ ] **Step 12: Commit**

```bash
git add package.json tsconfig.json next.config.ts postcss.config.mjs eslint.config.mjs .gitignore .env.local.example src/app package-lock.json
git commit -m "Scaffold Next.js + TypeScript + Tailwind project"
```

---

### Task 2: Shared types and Google Books client

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/google-books.ts`
- Create: `src/lib/google-books.test.ts`
- Create: `vitest.config.ts`
- Modify: `package.json` (no change needed — `test` script already present from Task 1)

**Interfaces:**
- Consumes: nothing new
- Produces:
  - `Shelf = 'want_to_read' | 'reading' | 'read'` (`src/lib/types.ts`)
  - `BookMetadata { googleBooksId, title, authors, coverUrl, description, pageCount }` (`src/lib/types.ts`)
  - `Book extends BookMetadata { id: string }` (`src/lib/types.ts`)
  - `UserBook { id, userId, bookId, shelf, rating, review, progressPages, progressPercent, startedAt, finishedAt, createdAt, updatedAt }` (`src/lib/types.ts`)
  - `UserBookWithBook extends UserBook { book: Book }` (`src/lib/types.ts`)
  - `mapVolumeToBook(volume): BookMetadata` (`src/lib/google-books.ts`) — used directly by its own tests only
  - `searchGoogleBooks(query: string): Promise<BookMetadata[]>` (`src/lib/google-books.ts`) — consumed by Task 7

- [ ] **Step 1: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

- [ ] **Step 2: Create `src/lib/types.ts`**

```ts
export type Shelf = 'want_to_read' | 'reading' | 'read';

export interface BookMetadata {
  googleBooksId: string;
  title: string;
  authors: string[];
  coverUrl: string | null;
  description: string | null;
  pageCount: number | null;
}

export interface Book extends BookMetadata {
  id: string;
}

export interface UserBook {
  id: string;
  userId: string;
  bookId: string;
  shelf: Shelf;
  rating: number | null;
  review: string | null;
  progressPages: number | null;
  progressPercent: number | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserBookWithBook extends UserBook {
  book: Book;
}
```

- [ ] **Step 3: Write the failing test for `mapVolumeToBook`**

Create `src/lib/google-books.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { mapVolumeToBook } from './google-books';

describe('mapVolumeToBook', () => {
  it('maps a full Google Books volume to BookMetadata', () => {
    const volume = {
      id: 'abc123',
      volumeInfo: {
        title: 'Dune',
        authors: ['Frank Herbert'],
        description: 'A desert planet.',
        pageCount: 412,
        imageLinks: { thumbnail: 'http://example.com/dune.jpg' },
      },
    };

    expect(mapVolumeToBook(volume)).toEqual({
      googleBooksId: 'abc123',
      title: 'Dune',
      authors: ['Frank Herbert'],
      coverUrl: 'http://example.com/dune.jpg',
      description: 'A desert planet.',
      pageCount: 412,
    });
  });

  it('fills in defaults when optional fields are missing', () => {
    const volume = { id: 'xyz789' };

    expect(mapVolumeToBook(volume)).toEqual({
      googleBooksId: 'xyz789',
      title: 'Untitled',
      authors: [],
      coverUrl: null,
      description: null,
      pageCount: null,
    });
  });
});
```

- [ ] **Step 4: Run test to verify it fails**

Run: `npx vitest run src/lib/google-books.test.ts`
Expected: FAIL — `google-books.ts` does not exist / `mapVolumeToBook` is not defined.

- [ ] **Step 5: Implement `src/lib/google-books.ts`**

```ts
import type { BookMetadata } from '@/lib/types';

interface GoogleBooksVolume {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    description?: string;
    pageCount?: number;
    imageLinks?: { thumbnail?: string };
  };
}

interface GoogleBooksResponse {
  items?: GoogleBooksVolume[];
}

export function mapVolumeToBook(volume: GoogleBooksVolume): BookMetadata {
  const info = volume.volumeInfo ?? {};
  return {
    googleBooksId: volume.id,
    title: info.title ?? 'Untitled',
    authors: info.authors ?? [],
    coverUrl: info.imageLinks?.thumbnail ?? null,
    description: info.description ?? null,
    pageCount: info.pageCount ?? null,
  };
}

export async function searchGoogleBooks(query: string): Promise<BookMetadata[]> {
  const params = new URLSearchParams({ q: query, maxResults: '20' });
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    params.set('key', process.env.GOOGLE_BOOKS_API_KEY);
  }

  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Google Books API error: ${response.status}`);
  }

  const data: GoogleBooksResponse = await response.json();
  return (data.items ?? []).map(mapVolumeToBook);
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run src/lib/google-books.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 7: Commit**

```bash
git add vitest.config.ts src/lib/types.ts src/lib/google-books.ts src/lib/google-books.test.ts
git commit -m "Add shared types and Google Books client with tested mapping"
```

---

### Task 3: Supabase clients and session middleware

**Files:**
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/middleware.ts`
- Create: `src/lib/supabase/middleware.test.ts`
- Create: `src/middleware.ts`
- Create: `.env.local` (local only, from `.env.local.example` — filled with real Prerequisites values, not committed)

**Interfaces:**
- Consumes: nothing new
- Produces:
  - `createClient(): Promise<SupabaseClient>` (`src/lib/supabase/server.ts`) — used by Server Components/Actions in Tasks 5, 6, 7, 8
  - `createClient(): SupabaseClient` (`src/lib/supabase/client.ts`) — available for future client-side use (not consumed by other tasks in this plan)
  - `isProtectedPath(pathname: string): boolean` (`src/lib/supabase/middleware.ts`)
  - `updateSession(request: NextRequest): Promise<NextResponse>` (`src/lib/supabase/middleware.ts`) — used by `src/middleware.ts`

- [ ] **Step 1: Write the failing test for `isProtectedPath`**

Create `src/lib/supabase/middleware.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { isProtectedPath } from './middleware';

describe('isProtectedPath', () => {
  it('protects exact and nested library, search, and book paths', () => {
    expect(isProtectedPath('/library')).toBe(true);
    expect(isProtectedPath('/search')).toBe(true);
    expect(isProtectedPath('/books/123')).toBe(true);
  });

  it('does not protect login, signup, or the home page', () => {
    expect(isProtectedPath('/login')).toBe(false);
    expect(isProtectedPath('/signup')).toBe(false);
    expect(isProtectedPath('/')).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/supabase/middleware.test.ts`
Expected: FAIL — `middleware.ts` does not exist.

- [ ] **Step 3: Implement `src/lib/supabase/server.ts`**

```ts
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component render; middleware refreshes the session instead.
          }
        },
      },
    }
  );
}
```

- [ ] **Step 4: Implement `src/lib/supabase/client.ts`**

```ts
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 5: Implement `src/lib/supabase/middleware.ts`**

```ts
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_PATHS = ['/library', '/search', '/books'];

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtectedPath(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx vitest run src/lib/supabase/middleware.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 7: Create `src/middleware.ts`**

```ts
import { updateSession } from '@/lib/supabase/middleware';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

- [ ] **Step 8: Create local `.env.local` (not committed)**

Copy `.env.local.example` to `.env.local` and fill in the Project URL and anon key from the Prerequisites step:

Run: `cp .env.local.example .env.local`

Then edit `.env.local` with your real `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

- [ ] **Step 9: Verify the project still builds**

Run: `npm run build`
Expected: build completes with `✓ Compiled successfully`.

- [ ] **Step 10: Commit**

```bash
git add src/lib/supabase src/middleware.ts
git commit -m "Add Supabase server/browser clients and session middleware"
```

---

### Task 4: Database schema and RLS policies

**Files:**
- Create: `supabase/migrations/0001_initial_schema.sql`

**Interfaces:**
- Consumes: nothing (raw SQL)
- Produces: tables `profiles`, `books`, `user_books` and the `shelf` enum, consumed at runtime by Tasks 5, 6, 7, 8 via the Supabase client

- [ ] **Step 1: Create `supabase/migrations/0001_initial_schema.sql`**

```sql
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
```

- [ ] **Step 2: Apply the migration to your Supabase project (manual)**

Open your Supabase project's SQL Editor (from the Prerequisites step), paste the full contents of `0001_initial_schema.sql`, and run it.

Expected: no errors; the Table Editor now shows `profiles`, `books`, and `user_books`.

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/0001_initial_schema.sql
git commit -m "Add initial database schema and RLS policies"
```

---

### Task 5: Auth pages (signup, login)

**Files:**
- Create: `src/app/signup/actions.ts`
- Create: `src/app/signup/actions.test.ts`
- Create: `src/app/signup/page.tsx`
- Create: `src/app/login/actions.ts`
- Create: `src/app/login/page.tsx`

**Interfaces:**
- Consumes: `createClient()` from `src/lib/supabase/server.ts` (Task 3)
- Produces:
  - `validateSignupInput(email: string, password: string, username: string): string | null` (`src/app/signup/actions.ts`)
  - `signupAction(prevState, formData): Promise<{ error?: string }>` (`src/app/signup/actions.ts`) — bound to the signup form
  - `loginAction(prevState, formData): Promise<{ error?: string }>` (`src/app/login/actions.ts`) — bound to the login form

- [ ] **Step 1: Write the failing test for `validateSignupInput`**

Create `src/app/signup/actions.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { validateSignupInput } from './actions';

describe('validateSignupInput', () => {
  it('requires email, password, and username', () => {
    expect(validateSignupInput('', 'password123', 'alice')).toBe(
      'Email, password, and username are required.'
    );
    expect(validateSignupInput('a@example.com', '', 'alice')).toBe(
      'Email, password, and username are required.'
    );
    expect(validateSignupInput('a@example.com', 'password123', '')).toBe(
      'Email, password, and username are required.'
    );
  });

  it('requires a password of at least 8 characters', () => {
    expect(validateSignupInput('a@example.com', 'short', 'alice')).toBe(
      'Password must be at least 8 characters.'
    );
  });

  it('returns null when input is valid', () => {
    expect(validateSignupInput('a@example.com', 'password123', 'alice')).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/app/signup/actions.test.ts`
Expected: FAIL — `actions.ts` does not exist.

- [ ] **Step 3: Implement `src/app/signup/actions.ts`**

```ts
'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export function validateSignupInput(
  email: string,
  password: string,
  username: string
): string | null {
  if (!email || !password || !username) {
    return 'Email, password, and username are required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  return null;
}

export async function signupAction(
  _prevState: { error?: string } | undefined,
  formData: FormData
): Promise<{ error?: string }> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const username = String(formData.get('username') ?? '');

  const validationError = validateSignupInput(email, password, username);
  if (validationError) {
    return { error: validationError };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } },
  });

  if (error) {
    return { error: 'Could not create your account. Please try again.' };
  }

  redirect('/library');
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/app/signup/actions.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Create `src/app/signup/page.tsx`**

```tsx
'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { signupAction } from './actions';

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(signupAction, undefined);

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-semibold mb-6">Sign Up</h1>
      <form action={formAction} className="space-y-4">
        <input
          name="username"
          type="text"
          placeholder="Username"
          required
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        {state?.error && <p className="text-red-600">{state.error}</p>}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Sign Up
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Already have an account?{' '}
        <Link href="/login" className="text-blue-600">
          Log in
        </Link>
      </p>
    </main>
  );
}
```

- [ ] **Step 6: Create `src/app/login/actions.ts`**

```ts
'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function loginAction(
  _prevState: { error?: string } | undefined,
  formData: FormData
): Promise<{ error?: string }> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: 'Invalid email or password.' };
  }

  redirect('/library');
}
```

- [ ] **Step 7: Create `src/app/login/page.tsx`**

```tsx
'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { loginAction } from './actions';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, undefined);

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-semibold mb-6">Log In</h1>
      <form action={formAction} className="space-y-4">
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
        {state?.error && <p className="text-red-600">{state.error}</p>}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Log In
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        No account?{' '}
        <Link href="/signup" className="text-blue-600">
          Sign up
        </Link>
      </p>
    </main>
  );
}
```

- [ ] **Step 8: Verify the project builds**

Run: `npm run build`
Expected: build completes with `✓ Compiled successfully`.

- [ ] **Step 9: Manual verification (requires the live Supabase project from Task 4)**

Run: `npm run dev`, visit `http://localhost:3000/signup`, create an account.
Expected: redirected to `/library` (404 is fine — that page doesn't exist until Task 6); a row appears in `profiles` in the Supabase Table Editor.

- [ ] **Step 10: Commit**

```bash
git add src/app/signup src/app/login
git commit -m "Add signup and login pages with Server Actions"
```

---

### Task 6: Library page

**Files:**
- Create: `src/lib/shelves.ts`
- Create: `src/lib/shelves.test.ts`
- Create: `src/app/library/page.tsx`
- Modify: `src/app/page.tsx` — replace the placeholder with a redirect to `/library`

**Interfaces:**
- Consumes: `createClient()` (Task 3), `UserBookWithBook`, `Shelf` (Task 2)
- Produces:
  - `SHELVES: Shelf[]`, `SHELF_LABELS: Record<Shelf, string>` (`src/lib/shelves.ts`) — consumed by Task 8's form
  - `groupByShelf(userBooks: UserBookWithBook[]): Record<Shelf, UserBookWithBook[]>` (`src/lib/shelves.ts`)

- [ ] **Step 1: Write the failing test for `groupByShelf`**

Create `src/lib/shelves.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { groupByShelf } from './shelves';
import type { UserBookWithBook } from './types';

function makeUserBook(overrides: Partial<UserBookWithBook>): UserBookWithBook {
  return {
    id: '1',
    userId: 'u1',
    bookId: 'b1',
    shelf: 'want_to_read',
    rating: null,
    review: null,
    progressPages: null,
    progressPercent: null,
    startedAt: null,
    finishedAt: null,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    book: {
      id: 'b1',
      googleBooksId: 'g1',
      title: 'Dune',
      authors: ['Frank Herbert'],
      coverUrl: null,
      description: null,
      pageCount: null,
    },
    ...overrides,
  };
}

describe('groupByShelf', () => {
  it('groups user books into their respective shelves', () => {
    const userBooks = [
      makeUserBook({ id: '1', shelf: 'want_to_read' }),
      makeUserBook({ id: '2', shelf: 'reading' }),
      makeUserBook({ id: '3', shelf: 'read' }),
      makeUserBook({ id: '4', shelf: 'reading' }),
    ];

    const grouped = groupByShelf(userBooks);

    expect(grouped.want_to_read.map((b) => b.id)).toEqual(['1']);
    expect(grouped.reading.map((b) => b.id)).toEqual(['2', '4']);
    expect(grouped.read.map((b) => b.id)).toEqual(['3']);
  });

  it('returns empty arrays for shelves with no books', () => {
    expect(groupByShelf([])).toEqual({ want_to_read: [], reading: [], read: [] });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/shelves.test.ts`
Expected: FAIL — `shelves.ts` does not exist.

- [ ] **Step 3: Implement `src/lib/shelves.ts`**

```ts
import type { Shelf, UserBookWithBook } from '@/lib/types';

export const SHELVES: Shelf[] = ['want_to_read', 'reading', 'read'];

export const SHELF_LABELS: Record<Shelf, string> = {
  want_to_read: 'Want to Read',
  reading: 'Reading',
  read: 'Read',
};

export function groupByShelf(
  userBooks: UserBookWithBook[]
): Record<Shelf, UserBookWithBook[]> {
  const grouped: Record<Shelf, UserBookWithBook[]> = {
    want_to_read: [],
    reading: [],
    read: [],
  };

  for (const userBook of userBooks) {
    grouped[userBook.shelf].push(userBook);
  }

  return grouped;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/shelves.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Create `src/app/library/page.tsx`**

```tsx
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { groupByShelf, SHELVES, SHELF_LABELS } from '@/lib/shelves';
import type { UserBookWithBook } from '@/lib/types';

export default async function LibraryPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data, error } = await supabase
    .from('user_books')
    .select(
      `id, user_id, book_id, shelf, rating, review, progress_pages, progress_percent, started_at, finished_at, created_at, updated_at,
       book:books ( id, google_books_id, title, authors, cover_url, description, page_count )`
    )
    .eq('user_id', user.id);

  if (error) {
    throw new Error('Could not load your library.');
  }

  const userBooks: UserBookWithBook[] = (data ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    bookId: row.book_id,
    shelf: row.shelf,
    rating: row.rating,
    review: row.review,
    progressPages: row.progress_pages,
    progressPercent: row.progress_percent,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    book: {
      id: row.book.id,
      googleBooksId: row.book.google_books_id,
      title: row.book.title,
      authors: row.book.authors,
      coverUrl: row.book.cover_url,
      description: row.book.description,
      pageCount: row.book.page_count,
    },
  }));

  const grouped = groupByShelf(userBooks);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Library</h1>
        <Link href="/search" className="text-blue-600">
          Search books
        </Link>
      </div>
      {SHELVES.map((shelf) => (
        <section key={shelf} className="mb-8">
          <h2 className="text-lg font-medium mb-3">{SHELF_LABELS[shelf]}</h2>
          {grouped[shelf].length === 0 ? (
            <p className="text-sm text-gray-500">No books yet.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {grouped[shelf].map((userBook) => (
                <li key={userBook.id}>
                  <Link href={`/books/${userBook.id}`} className="block">
                    {userBook.book.coverUrl && (
                      <img
                        src={userBook.book.coverUrl}
                        alt={userBook.book.title}
                        className="mb-2 h-40 w-full object-cover"
                      />
                    )}
                    <p className="text-sm font-medium">{userBook.book.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
```

- [ ] **Step 6: Replace the placeholder home page**

Modify `src/app/page.tsx` to:

```tsx
import { redirect } from 'next/navigation';

export default function HomePage() {
  redirect('/library');
}
```

- [ ] **Step 7: Verify the project builds**

Run: `npm run build`
Expected: build completes with `✓ Compiled successfully`.

- [ ] **Step 8: Manual verification (requires the live Supabase project)**

Run: `npm run dev`, visit `http://localhost:3000`, log in with the account created in Task 5.
Expected: redirected to `/library`, showing three empty shelves.

- [ ] **Step 9: Commit**

```bash
git add src/lib/shelves.ts src/lib/shelves.test.ts src/app/library src/app/page.tsx
git commit -m "Add library page with shelf grouping"
```

---

### Task 7: Book search and import

**Files:**
- Create: `src/app/search/actions.ts`
- Create: `src/app/search/page.tsx`
- Create: `src/app/search/search-form.tsx`

**Interfaces:**
- Consumes: `searchGoogleBooks` (Task 2), `createClient()` (Task 3), `BookMetadata` (Task 2)
- Produces:
  - `searchBooksAction(query: string): Promise<{ results?: BookMetadata[]; error?: string }>` (`src/app/search/actions.ts`)
  - `importBookAction(book: BookMetadata): Promise<{ error?: string }>` (`src/app/search/actions.ts`)

- [ ] **Step 1: Create `src/app/search/actions.ts`**

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { searchGoogleBooks } from '@/lib/google-books';
import type { BookMetadata } from '@/lib/types';

export async function searchBooksAction(
  query: string
): Promise<{ results?: BookMetadata[]; error?: string }> {
  if (!query.trim()) {
    return { results: [] };
  }

  try {
    const results = await searchGoogleBooks(query);
    return { results };
  } catch {
    return { error: 'Search is unavailable right now. Please try again.' };
  }
}

export async function importBookAction(
  book: BookMetadata
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be signed in to add a book.' };
  }

  const { data: bookRow, error: upsertError } = await supabase
    .from('books')
    .upsert(
      {
        google_books_id: book.googleBooksId,
        title: book.title,
        authors: book.authors,
        cover_url: book.coverUrl,
        description: book.description,
        page_count: book.pageCount,
      },
      { onConflict: 'google_books_id' }
    )
    .select('id')
    .single();

  if (upsertError || !bookRow) {
    return { error: 'Could not save this book. Please try again.' };
  }

  const { error: insertError } = await supabase.from('user_books').insert({
    user_id: user.id,
    book_id: bookRow.id,
    shelf: 'want_to_read',
  });

  if (insertError) {
    return { error: 'Could not add this book to your library.' };
  }

  revalidatePath('/library');
  return {};
}
```

- [ ] **Step 2: Create `src/app/search/search-form.tsx`**

```tsx
'use client';

import { useState, useTransition } from 'react';
import { searchBooksAction, importBookAction } from './actions';
import type { BookMetadata } from '@/lib/types';

export function SearchForm() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<BookMetadata[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const { results: found, error: searchError } = await searchBooksAction(query);
      if (searchError) {
        setError(searchError);
        setResults([]);
        return;
      }
      setResults(found ?? []);
    });
  }

  function handleAdd(book: BookMetadata) {
    startTransition(async () => {
      const { error: addError } = await importBookAction(book);
      if (addError) {
        setError(addError);
        return;
      }
      setAddedIds((prev) => new Set(prev).add(book.googleBooksId));
    });
  }

  return (
    <div>
      <form onSubmit={handleSearch} className="mb-6 flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title or author"
          className="flex-1 rounded border border-gray-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Search
        </button>
      </form>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <ul className="space-y-4">
        {results.map((book) => (
          <li key={book.googleBooksId} className="flex gap-4 border-b pb-4">
            {book.coverUrl && (
              <img src={book.coverUrl} alt={book.title} className="h-24 w-16 object-cover" />
            )}
            <div className="flex-1">
              <p className="font-medium">{book.title}</p>
              <p className="text-sm text-gray-600">{book.authors.join(', ')}</p>
            </div>
            <button
              onClick={() => handleAdd(book)}
              disabled={isPending || addedIds.has(book.googleBooksId)}
              className="self-start rounded bg-green-600 px-3 py-1 text-sm text-white disabled:opacity-50"
            >
              {addedIds.has(book.googleBooksId) ? 'Added' : 'Add to Want to Read'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

- [ ] **Step 3: Create `src/app/search/page.tsx`**

```tsx
import { SearchForm } from './search-form';

export default function SearchPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Search Books</h1>
      <SearchForm />
    </main>
  );
}
```

- [ ] **Step 4: Verify the project builds**

Run: `npm run build`
Expected: build completes with `✓ Compiled successfully`.

- [ ] **Step 5: Manual verification (requires the live Supabase project)**

Run: `npm run dev`, visit `http://localhost:3000/search`, search for "Dune", click "Add to Want to Read".
Expected: button changes to "Added"; a row appears in `books` and `user_books`; the book shows up on `/library` under "Want to Read".

- [ ] **Step 6: Commit**

```bash
git add src/app/search
git commit -m "Add book search and import via Google Books API"
```

---

### Task 8: Book detail page (shelf, rating, review, progress)

**Files:**
- Create: `src/app/books/[id]/validation.ts`
- Create: `src/app/books/[id]/book-detail-server-action.ts`
- Create: `src/app/books/[id]/actions.ts`
- Create: `src/app/books/[id]/actions.test.ts`
- Create: `src/app/books/[id]/page.tsx`
- Create: `src/app/books/[id]/book-detail-form.tsx`

**Interfaces:**
- Consumes: `createClient()` (Task 3), `Shelf` (Task 2), `SHELVES`, `SHELF_LABELS` (Task 6)
- Produces:
  - `UpdateUserBookInput { userBookId, shelf, rating, review, progressPages, progressPercent }` (`src/app/books/[id]/validation.ts`, re-exported from `actions.ts`)
  - `validateUpdateUserBookInput(input): string | null` (`src/app/books/[id]/validation.ts`, re-exported from `actions.ts`)
  - `updateUserBookAction(input): Promise<{ error?: string }>` (`src/app/books/[id]/book-detail-server-action.ts`, re-exported from `actions.ts`)

**Important — file split required:** Next.js requires every export of a file carrying a file-level `'use server'` directive to be an async function (this also applies to re-exports, not just direct declarations). Task 5 hit this exact wall when `signup/actions.ts` tried to export both a sync validator and an async Server Action from one file, and confirmed empirically that the only fix is a physical split. Do not put `validateUpdateUserBookInput` (sync) in the same file as `updateUserBookAction` (async, `'use server'`). Instead: `validation.ts` holds the `UpdateUserBookInput` interface and `validateUpdateUserBookInput` (no directive), `book-detail-server-action.ts` holds `'use server'` and only the async `updateUserBookAction`, and `actions.ts` is a plain barrel with no directive of its own:
```ts
export { validateUpdateUserBookInput } from './validation';
export type { UpdateUserBookInput } from './validation';
export { updateUserBookAction } from './book-detail-server-action';
```
The test still imports from `./actions`, unchanged below.

**Also note — embedded-relation typing:** this repo has no generated Supabase `Database` type, so `supabase-js` cannot infer that `book:books(...)` is a to-one relation and will mistype it as an array, breaking `tsc` wherever the code accesses `data.book.<field>` as a single object (Task 6 hit this exact issue in the library page and fixed it with a `.returns<T>()` override). Step 6 below already includes the `BookDetailRow` type and `.returns<BookDetailRow>()` call needed to avoid it — implement it as shown, not the plain `.single()` call without a type override.

- [ ] **Step 1: Write the failing test for `validateUpdateUserBookInput`**

Create `src/app/books/[id]/actions.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { validateUpdateUserBookInput } from './actions';

function baseInput() {
  return {
    userBookId: '1',
    shelf: 'reading' as const,
    rating: null,
    review: null,
    progressPages: null,
    progressPercent: null,
  };
}

describe('validateUpdateUserBookInput', () => {
  it('rejects a rating outside 1-5', () => {
    expect(validateUpdateUserBookInput({ ...baseInput(), rating: 0 })).toBe(
      'Rating must be between 1 and 5.'
    );
    expect(validateUpdateUserBookInput({ ...baseInput(), rating: 6 })).toBe(
      'Rating must be between 1 and 5.'
    );
  });

  it('rejects a progress percent outside 0-100', () => {
    expect(
      validateUpdateUserBookInput({ ...baseInput(), progressPercent: 101 })
    ).toBe('Progress percent must be between 0 and 100.');
    expect(
      validateUpdateUserBookInput({ ...baseInput(), progressPercent: -1 })
    ).toBe('Progress percent must be between 0 and 100.');
  });

  it('rejects negative progress pages', () => {
    expect(validateUpdateUserBookInput({ ...baseInput(), progressPages: -5 })).toBe(
      'Progress pages cannot be negative.'
    );
  });

  it('returns null for valid input', () => {
    expect(
      validateUpdateUserBookInput({
        ...baseInput(),
        rating: 4,
        progressPercent: 50,
        progressPages: 200,
      })
    ).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run "src/app/books/[id]/actions.test.ts"`
Expected: FAIL — `actions.ts` does not exist.

- [ ] **Step 3: Implement `src/app/books/[id]/validation.ts`**

```ts
import type { Shelf } from '@/lib/types';

export interface UpdateUserBookInput {
  userBookId: string;
  shelf: Shelf;
  rating: number | null;
  review: string | null;
  progressPages: number | null;
  progressPercent: number | null;
}

export function validateUpdateUserBookInput(
  input: UpdateUserBookInput
): string | null {
  if (input.rating !== null && (input.rating < 1 || input.rating > 5)) {
    return 'Rating must be between 1 and 5.';
  }
  if (
    input.progressPercent !== null &&
    (input.progressPercent < 0 || input.progressPercent > 100)
  ) {
    return 'Progress percent must be between 0 and 100.';
  }
  if (input.progressPages !== null && input.progressPages < 0) {
    return 'Progress pages cannot be negative.';
  }
  return null;
}
```

- [ ] **Step 3b: Implement `src/app/books/[id]/book-detail-server-action.ts`**

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { validateUpdateUserBookInput, type UpdateUserBookInput } from './validation';

export async function updateUserBookAction(
  input: UpdateUserBookInput
): Promise<{ error?: string }> {
  const validationError = validateUpdateUserBookInput(input);
  if (validationError) {
    return { error: validationError };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from('user_books')
    .update({
      shelf: input.shelf,
      rating: input.rating,
      review: input.review,
      progress_pages: input.progressPages,
      progress_percent: input.progressPercent,
    })
    .eq('id', input.userBookId);

  if (error) {
    return { error: 'Could not save your changes.' };
  }

  revalidatePath(`/books/${input.userBookId}`);
  revalidatePath('/library');
  return {};
}
```

- [ ] **Step 3c: Implement `src/app/books/[id]/actions.ts`**

```ts
export { validateUpdateUserBookInput } from './validation';
export type { UpdateUserBookInput } from './validation';
export { updateUserBookAction } from './book-detail-server-action';
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run "src/app/books/[id]/actions.test.ts"`
Expected: PASS (4 tests).

- [ ] **Step 5: Create `src/app/books/[id]/book-detail-form.tsx`**

```tsx
'use client';

import { useState, useTransition } from 'react';
import { updateUserBookAction } from './actions';
import type { Shelf } from '@/lib/types';
import { SHELVES, SHELF_LABELS } from '@/lib/shelves';

interface Props {
  userBookId: string;
  initialShelf: Shelf;
  initialRating: number | null;
  initialReview: string | null;
  initialProgressPages: number | null;
  initialProgressPercent: number | null;
}

export function BookDetailForm({
  userBookId,
  initialShelf,
  initialRating,
  initialReview,
  initialProgressPages,
  initialProgressPercent,
}: Props) {
  const [shelf, setShelf] = useState<Shelf>(initialShelf);
  const [rating, setRating] = useState<number | null>(initialRating);
  const [review, setReview] = useState(initialReview ?? '');
  const [progressPages, setProgressPages] = useState<number | null>(initialProgressPages);
  const [progressPercent, setProgressPercent] = useState<number | null>(
    initialProgressPercent
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const { error: saveError } = await updateUserBookAction({
        userBookId,
        shelf,
        rating,
        review: review.trim() ? review : null,
        progressPages,
        progressPercent,
      });
      if (saveError) {
        setError(saveError);
        return;
      }
      setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="shelf" className="mb-1 block text-sm font-medium">
          Shelf
        </label>
        <select
          id="shelf"
          value={shelf}
          onChange={(e) => setShelf(e.target.value as Shelf)}
          className="rounded border border-gray-300 px-3 py-2"
        >
          {SHELVES.map((s) => (
            <option key={s} value={s}>
              {SHELF_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="rating" className="mb-1 block text-sm font-medium">
          Rating (1-5)
        </label>
        <input
          id="rating"
          type="number"
          min={1}
          max={5}
          value={rating ?? ''}
          onChange={(e) => setRating(e.target.value ? Number(e.target.value) : null)}
          className="rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="review" className="mb-1 block text-sm font-medium">
          Review
        </label>
        <textarea
          id="review"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          rows={4}
          className="w-full rounded border border-gray-300 px-3 py-2"
        />
      </div>

      <div className="flex gap-4">
        <div>
          <label htmlFor="progressPages" className="mb-1 block text-sm font-medium">
            Progress (pages)
          </label>
          <input
            id="progressPages"
            type="number"
            min={0}
            value={progressPages ?? ''}
            onChange={(e) =>
              setProgressPages(e.target.value ? Number(e.target.value) : null)
            }
            className="rounded border border-gray-300 px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor="progressPercent" className="mb-1 block text-sm font-medium">
            Progress (%)
          </label>
          <input
            id="progressPercent"
            type="number"
            min={0}
            max={100}
            value={progressPercent ?? ''}
            onChange={(e) =>
              setProgressPercent(e.target.value ? Number(e.target.value) : null)
            }
            className="rounded border border-gray-300 px-3 py-2"
          />
        </div>
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {saved && !error && <p className="text-green-600">Saved.</p>}

      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        Save
      </button>
    </form>
  );
}
```

- [ ] **Step 6: Create `src/app/books/[id]/page.tsx`**

```tsx
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BookDetailForm } from './book-detail-form';

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  type BookDetailRow = {
    id: string;
    shelf: 'want_to_read' | 'reading' | 'read';
    rating: number | null;
    review: string | null;
    progress_pages: number | null;
    progress_percent: number | null;
    book: {
      title: string;
      authors: string[];
      cover_url: string | null;
      description: string | null;
    };
  };

  const { data, error } = await supabase
    .from('user_books')
    .select(
      `id, shelf, rating, review, progress_pages, progress_percent,
       book:books ( title, authors, cover_url, description )`
    )
    .eq('id', id)
    .eq('user_id', user.id)
    .single()
    .returns<BookDetailRow>();

  if (error || !data) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-1 text-2xl font-semibold">{data.book.title}</h1>
      <p className="mb-6 text-gray-600">{data.book.authors.join(', ')}</p>
      <BookDetailForm
        userBookId={data.id}
        initialShelf={data.shelf}
        initialRating={data.rating}
        initialReview={data.review}
        initialProgressPages={data.progress_pages}
        initialProgressPercent={data.progress_percent}
      />
    </main>
  );
}
```

- [ ] **Step 7: Verify the project builds**

Run: `npm run build`
Expected: build completes with `✓ Compiled successfully`.

- [ ] **Step 8: Manual verification (requires the live Supabase project)**

Run: `npm run dev`, from `/library` click into the book added in Task 7, set a rating and a review, change shelf to "Reading", set progress, click Save.
Expected: "Saved." message appears; reloading `/books/[id]` shows the saved values; `/library` shows the book under "Reading".

- [ ] **Step 9: Commit**

```bash
git add "src/app/books"
git commit -m "Add book detail page with shelf, rating, review, and progress"
```

---

### Task 9: End-to-end smoke test

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Consumes: the full running app (all prior tasks) plus a live Supabase project (Task 4)
- Produces: nothing consumed by other tasks (final task)

- [ ] **Step 1: Create `playwright.config.ts`**

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
  },
  use: {
    baseURL: 'http://localhost:3000',
  },
});
```

- [ ] **Step 2: Create `tests/e2e/smoke.spec.ts`**

```ts
import { test, expect } from '@playwright/test';

test('sign up, add a book, and rate it', async ({ page }) => {
  const uniqueEmail = `smoke-${Date.now()}@example.com`;

  await page.goto('/signup');
  await page.getByPlaceholder('Username').fill('smoketest');
  await page.getByPlaceholder('Email').fill(uniqueEmail);
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign Up' }).click();

  await expect(page).toHaveURL(/\/library/);

  await page.getByRole('link', { name: 'Search books' }).click();
  await page.getByPlaceholder('Search by title or author').fill('Dune');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page.getByText('Dune', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Add to Want to Read' }).first().click();
  await expect(page.getByRole('button', { name: 'Added' }).first()).toBeVisible();

  await page.goto('/library');
  await page.getByText('Dune', { exact: false }).first().click();

  await page.getByLabel('Rating (1-5)').fill('5');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByText('Saved.')).toBeVisible();
});
```

- [ ] **Step 3: Run the smoke test (requires the live Supabase project and `npm run dev` reachable)**

Run: `npx playwright install --with-deps chromium && npm run test:e2e`
Expected: 1 passed.

- [ ] **Step 4: Commit**

```bash
git add playwright.config.ts tests/e2e
git commit -m "Add end-to-end smoke test for signup, search, and rating flow"
```
