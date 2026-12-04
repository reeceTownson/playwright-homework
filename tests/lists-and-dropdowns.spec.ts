import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await expect(page.getByRole('heading')).toHaveText('Owners');
});

test('Validate selected pet types from the list', async ({ page }) => {
  await page.getByRole('link', { name: 'George Franklin' }).click();
  await expect(page.locator('.ownerFullName')).toHaveText('George Franklin');

  await page.locator('app-pet-list', { hasText: 'Leo' }).getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.getByRole('heading')).toHaveText('Pet');
  await expect(page.locator('#owner_name')).toHaveValue('George Franklin');

  const petTypeInputField = page.locator('#type1');
  const petTypeDropdown = page.locator('#type');
  await expect(petTypeInputField).toHaveValue('cat');

  const petTypes = await petTypeDropdown.locator('option').allTextContents();
  for (const petType of petTypes) {
    await petTypeDropdown.selectOption(petType);
    await expect(petTypeInputField).toHaveValue(petType);
  }
});

test('Validate the pet type update', async ({ page }) => {
  await page.getByRole('link', { name: 'Eduardo Rodriquez' }).click();

  const petRosySection = page.locator('app-pet-list', { hasText: 'Rosy' });
  const petTypeInputField = page.locator('#type1');
  const petTypeDropdown = page.locator('#type');

  await petRosySection.getByRole('button', { name: 'Edit Pet' }).click();
  await expect(page.locator('#name')).toHaveValue('Rosy');
  await expect(petTypeInputField).toHaveValue('dog');

  await petTypeDropdown.selectOption('bird');
  await expect(petTypeInputField).toHaveValue('bird');
  await expect(petTypeDropdown).toHaveValue('bird');
  await page.getByRole('button', { name: 'Update Pet' }).click();

  await expect(page.getByRole('heading').first()).toHaveText('Owner Information');
  await expect(petRosySection.locator('dd').nth(2)).toHaveText('bird');

  await petRosySection.getByRole('button', { name: 'Edit Pet' }).click();
  await expect(petTypeInputField).toHaveValue('bird');
  await petTypeDropdown.selectOption('dog');
  await expect(petTypeInputField).toHaveValue('dog');
  await expect(petTypeDropdown).toHaveValue('dog');
  await page.getByRole('button', { name: 'Update Pet' }).click();

  await expect(page.getByRole('heading').first()).toHaveText('Owner Information');
  await expect(petRosySection.locator('dd').nth(2)).toHaveText('dog');
});
