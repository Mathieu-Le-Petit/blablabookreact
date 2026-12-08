import { test, expect } from '@playwright/test';

test('a visitor sees the home page and can go to sign up', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: 'À découvrir' }).getByRole('listitem')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Photo : David Iliff' })).toHaveAttribute('href', /commons\.wikimedia\.org/);
  await page.getByRole('link', { name: 'Créer mon compte' }).click();
  await expect(page).toHaveURL(/\/signup$/);
});
