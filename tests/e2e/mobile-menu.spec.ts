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

  // A second tap on the button closes it.
  await menu.click();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  // The current page's link closes the menu and leaves focus on the button.
  await menu.click();
  await page.getByRole('link', { name: 'Mes statistiques' }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();

  // So does a tap anywhere outside it, the logo included.
  await page.goto('/library');
  await menu.click();
  await page.getByRole('link', { name: 'BlaBlaBook' }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  // Escape while focus is elsewhere on the page closes the menu without
  // taking that focus away.
  await page.goto('/search');
  await menu.click();
  const searchField = page.getByLabel('Titre, auteur ou ISBN');
  await searchField.focus();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(searchField).toBeFocused();

  // The header stays on one line at every width: menu button on tablets, links
  // side by side from 1024 px.
  const header = page.getByRole('banner');
  const statsLink = page.getByRole('link', { name: 'Mes statistiques' });
  for (const width of [640, 768, 1023, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(menu).toBeVisible({ visible: width < 1024 });
    await expect(statsLink).toBeVisible({ visible: width >= 1024 });
    expect((await header.boundingBox())!.height).toBeLessThan(90);
  }
  await page.setViewportSize({ width: 390, height: 844 });

  // Signing out from the menu works.
  await menu.click();
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL(/\/login/);
});
