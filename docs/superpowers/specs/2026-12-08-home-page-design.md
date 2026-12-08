# Public home page — design

## Intent

Today `/` redirects to `/library`, so a signed-out visitor lands on the login form and learns nothing about the site. The home page should make a visitor want to sign up: show what BlaBlaBook is for, with real books to look at, in the same look as the rest of the site (colors, Literata and Source Sans, French copy).

Inspired by the home page of the original training project (bookshelf banner, description paragraph, book cards).

## Goals

- Signed-out visitors on `/` see: a banner photo of an old library, a short description of the tool with a sign-up call to action, and 4 books picked at random that change on every visit.
- Signed-in users on `/` still go straight to `/library`.
- The header gives signed-out visitors "Se connecter" and "S'inscrire".

## Non-goals

- No public book pages, no search for visitors, no "popular on BlaBlaBook" stats.
- No change to the protected pages or to login and signup.

## Approaches

- **A. Full book records in the code (chosen).** About 30 hand-picked books (title, author, Google Books cover of a French edition) live in a TypeScript file; the page picks 4 per request. No API call on the home page: fast and cannot break when Google Books is slow or out of quota. Cost: a cover Google removes must be fixed by hand.
- B. Only Google Books ids in the code, details fetched on each visit: always fresh, but slower, uses the API quota for every visitor and fails with Google.
- C. Like A with the cover images copied into the repo: independent from Google, but covers belong to publishers; displaying Google's thumbnails, as search already does, is the safer use.

## Design

### Page `/` (signed out)

```
┌──────────────────────────────────────────────────────────┐
│ BlaBlaBook                    Se connecter  [S'inscrire]  │
├──────────────────────────────────────────────────────────┤
│  photo: Long Room, Trinity College Dublin (darkened)      │
│  Votre bibliothèque, toujours à portée de main.           │
├──────────────────────────────────────── photo credit ────┤
│  Description + 3 short points + [Créer mon compte]        │
│  Déjà un compte ? Se connecter                            │
├──────────────────────────────────────────────────────────┤
│  À découvrir                                              │
│  [cover] [cover] [cover] [cover]   title + author each    │
└──────────────────────────────────────────────────────────┘
```

- **Banner:** full width, about 320 px high on desktop, about 200 px on mobile, the photo cropped by the browser (`object-cover`), a dark gradient so the white serif headline reads well.
- **Photo:** "Long Room Interior, Trinity College Dublin, Ireland" by Diliff, CC BY-SA 4.0, from Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Long_Room_Interior,_Trinity_College_Dublin,_Ireland_-_Diliff.jpg), downloaded at 1920 px wide into `public/`. Credit line under the banner, small and muted, linking to the Commons page and the license; the same credit in the README.
- **Description (copy, to be polished at implementation):** BlaBlaBook is a personal library: keep the books you want to read, follow your reading in progress, rate and review what you have read. Three short points: the three shelves "À lire", "En cours", "Lu"; progress in pages or percent; ratings and reviews. Call to action "Créer mon compte" to `/signup`, and "Déjà un compte ? Se connecter".
- **"À découvrir":** 4 different books drawn at random on every request from the curated list, each showing the cover (existing `BookCover` component), title and author. Each card links to `/signup`: a visitor needs an account to add a book.

### Curated list

About 30 well-known books, mostly French or widely read in French (Le Petit Prince, L'Étranger, Les Misérables, Harry Potter, 1984, Dune, Fondation, Le Hobbit…). Each record: Google Books id, clean title and author written by hand, cover URL of a French edition. Editions are picked by looking at the covers: no abridged editions, no omnibus volumes, no wrong volume of a series, no blank scans.

### Header

Signed out: the logo links to `/`, and the header shows "Se connecter" (link) and "S'inscrire" (button style). Signed in: unchanged.

## Tests

- Unit: the random pick returns 4 different books from the list, and uses the random source it is given (deterministic test).
- Unit: the curated list has at least 24 books, unique ids, a non-empty title and author, and an `https` cover URL on an allowed image host.
- E2E: a signed-out visitor on `/` sees the banner headline, 4 books and a "Créer mon compte" link that leads to `/signup`; the existing smoke test keeps passing.
- By hand: signed in, `/` goes to `/library`; the page at mobile and desktop widths; reloading changes the books.

## Left to the builder

Exact copy wording, spacing, the 30 books and their editions, the gradient, the image file name.
