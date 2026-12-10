# Finding a book by ISBN, and scanning its barcode — design

## Intent

The reader wants to add the books on their shelves from their phone: scan the
barcode on the back of a book, see the book, put it on a shelf. They do it while
sorting their own library, one book after another, at their own pace (one scan,
one confirmation, then the next).

Scanning is only worth it if the ISBN lookup is reliable. Today it is not: the
search sends the text as is to Google Books, and tests on 2026-12-10 showed

| ISBN | Google Books, plain query | `isbn:` query | Open Library |
| --- | --- | --- | --- |
| 9782070368228 (1984, Folio) | 2nd result, behind another book | nothing | found |
| 9782070612758 (Le Petit Prince) | wrong book only | found | found |
| 9780141036144 (1984, Penguin) | 1st of 41 | found | found |
| 978-2-07-036822-8 (hyphens) | nothing | nothing | — |
| 2070368223 (meant as 1984's ISBN-10) | nothing | — | nothing |

(The ISBN-10 row was a typo: 1984's ISBN-10 is 207036822X, so that row says
nothing about the sources; ISBN-10s are converted to ISBN-13 before any lookup
anyway.)

So this work has two parts, built in this order:

1. **ISBN lookup**: a typed or scanned ISBN finds its book, through Google Books
   then Open Library. Typing an ISBN in the search benefits too.
2. **Scanning**: a « Scanner » button on the search page, a camera view, then a
   card to choose the shelf (and, for « Lu », the date it was read).

## Goals

- A scanned or typed ISBN shows that book, and only it, or says plainly that it
  wasn't found.
- A scanned book goes on the shelf the reader picks for it.
- A book added to « Lu » with a reading date counts in the statistics at that
  date; with « Je ne sais plus », it is in the library and in the « Livres lus »
  total, but in no year and no month.

## Non-goals

- Rapid-fire scanning (a running list, adding all at once): considered, then
  dropped by the user for one book at a time.
- Choosing the shelf or the date when adding from a title search: it still adds
  to « À lire ».
- Editing the reading date of a book afterwards, on its page.
- Month-only or year-only reading dates.
- A native app; the torch; scanning anything but book barcodes.

## Anti-goals

- Statistics inflated by a library entered in one evening: scanning 80 books read
  over the years must not show 80 books and 25,000 pages this month.
- A wrong book shown with confidence for an ISBN (as Google's plain query does).
- Made-up dates: « Je ne sais plus » means no date, not today's.

## Approaches considered

1. **Google Books only** (`isbn:`, then the plain query): no schema change, but
   some books stay unfindable (Le Petit Prince above), which defeats scanning
   with the book in hand.
2. **Google Books first, Open Library as a fallback** — **chosen by the user.**
   Google keeps its better descriptions and stays the source for everything that
   works today; Open Library catches what Google misses. Costs a schema change:
   a book may have no Google id.
3. **Open Library first**: the most reliable on ISBNs in the tests, but often no
   description and slower; same schema change as 2 for worse cards.

Scanning was also considered as a running list with the shelf chosen once per
session; the user chose one book at a time, with the shelf chosen per book, and
a date picker for « Lu » with a « Je ne sais plus » box (rather than an
« unknown date » rule for all scanned books, or month/year precision).

## Design

### ISBN — `src/lib/isbn.ts` (pure, unit-tested)

- `parseIsbn(text)`: strips spaces and hyphens; accepts an ISBN-13 (978 or 979
  prefix, valid EAN check digit) or an ISBN-10 (valid check digit, final `X`
  allowed), and returns it as ISBN-13; else `null`.
- Open Library and Google are always queried with the ISBN-13.

### Lookup — `findBookByIsbn(isbn13)` in `src/lib/`

1. Google Books `q=isbn:<isbn13>`, keeping the volumes whose
   `industryIdentifiers` contain that ISBN; if none carries it but some carry
   no identifiers at all, the first of those (Google matched them on its ISBN
   index). A volume listing other ISBNs only is never kept (Claude's call).
2. If nothing: Google Books `q=<isbn13>`, **keeping only volumes whose
   `industryIdentifiers` contain that ISBN** (as ISBN_13, or as the matching
   ISBN_10). This is what keeps « Jour de courage » out of the results.
3. If still nothing: Open Library,
   `https://openlibrary.org/api/books?bibkeys=ISBN:<isbn13>&format=json&jscmd=data`,
   with a `User-Agent` naming the app (no personal contact details).
4. Returns one `BookMetadata`, or `null` when no source has it.

Server-only, like the current Google call (the API key never reaches the
browser). Network errors from Google fall through to Open Library; if both fail,
the action returns « La recherche est indisponible… » as today, which is
different from « introuvable ».

Open Library mapping: title; author names; `number_of_pages` as the page count;
the cover from `cover.medium` (https), else none; description is usually absent
→ `null`; the edition key (`OL…M`, from the `key` or `identifiers.openlibrary`)
becomes the book's Open Library id.

### Typed search

In `searchBooksAction`, a query that `parseIsbn` accepts goes through
`findBookByIsbn` and shows that one book (or « Aucun livre trouvé pour l’ISBN
… »). Any other query works as today. The placeholder and the label become
« Titre, auteur ou ISBN ».

### Database — `supabase/migrations/0006_isbn_and_reading_date.sql`

`books`:

- `google_books_id` becomes nullable (it stays `unique`).
- New `open_library_id text unique` and `isbn text` (ISBN-13, not unique: Google
  sometimes has several volumes for one edition).
- `check (google_books_id is not null or open_library_id is not null)`.
- `isbn` is filled for books found by ISBN; existing rows keep `null`.

Import: a book with a Google id is upserted on `google_books_id`, as today
(adding its `isbn` when known); a book from Open Library on `open_library_id`.
The same edition may therefore exist twice (an old Google row without ISBN, a
new Open Library row): accepted, it only costs a duplicate row in `books`.

`user_books`, the reading-dates trigger (`set_reading_dates`):

- **On insert into « Lu », the `finished_at` the app sends is kept**, `null`
  included (= date unknown). It must not be in the future (the trigger raises
  an error; the app checks first). Today the trigger always sets `now()` there;
  no current code path inserts into « Lu », so nothing else changes.
- Updates are unchanged: moving to « Lu » sets `now()`, leaving it clears the
  date.

`reading_events`, the progress trigger (`log_reading_progress`):

- On insert into « Lu » with a date, the book's pages are logged with
  `read_at = finished_at`, so they count in that month.
- On insert into « Lu » with no date, nothing is logged.
- **A book leaving « Lu » undoes that reading where it was counted** (decided by
  the user). The update is logged as two rows instead of one difference:
  - minus the pages it counted as « Lu », dated `old.finished_at`, so they come
    off the month they were added to (a book backdated to March 2019 by mistake
    leaves March 2019 as it was, and this month untouched);
  - plus the pages read in its new state (progress on « En cours »), dated
    `now()`, if any.
  - An undated « Lu » book counted 0 pages, so it logs no negative row.
  This also applies to books that reached « Lu » through the book page, not
  only scanned ones. Every other update keeps the single difference dated
  `now()`, as in 0005.
- Moving a book back to « Lu » later is a new reading: dated today, pages logged
  today.

Both functions are replaced with `create or replace`, in one transaction, like
0005.

### Types and code that reads `books`

- `BookMetadata`: `googleBooksId: string | null`, plus `openLibraryId: string |
  null` and `isbn: string | null`. A helper gives a stable key for lists
  (`google:<id>` / `openlibrary:<id>`), used wherever `googleBooksId` was a key
  (search results, add state).
- The library page and the book page select the new columns.
- The import action takes an optional shelf (default « À lire ») and, for « Lu »,
  a reading date or « unknown »; the server validates them (shelf among the
  three, date a real day not after today in `Europe/Paris`, a date only with
  « Lu »).

### Scanning — on `/search`

- A « Scanner un code-barres » button next to the search field, shown only when
  the browser exposes a camera (`navigator.mediaDevices.getUserMedia`).
- It opens a full-screen camera view (rear camera, `playsinline` for iPhone),
  with a frame to aim and a « Fermer » button.
- Decoding: the browser's `BarcodeDetector` where it exists (Chrome on Android),
  else the `barcode-detector` package (same API, WebAssembly), loaded only when
  the scanner opens. Formats: EAN-13 only. A code `parseIsbn` rejects (not 978
  or 979, bad check digit) is ignored and scanning goes on.
- On a valid ISBN: a short vibration where supported, the camera stops, and
  `findBookByIsbn` runs.
- Found → the book card:

```
┌────────────────────────────┐
│ [cover]  1984              │
│          George Orwell     │
│                            │
│ Étagère : ( ) À lire       │
│           ( ) En cours     │
│           (•) Lu           │
│ Lu le :   [ jj/mm/aaaa ]   │
│ [ ] Je ne sais plus        │
│                            │
│ [ Ajouter ]  [ Annuler ]   │
└────────────────────────────┘
```

  - « À lire » is preselected, as the search adds there (Claude's call).
  - « Lu le » (native `<input type="date">`, `max` = today) and « Je ne sais
    plus » show only for « Lu ». The date starts empty; « Ajouter » needs a date
    or the box ticked. Ticking the box disables the date.
  - After adding: « Ajouté à « Lu » » with « Scanner le suivant » (reopens the
    camera) and « Voir dans ma bibliothèque ».
  - Already in the library: the existing message « Ce livre est déjà dans votre
    bibliothèque. », with « Scanner le suivant ».
- Not found → « Aucun livre trouvé pour l’ISBN 978… », with « Scanner le
  suivant » and the ISBN put in the search field, so it can be edited or
  replaced by a title.
- Camera refused or unavailable → a message saying so, and the typed search
  still works.
- The page subtitle mentions Open Library next to Google Books.

## Left to the builder

- Module and component names and boundaries; whether the card is a component of
  its own.
- Exact wording of messages not quoted above, in the site's French tone.
- Whether `findBookByIsbn` lives in `google-books.ts` or a new module.
- How the scanner loop is timed (frame rate of detection).

## Tests

- Unit (Vitest): `parseIsbn` (hyphens, spaces, ISBN-10 with `X`, bad check
  digits, 979, non-book EAN-13); the Google identifier filter; the Open Library
  mapping (missing pages, missing cover); the lookup order with mocked `fetch`
  (Google `isbn:` hit, plain-query fallback with a wrong book filtered out, Open
  Library fallback, all empty, Google down); the import input validation
  (future date, date without « Lu »).
- Migration (PGlite, as 0005): a Google book and an Open Library book; the check
  constraint; insert into « Lu » with a past date (finished_at kept, pages at
  that date), with no date (no event), with a future date (rejected); an
  undated « Lu » book moved to « En cours » (no negative event) then back to
  « Lu » (dated today); a « Lu » book dated 2019 moved to « En cours » with 100
  pages (−pages dated 2019, +100 today, net 0 in 2019).
- End-to-end: the smoke test searches by a typed ISBN (with hyphens) and adds
  the book. The camera itself is not tested end to end.

## Deployment

Migration 0006 must be run in the Supabase SQL editor of the e2e project
**before the pull request is opened** (CI's end-to-end job runs on the pull
request against that project), and of production before the merge deploys the
code: the new import writes columns that don't exist before it.
