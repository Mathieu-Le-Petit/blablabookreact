# Features Carousel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On phones, show the three home-page features as a swipeable row with position dots; keep the three columns from 640 px up.

**Architecture:** A pure helper computes which feature is in view from the scroll position. A client component renders the list (CSS scroll-snap below `sm`, grid from `sm`) and the dots. The home page renders it in place of its current `<ul>`.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind 4, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-09-features-carousel-design.md`

## Global Constraints

- Breakpoint: carousel below 640 px (Tailwind `sm`), unchanged three columns from `sm` up.
- No automatic rotation, no arrows, no carousel library.
- UI copy in French: container name "Atouts de BlaBlaBook", dot names "Atout N sur 3".
- Code, comments and tests in English.
- Smooth scrolling only when `prefers-reduced-motion` is not `reduce`.

## Review Focus

- The last feature can never snap to the container's start (it is ~85 % wide, so max scroll stops short): at max scroll the third dot must be current. Pinned in Task 1.
- A keyboard user must be able to scroll the row: it holds no focusable element, so the container needs `tabIndex={0}` and a name. Pinned in Task 2 (e2e checks the name and focusability).
- From 640 px up, the dots must be hidden and the container must not scroll horizontally. Pinned in Task 2.
- Screen readers must still find one list of three items with their h3 headings (existing test "three points under it" keeps passing).
- A swipe that stops between two features: the dot follows the nearest feature. Pinned in Task 1.

---

### Task 1: Current-feature helper

**Files:**
- Create: `src/lib/carousel.ts`
- Test: `src/lib/carousel.test.ts`

**Interfaces:**
- Produces: `currentIndex(scrollLeft: number, itemOffsets: readonly number[], maxScroll: number): number` — `itemOffsets` are each item's `offsetLeft` relative to the container's first item (first is 0).

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { currentIndex } from './carousel';

const offsets = [0, 300, 600];

describe('currentIndex', () => {
  it('is 0 at the start', () => expect(currentIndex(0, offsets, 520)).toBe(0));
  it('follows the nearest item', () => {
    expect(currentIndex(140, offsets, 520)).toBe(0);
    expect(currentIndex(160, offsets, 520)).toBe(1);
    expect(currentIndex(300, offsets, 520)).toBe(1);
  });
  it('is the last item at max scroll, even if it cannot reach the start', () => {
    expect(currentIndex(520, offsets, 520)).toBe(2);
    expect(currentIndex(519.5, offsets, 520)).toBe(2);
  });
  it('is 0 when nothing scrolls', () => expect(currentIndex(0, offsets, 0)).toBe(0));
});
```

- [ ] **Step 2: Run** `npx vitest run src/lib/carousel.test.ts` — Expected: FAIL (module not found).

- [ ] **Step 3: Implement `currentIndex`** — if `maxScroll > 0` and `scrollLeft >= maxScroll - 1` return the last index; otherwise the index of the offset closest to `scrollLeft`.

- [ ] **Step 4: Run** `npx vitest run src/lib/carousel.test.ts` — Expected: PASS.

- [ ] **Step 5: Commit** `✨ feat(home): helper for the feature in view`

### Task 2: Carousel component on the home page

**Files:**
- Create: `src/components/feature-carousel.tsx`
- Modify: `src/app/page.tsx:66-73` (replace the `<ul>` with `<FeatureCarousel features={FEATURES} />`)
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `currentIndex` from Task 1; `FEATURES` from `src/lib/home-content.ts` (`{ title: string; text: string }[]`).
- Produces: `FeatureCarousel({ features }: { features: readonly { title: string; text: string }[] })`, `'use client'`.

- [ ] **Step 1: Write the failing e2e tests** in `tests/e2e/home.spec.ts`

Inside `test.describe('on a phone', …)`:

