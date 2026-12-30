import { test, expect } from '@playwright/test';

test('sign up, add a book, and rate it', async ({ page }) => {
  const uniqueEmail = `smoke-${Date.now()}@example.com`;

  await page.goto('/signup');
  await page.getByLabel('Nom d’utilisateur').fill('smoketest');
  await page.getByLabel('E-mail').fill(uniqueEmail);
  await page.getByLabel('Mot de passe').fill('Smoke-Test-2026!');
  await page.getByRole('button', { name: 'Créer mon compte' }).click();

  // This assumes the Supabase project has "Confirm email" disabled, so
  // signup returns a session immediately. If it's enabled, signup succeeds
  // but no session is created, middleware bounces /library -> /login, and
  // this assertion fails with the page still on /signup.
  await expect(page).toHaveURL(/\/library/);
  // On a desktop screen the navigation is inline: no menu button.
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();

  await page.getByRole('link', { name: 'Rechercher des livres', exact: true }).click();
  await page.getByLabel('Titre, auteur ou ISBN').fill('Dune');
  await page.getByRole('button', { name: 'Rechercher', exact: true }).click();

  await expect(page.getByText('Dune', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter à «\u00A0À lire\u00A0»' }).first().click();
  await expect(page.getByText('Ajouté', { exact: true }).first()).toBeVisible();

  // A typed ISBN finds exactly one book.
  await page.getByLabel('Titre, auteur ou ISBN').fill('978-2-07-061275-8');
  await page.getByRole('button', { name: 'Rechercher', exact: true }).click();
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1);
  await expect(page.getByRole('main').getByRole('listitem')).toContainText(/Petit Prince/i);

  await page.goto('/library');
  await page.getByText('Dune', { exact: false }).first().click();

  await page.getByRole('button', { name: 'Noter 5 sur 5' }).click();
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();

  await expect(page.getByText('Modifications enregistrées.')).toBeVisible();

  // Finishing it shows in the statistics.
  await page.getByRole('button', { name: 'Lu', exact: true }).click();
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByText('Modifications enregistrées.')).toBeVisible();
  const bookUrl = page.url();
  await page.getByRole('link', { name: 'Mes statistiques' }).click();
  await expect(page).toHaveURL(/\/stats$/);
  const thisYear = new Date().getFullYear();
  await expect(page.getByRole('definition').filter({ hasText: /^1$/ })).toHaveCount(2);
  await expect(page.getByText(`Livres lus en ${thisYear}`)).toBeVisible();
  await expect(page.getByRole('group', { name: 'Pages lues par mois' })).toBeVisible();
  await page.goto(bookUrl);

  // Cancelling keeps the book.
  await page.getByRole('button', { name: 'Retirer de ma bibliothèque' }).click();
  await expect(page.getByRole('button', { name: 'Annuler' })).toBeFocused();
  await page.getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByRole('button', { name: 'Retirer de ma bibliothèque' })).toBeFocused();

  // Confirming removes it and goes back to an empty library.
  await page.getByRole('button', { name: 'Retirer de ma bibliothèque' }).click();
  await page.getByRole('button', { name: 'Oui, retirer' }).click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole('link', { name: 'Trouver votre premier livre' })).toBeVisible();
});
