import { test, expect } from '@playwright/test';

test('sign up, add a book, and rate it', async ({ page }) => {
  const uniqueEmail = `smoke-${Date.now()}@example.com`;

  await page.goto('/signup');
  await page.getByPlaceholder('Username').fill('smoketest');
  await page.getByPlaceholder('Email').fill(uniqueEmail);
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign Up' }).click();

  await expect(page).toHaveURL(/\/library/);

  await page.getByRole('link', { name: 'Search books' }).click();
  await page.getByPlaceholder('Search by title or author').fill('Dune');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page.getByText('Dune', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Add to Want to Read' }).first().click();
  await expect(page.getByRole('button', { name: 'Added' }).first()).toBeVisible();

  await page.goto('/library');
  await page.getByText('Dune', { exact: false }).first().click();

  await page.getByLabel('Rating (1-5)').fill('5');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByText('Saved.')).toBeVisible();
});
