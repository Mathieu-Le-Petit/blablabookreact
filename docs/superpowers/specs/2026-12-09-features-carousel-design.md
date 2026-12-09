# Features carousel on mobile — design

## Intent

On phones, the three features of the visitor home page ("Trois étagères",
"Votre progression", "Vos notes et vos avis") are stacked and take about
300 px of height. The user wants them in a carousel so that "Créer mon
compte" and the "À découvrir" books come up the screen.

## Goals

- Below 640 px (Tailwind `sm`): the three features sit in one horizontal row
  that the visitor swipes, one feature at a time, with the edge of the next
  one showing on the right.
- Three dots under the row show which feature is in view; tapping a dot
  scrolls to that feature.
- From 640 px up: unchanged, three columns, no dots.

## Non-goals and anti-goals

- No automatic rotation, no arrows (option B was rejected).
- No carousel library.
- It must not hide content from screen readers or keyboard users, and must
  not move on its own.

## Approaches

- **A. Native swipe (chosen by the user).** CSS scroll-snap on the list, a
  small client component for the dots. Light; the browser handles swiping.
- **B. Auto-rotating carousel with arrows and dots.** Rejected: needs a pause
  control for accessibility, more code, and text that moves while being read.

## Design

- New client component `src/components/feature-carousel.tsx`, rendered by
  `src/app/page.tsx` in place of the current `<ul>`, receiving `FEATURES`.
- The list stays a `<ul>` of `<li>` with the same content and styles.
  - Mobile: `flex overflow-x-auto snap-x snap-mandatory`, each item about 85 %
    wide, `shrink-0 snap-start`, scrollbar hidden.
  - `sm` and up: back to `grid grid-cols-3`, no overflow.
- Keyboard: the scroll container gets `tabIndex={0}` and an accessible name
  ("Atouts de BlaBlaBook") so arrow keys can scroll it, since it holds no
  focusable element.
- Dots (`sm:hidden`): three buttons named "Atout 1 sur 3", etc.; the one in
  view has `aria-current="true"`. The current one is derived from the
  container's scroll position (pure helper, unit-tested). Tapping scrolls
  the matching item into view, smoothly unless the visitor prefers reduced
  motion.

## Tests

- Unit: the helper that turns a scroll position into the current index.
- E2E at 375 px: the list scrolls horizontally, three dots, tapping the third
  makes it current and brings the third feature into view.
- E2E at 1024 px: three features visible side by side, dots hidden.

## Left to the builder

Exact item width, dot styling, and the scroll-position formula.
