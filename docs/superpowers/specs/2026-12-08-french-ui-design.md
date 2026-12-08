# French UI: design

Date: 2026-12-08. Status: awaiting approval.

## Intent

The site is aimed at French-speaking readers, like the training project it rebuilds, which was entirely in French. Today every visible text is in English. This change puts the whole interface in French. It comes before the new public home page, which will then be written in French directly.

## Goals

- Every text a visitor or user sees is in French: pages, navigation, buttons, labels, placeholders, empty states, success and error messages, page metadata, accessible names (`aria-label`, skip link).
- `<html lang="fr">`.
- Tests that check visible text follow the new wording.

## Non-goals

- No language switcher and no second language.
- No change to code identifiers, comments, database values (`want_to_read`, `reading`, `read` stay as they are) or URLs (`/library`, `/search`, `/books/...`).
- No change to Google Books search behaviour (results stay in all languages).
- No layout or style change.

## Approaches

1. **Write French strings directly in the components (chosen).** One language only, so a translation layer adds nothing but indirection. Cheapest to build and to read.
2. **i18n library (next-intl) with a French message file.** Only worth it with two or more languages, which is a non-goal. Rejected.
3. **Hand-rolled dictionary module.** Same cost as (2) without its benefits. Rejected.

## Decisions

- **Shelf names:** "À lire", "En cours", "Lu" (`SHELF_LABELS` in `src/lib/shelves.ts`). The search button becomes "Ajouter à « À lire »".
- **Tone:** "vous", short sentences, typographic apostrophes and French quotation marks « ».
- **Validation and server messages:** translated where they are written (`validation.ts`, server actions); the unit tests asserting them are updated.
- **End-to-end smoke test:** `tests/e2e/smoke.spec.ts` already no longer matches the interface (it looks for a "Username" placeholder and a "Sign Up" button). It is rewritten against the French labels and run once against the real Supabase project.
- **README:** stays in English (portfolio audience); one line states that the interface is in French.

## Left to the builder

Exact wording of each string, keeping meaning and length close to the English.

## Done when

- No English text remains visible on any page (checked by browsing every page, signed out and signed in).
- `npm test`, lint, type check and the e2e smoke test pass.
