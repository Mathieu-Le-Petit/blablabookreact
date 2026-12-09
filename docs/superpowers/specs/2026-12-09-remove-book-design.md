# Remove a book from the library — design

## Intent

A reader can add a book to their library but never take it out. A book added
by mistake, or one they no longer care about, stays on a shelf for good.

## Goals

- On the book page, a "Retirer de ma bibliothèque" button removes the book
  from the reader's library, then takes them back to `/library`.
- The removal asks for confirmation first, since the rating, review and
  progress go with it.

## Non-goals

- No undo, no trash: the confirmation step is the safeguard.
- No removal from the library grid itself (one place is enough for now).
- The shared `books` row stays: it is a cache used by every reader.

## Design

- **Database**: nothing to change. `0001` already has the
  "Users can delete own user_books" policy and `0003` grants `delete` on
  `user_books` to `authenticated`.
- **Server Action** `removeUserBookAction(userBookId)` in
  `src/app/books/[id]/book-detail-server-action.ts`:
  - signed out → `{ error }`;
  - deletes the row with `.eq('id', …).eq('user_id', user.id)` (explicit
    ownership check on top of RLS, as in `updateUserBookAction`) and
    `.select('id')`, so that "no row deleted" is reported as an error;
  - on success, revalidates `/library` and redirects there.
- **Client component** `src/app/books/[id]/remove-book-button.tsx`, under the
  form on the book page, in its own section:
  - first state: a secondary button "Retirer de ma bibliothèque";
  - after a click: a sentence saying what will be lost, with "Oui, retirer"
    (danger) and "Annuler". Focus moves to "Annuler" so a second Enter does
    not delete by accident; "Annuler" brings back the first state and its
    button;
  - while the action runs, "Retrait…" and both buttons disabled; an error is
    shown in an `aria-live` region.

## Tests

- End-to-end: the smoke test, after rating Dune, removes it and checks that
  the library no longer shows it, and that "Annuler" keeps it.
- The action itself is a thin Supabase call, like `updateUserBookAction`,
  which has no unit test either.
