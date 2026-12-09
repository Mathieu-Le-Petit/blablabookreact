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

test('a cover that fails to load falls back to the cloth-bound placeholder', async ({ page }) => {
  await page.route('**/books/content**', (route) => route.abort());
  await page.goto('/');
  const featured = page.getByRole('region', { name: 'À découvrir' });
  await expect(featured.getByRole('listitem')).toHaveCount(4);
  await expect(featured.locator('img')).toHaveCount(0);
});

test('book cards tell screen readers that they lead to sign up', async ({ page }) => {
  await page.goto('/');
  const links = page.getByRole('region', { name: 'À découvrir' }).getByRole('link');
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    await expect(link).toHaveAccessibleName(/créez votre compte pour l’ajouter/);
  }
});

test('the description has its own heading, with the three points under it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Ce que vous pouvez faire' })).toBeAttached();
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(3);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 800 }, deviceScaleFactor: 1 });

  test('downloads the small banner', async ({ page }) => {
    await page.goto('/');
    const banner = page.locator('img[src*="long-room-trinity-college"]');
    await expect.poll(() => banner.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/-960\.jpg$/);
  });

  test('shows the features as a swipeable row with dots', async ({ page }) => {
    await page.goto('/');
    const row = page.getByRole('region', { name: 'Atouts de BlaBlaBook' });
    await expect(row).toHaveAttribute('tabindex', '0');
    expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await expect(page.getByRole('button', { name: /^Atout \d sur 3$/ })).toHaveCount(3);
    await expect(page.getByRole('button', { name: 'Atout 1 sur 3' })).toHaveAttribute('aria-current', 'true');
    await page.getByRole('button', { name: 'Atout 3 sur 3' }).click();
    await expect(page.getByRole('button', { name: 'Atout 3 sur 3' })).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('button', { name: 'Atout 1 sur 3' })).not.toHaveAttribute('aria-current', 'true');
    await expect(row.getByRole('heading', { name: 'Vos notes et vos avis' })).toBeInViewport();
  });
});

test.describe('on a 320 px screen', () => {
  test.use({ viewport: { width: 320, height: 700 } });

  test('covers stay inside their card', async ({ page }) => {
    await page.goto('/');
    const items = page.getByRole('region', { name: 'À découvrir' }).getByRole('listitem');
    await expect(items).toHaveCount(4);
    for (const item of await items.all()) {
      const itemBox = (await item.boundingBox())!;
      const coverBox = (await item.locator('div.aspect-\\[2\\/3\\]').boundingBox())!;
      expect(coverBox.x).toBeGreaterThanOrEqual(itemBox.x - 0.5);
      expect(coverBox.x + coverBox.width).toBeLessThanOrEqual(itemBox.x + itemBox.width + 0.5);
    }
  });
});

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
