import { test, expect } from '@playwright/test';

test('sign up, add a book, and rate it', async ({ page }) => {
  const uniqueEmail = `smoke-${Date.now()}@example.com`;

  await page.goto('/signup');
  await page.getByPlaceholder('Username').fill('smoketest');
  await page.getByPlaceholder('Email').fill(uniqueEmail);
  await page.getByPlaceholder('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign Up' }).click();

  // This assumes the Supabase project has "Confirm email" disabled, so
  // signup returns a session immediately. If it's enabled, signup succeeds
  // but no session is created, middleware bounces /library -> /login, and
  // this assertion fails with the page still on /signup showing a generic
  // "Could not create your account" error (visible via getByText if you
  // need to confirm that's what happened).
  await expect(page).toHaveURL(/\/library/);

  await page.getByRole('link', { name: 'Search books', exact: true }).click();
  await page.getByPlaceholder('Search by title or author').fill('Dune');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page.getByText('Dune', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Add to Want to Read' }).first().click();
  await expect(page.getByText('Added', { exact: true }).first()).toBeVisible();

  await page.goto('/library');
  await page.getByText('Dune', { exact: false }).first().click();

  await page.getByRole('button', { name: 'Rate 5 out of 5' }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Changes saved.')).toBeVisible();
});
