import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

test('on a phone, the signed-in navigation sits behind a menu button', async ({ page }) => {
  await page.goto('/signup');
  await page.getByLabel('Nom d’utilisateur').fill('mobilemenu');
  await page.getByLabel('E-mail').fill(`mobile-menu-${Date.now()}@example.com`);
  await page.getByLabel('Mot de passe').fill('Smoke-Test-2026!');
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(page).toHaveURL(/\/library/);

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
  await expect(page.getByRole('link', { name: 'Mes statistiques' })).toBeHidden();
});
