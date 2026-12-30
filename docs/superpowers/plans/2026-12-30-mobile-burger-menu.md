# Menu burger mobile — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sous 640 px, ranger la navigation d'un utilisateur connecté (3 liens + Se déconnecter) derrière un bouton burger.

**Architecture:** Un composant client `UserNav` remplace, dans `SiteHeader`, le bloc `<MainNav /> + <form signOutAction>`. Il affiche un bouton `sm:hidden` et un conteneur `hidden sm:flex` (ou `flex` quand ouvert) qui contient la nav existante et le formulaire de déconnexion. Une seule copie des liens dans le DOM.

**Tech Stack:** Next.js 15 (App Router), React 19, Tailwind 4, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-30-mobile-burger-menu-design.md`

## Global Constraints
- Point de rupture : `sm` (640 px). Au-dessus, rendu identique à aujourd'hui.
- Bouton : nom accessible « Menu », `aria-expanded`, `aria-controls` vers l'id du panneau ; icône ☰ fermé, ✕ ouvert.
- Visiteur non connecté : aucun changement.
- Pas de nouvelle dépendance.

## Review Focus
- Changement de route (clic sur un lien, y compris celui de la page en cours) : le menu se ferme. Le test e2e couvre la navigation vers une autre page ; fermer aussi au clic sur un lien, pas seulement sur `pathname`.
- Échap avec le menu ouvert : fermeture + focus sur le bouton (assertion dans le test e2e).
- Passage mobile → ordinateur avec le menu ouvert : la nav reste visible normalement (`sm:flex` l'emporte), pas de bouton visible.
- « Se déconnecter » dans le panneau soumet bien le server action (le formulaire reste un `<form action={signOutAction}>`).
- Le test `smoke` existant (1280 px) ne doit pas changer de comportement : les liens restent visibles sans ouvrir de menu.

---

### Task 1: Composant `UserNav` + test e2e mobile

**Files:**
- Create: `src/components/user-nav.tsx`
- Modify: `src/components/main-nav.tsx` (accepter `onNavigate`, liste verticale sur mobile)
- Modify: `src/components/site-header.tsx:33-45`
- Test: `tests/e2e/mobile-menu.spec.ts`

**Interfaces:**
- `export function UserNav(): JSX.Element` — `'use client'`, sans props ; importe `signOutAction` de `@/app/auth-actions`.
- `export function MainNav({ onNavigate }: { onNavigate?: () => void }): JSX.Element` — appelle `onNavigate` au clic sur chaque lien.

- [ ] **Step 1: Écrire le test e2e** `tests/e2e/mobile-menu.spec.ts`, `test.use({ viewport: { width: 390, height: 844 } })`, inscription d'un utilisateur unique comme dans `smoke.spec.ts`, puis :
  ```ts
  const menu = page.getByRole('button', { name: 'Menu' });
  await expect(page.getByRole('link', { name: 'Mes statistiques' })).toBeHidden();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
  await menu.click();
  await expect(page.getByRole('button', { name: 'Se déconnecter' })).toBeVisible();
  await page.getByRole('link', { name: 'Mes statistiques' }).click();
  await expect(page).toHaveURL(/\/stats/);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  ```
- [ ] **Step 2: Vérifier l'échec** — `npx playwright test mobile-menu` (contre le projet Supabase e2e) : FAIL, pas de bouton « Menu ».
- [ ] **Step 3: Implémenter `UserNav`** — état `open` ; bouton `sm:hidden` avec `ref` ; panneau `id` via `useId()`, classes `${open ? 'flex' : 'hidden'} w-full flex-col sm:flex sm:w-auto sm:flex-1 sm:flex-row sm:items-center` ; Échap (listener `keydown` actif seulement quand ouvert) ferme et refocalise le bouton ; `useEffect` sur `usePathname()` ferme ; formulaire de déconnexion `sm:ml-auto`, séparé par `border-t border-white/20` sur mobile seulement.
- [ ] **Step 4: Adapter `MainNav`** — `ul` en `flex-col gap-y-3 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-1` ; `onClick={onNavigate}` sur chaque `Link`.
- [ ] **Step 5: Brancher dans `SiteHeader`** — remplacer le fragment `user && (<>…</>)` par `<UserNav />` ; le conteneur `div` garde `flex-wrap` pour que le panneau passe sous le logo.
- [ ] **Step 6: Vérifier** — `npm run lint`, `npx tsc --noEmit`, `npm test` : OK ; `npm run test:e2e` contre le projet e2e : les 3 fichiers PASS.
- [ ] **Step 7: Commit** sur une branche `feat/mobile-burger-menu` :
  ```bash
  git add src/components tests/e2e/mobile-menu.spec.ts docs/superpowers
  git commit -m "✨ feat(header): burger menu on phones"
  ```
