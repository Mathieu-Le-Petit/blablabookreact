import { test, expect } from '@playwright/test';

test('the footer has the header colour, the copyright and both legal links', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('© 2026 Blablabookreact - Tous droits réservés');
  const colour = (el: Element) => getComputedStyle(el).backgroundColor;
  expect(await footer.evaluate(colour)).toBe(await page.getByRole('banner').evaluate(colour));

  await footer.getByRole('link', { name: 'Mentions légales' }).click();
  await expect(page).toHaveURL(/\/mentions-legales$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Mentions légales' })).toBeVisible();

  await footer.getByRole('link', { name: 'Données personnelles (RGPD)' }).click();
  await expect(page).toHaveURL(/\/rgpd$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Données personnelles' })).toBeVisible();
});

test('the footer sits at the bottom of the window on a short page', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 1200 });
  await page.goto('/login');
  const box = (await page.getByRole('contentinfo').boundingBox())!;
  expect(box.y + box.height).toBeCloseTo(1200, 0);
});

test('the legal pages give a contact address and fit a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['/mentions-legales', '/rgpd']) {
    await page.goto(path);
    await expect(page.getByRole('main').locator('a[href^="mailto:"]').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
