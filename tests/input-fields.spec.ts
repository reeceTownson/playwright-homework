import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByTitle('pettypes').click();
  await expect(page.getByRole('heading', { name: 'Pet Types' })).toBeVisible();
});

test('Update pet type', async ({ page }) => {
  const petTypeRows = page.locator('tbody tr');
  const firstPetTypeInput = petTypeRows.first().locator('input[name="pettype_name"]');
  const nameInput = page.locator('#name');

  await petTypeRows.first().getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('heading', { name: 'Edit Pet Type' })).toBeVisible();
  await expect(nameInput).toHaveValue('cat');

  await nameInput.clear();
  await nameInput.fill('rabbit');
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(firstPetTypeInput).toHaveValue('rabbit');

  await petTypeRows.first().getByRole('button', { name: 'Edit' }).click();
  await expect(nameInput).toHaveValue('rabbit');
  await nameInput.clear();
  await nameInput.fill('cat');
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(firstPetTypeInput).toHaveValue('cat');
});

test('Cancel pet type update', async ({ page }) => {
  const dogRow = page.locator('tbody tr').nth(1);
  const nameInput = page.locator('#name');

  await dogRow.getByRole('button', { name: 'Edit' }).click();
  await expect(nameInput).toHaveValue('dog');
  await nameInput.clear();
  await nameInput.fill('moose');
  await expect(nameInput).toHaveValue('moose');

  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(dogRow.locator('input[name="pettype_name"]')).toHaveValue('dog');
});

test('Validation of Pet type name is required', async ({ page }) => {
  const lizardRow = page.locator('tbody tr').nth(2);
  const nameInput = page.locator('#name');

  await lizardRow.getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('heading', { name: 'Edit Pet Type' })).toBeVisible();
  await expect(nameInput).toHaveValue('lizard');

  await nameInput.clear();
  await expect(page.locator('.help-block')).toHaveText('Name is required');

  await page.getByRole('button', { name: 'Update' }).click();
  await expect(page.getByRole('heading', { name: 'Edit Pet Type' })).toBeVisible();

  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { name: 'Pet Types' })).toBeVisible();
});
