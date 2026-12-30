import { test, expect } from '@playwright/test';

test('a reader deletes their account, after confirming with their password', async ({ page }) => {
  const email = `delete-account-${Date.now()}@example.com`;
  const password = 'Smoke-Test-2026!';

  await page.goto('/signup');
  await page.getByLabel('Nom d’utilisateur').fill('deleteaccount');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Mot de passe').fill(password);
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(page).toHaveURL(/\/library/);

  await page.getByRole('link', { name: 'Mon compte' }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText(email)).toBeVisible();

  // Cancelling keeps the account.
  const askButton = page.getByRole('button', { name: 'Supprimer mon compte' });
  const passwordField = page.getByLabel('Votre mot de passe, pour confirmer');
  await askButton.click();
  await expect(passwordField).toBeFocused();
  await page.getByRole('button', { name: 'Annuler' }).click();
  await expect(askButton).toBeFocused();

  // So does a wrong password.
  await askButton.click();
  await passwordField.fill('Wrong-Password-2026!');
  await page.getByRole('button', { name: 'Oui, supprimer' }).click();
  await expect(page.getByText('Mot de passe incorrect.')).toBeVisible();

  await passwordField.fill(password);
  await page.getByRole('button', { name: 'Oui, supprimer' }).click();
  await expect(page.getByRole('status')).toHaveText('Votre compte et vos données ont été supprimés.');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Se connecter' })).toBeVisible();

  // The account no longer exists.
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Mot de passe').fill(password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByText('E-mail ou mot de passe incorrect.')).toBeVisible();
});
