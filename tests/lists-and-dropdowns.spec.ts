import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await expect(page.getByRole('heading', { name: 'Owners' })).toBeVisible();
});

test('Validate selected pet types from the list', async ({ page }) => {
  await page.getByRole('link', { name: 'George Franklin' }).click();
  await expect(page.locator('.ownerFullName')).toHaveText('George Franklin');

  const leo = page.locator('app-pet-list').filter({ hasText: 'Leo' });
  await leo.getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.getByRole('heading', { name: 'Pet' })).toBeVisible();
  await expect(page.locator('#owner_name')).toHaveValue('George Franklin');

  const typeField = page.locator('#type1');
  const typeDropdown = page.locator('#type');
  await expect(typeField).toHaveValue('cat');

  const petTypes = await typeDropdown.locator('option').allTextContents();
  for (const petType of petTypes) {
    await typeDropdown.selectOption(petType);
    await expect(typeField).toHaveValue(petType);
  }
});

test('Validate the pet type update', async ({ page }) => {
  await page.getByRole('link', { name: 'Eduardo Rodriquez' }).click();

  const rosy = page.locator('app-pet-list').filter({ hasText: 'Rosy' });
  const typeField = page.locator('#type1');
  const typeDropdown = page.locator('#type');

  await rosy.getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.locator('#name')).toHaveValue('Rosy');
  await expect(typeField).toHaveValue('dog');

  await typeDropdown.selectOption('bird');
  await expect(typeField).toHaveValue('bird');
  await expect(typeDropdown).toHaveValue('bird');
  await page.getByRole('button', { name: 'Update Pet' }).click();

  await expect(page.getByRole('heading', { name: 'Owner Information' })).toBeVisible();
  await expect(rosy.locator('dd').nth(2)).toHaveText('bird');

  await rosy.getByRole('button', { name: 'Edit Pet' }).click();
  await expect(typeField).toHaveValue('bird');
  await typeDropdown.selectOption('dog');
  await expect(typeField).toHaveValue('dog');
  await expect(typeDropdown).toHaveValue('dog');
  await page.getByRole('button', { name: 'Update Pet' }).click();

  await expect(page.getByRole('heading', { name: 'Owner Information' })).toBeVisible();
  await expect(rosy.locator('dd').nth(2)).toHaveText('dog');
});