```ts
test('shows the features as a swipeable row with dots', async ({ page }) => {
  await page.goto('/');
  const row = page.getByRole('region', { name: 'Atouts de BlaBlaBook' });
  await expect(row).toHaveAttribute('tabindex', '0');
  expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  const dots = page.getByRole('button', { name: /^Atout \d sur 3$/ });
  await expect(dots).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Atout 1 sur 3' })).toHaveAttribute('aria-current', 'true');
  await page.getByRole('button', { name: 'Atout 3 sur 3' }).click();
  await expect(page.getByRole('button', { name: 'Atout 3 sur 3' })).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('button', { name: 'Atout 1 sur 3' })).not.toHaveAttribute('aria-current', 'true');
  await expect(row.getByRole('heading', { name: 'Vos notes et vos avis' })).toBeInViewport();
});
```

A new describe at 1024 × 800:

```ts
test.describe('on a large screen', () => {
  test.use({ viewport: { width: 1024, height: 800 } });

  test('shows the three features side by side, without dots', async ({ page }) => {
    await page.goto('/');
    const row = page.getByRole('region', { name: 'Atouts de BlaBlaBook' });
    for (const name of ['Trois étagères', 'Votre progression', 'Vos notes et vos avis']) {
      await expect(row.getByRole('heading', { name })).toBeInViewport();
    }
    expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(false);
    await expect(page.getByRole('button', { name: /^Atout \d sur 3$/ })).toHaveCount(0);
  });
});
```

(`toHaveCount(0)` holds because `sm:hidden` makes the buttons `display:none`, which removes them from the accessibility tree.)

- [ ] **Step 2: Run** `npx playwright test tests/e2e/home.spec.ts` — Expected: the two new tests FAIL (no region named "Atouts de BlaBlaBook"), the others PASS.

- [ ] **Step 3: Implement `FeatureCarousel`**
  - Container `<div role="region" aria-label="Atouts de BlaBlaBook" tabIndex={0}>` wrapping the `<ul>`, so the existing h3 test still sees three headings. The `<ul>` is the scroller: `flex snap-x snap-mandatory gap-4 overflow-x-auto` + hidden scrollbar (`[scrollbar-width:none]`), and `sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible`. Put `tabIndex`/role/name on the scroller itself (the `<ul>` keeps its list role inside a wrapping div if needed — the region must be the element whose `scrollWidth` the test reads).
  - Each `<li>`: current classes plus `w-[85%] shrink-0 snap-start sm:w-auto`.
  - State `current` updated on the scroller's `scroll` event via `currentIndex(el.scrollLeft, offsets, el.scrollWidth - el.clientWidth)`, offsets from each `li.offsetLeft - first.offsetLeft`.
  - Dots: `<div className="mt-4 flex justify-center gap-2 sm:hidden">`, three `<button type="button" aria-label={`Atout ${i + 1} sur ${n}`} aria-current={i === current ? 'true' : undefined}>`, a visible dot of at least 24 × 24 px tap target; current dot in `bg-oak`, others in `bg-line`.
  - Click: `el.scrollTo({ left: Math.min(offset, maxScroll), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })`.
  - In `page.tsx`: import `FeatureCarousel` and pass `FEATURES`; remove the now-unused markup.

- [ ] **Step 4: Run** `npx playwright test tests/e2e/home.spec.ts` — Expected: all PASS.

- [ ] **Step 5: Run the full checks** `npm run lint && npx tsc --noEmit && npx vitest run` — Expected: no errors, all tests pass.

- [ ] **Step 6: Commit** `✨ feat(home): swipeable features row on phones`

### Task 3: Visual check and README

**Files:**
- Modify: `README.md` (home page feature line: mention the swipeable features on phones)

- [ ] **Step 1:** Run `npm run dev`, view `/` at 375 px and 1024 px with Playwright MCP; check the next feature's edge shows, the dots sit centred under the row, and the desktop layout is unchanged. Delete `.playwright-mcp/` afterwards.
- [ ] **Step 2:** Update the README line, commit `📝 docs(readme): features carousel on phones`.
