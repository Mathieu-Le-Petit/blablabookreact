# Delete one's account — design

## Intent

Readers can only have their account deleted by writing to the publisher, who
then does it by hand in Supabase. They should be able to do it themselves.

## Goals

- An `/account` page (« Mon compte »), in the signed-in navigation, showing the
  username and e-mail, with a « Supprimer mon compte » section.
- Deletion asks for confirmation and for the password, since it can't be undone.
- Afterwards the reader is signed out, on the home page, with a message.
- The shared demo account can't be deleted.
- The privacy page describes the button.

## Non-goals

- No grace period or undo, no data export, no change of e-mail or password.
- The shared `books` rows stay: they hold no personal data.

## Approaches

- **SQL function `delete_own_account()`** (chosen): security definer, takes no
  argument and deletes only `auth.uid()`. No new secret.
- **Supabase admin API**: needs the service role key in the worker, which
  bypasses every RLS policy. Too much power for one button.

## Design

- **Database** (`0007_delete_own_account.sql`): deleting the `auth.users` row
  cascades to `profiles`, `user_books` and `reading_events`. Only
  `authenticated` may call the function.
- **Demo account**: the migration sets `demo: true` in its `app_metadata`, and
  the function refuses such accounts. Users can't edit `app_metadata`, whereas
  they could change their e-mail to get around a check on it.
- **Server Action** `deleteAccountAction`: checks the password with
  `signInWithPassword`, calls the function, signs out, redirects to
  `/?compte=supprime`. Signing in again gives the session a
  fresh password timestamp.
- **Recent password** (`0008_delete_account_recent_password.sql`): the function
  itself refuses a session whose password was given over 5 minutes ago, so a
  stolen session can't skip the check by calling it directly.
- **Client component**: same two states as `RemoveBookButton`. Focus goes to
  the password field, where Enter on an empty field does nothing.

## Rollout

Run `0007` and `0008` on the e2e project before opening the pull request, and on
production before merging.

## Tests

- PGlite: own data deleted, other users untouched, demo, anonymous
  and sessions without a recent password refused.
- End-to-end: cancel, wrong password, then deletion and a refused login.
