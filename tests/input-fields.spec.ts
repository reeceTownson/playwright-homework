import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByTitle('pettypes').click();
  await expect(page.getByRole('heading')).toHaveText('Pet Types');
});

test('Update pet type', async ({ page }) => {
  const petTypeNameInputField = page.locator('#name');
  const firstPetTypeInList = page.locator('input[name="pettype_name"]').first();

  await page.getByRole('row', { name: 'cat' }).getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('heading')).toHaveText('Edit Pet Type');
  await expect(petTypeNameInputField).toHaveValue('cat');

  await petTypeNameInputField.fill('rabbit');
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(firstPetTypeInList).toHaveValue('rabbit');

  await page.getByRole('row', { name: 'rabbit' }).getByRole('button', { name: 'Edit' }).click();
  await expect(petTypeNameInputField).toHaveValue('rabbit');
  await petTypeNameInputField.fill('cat');
  await page.getByRole('button', { name: 'Update' }).click();
  await expect(firstPetTypeInList).toHaveValue('cat');
});

test('Cancel pet type update', async ({ page }) => {
  const petTypeNameInputField = page.locator('#name');
  const dogRow = page.getByRole('row', { name: 'dog' });

  await dogRow.getByRole('button', { name: 'Edit' }).click();
  await expect(petTypeNameInputField).toHaveValue('dog');
  await petTypeNameInputField.fill('moose');
  await expect(petTypeNameInputField).toHaveValue('moose');

  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(dogRow.locator('input[name="pettype_name"]')).toHaveValue('dog');
});

test('Validation of Pet type name is required', async ({ page }) => {
  const petTypeNameInputField = page.locator('#name');

  await page.getByRole('row', { name: 'lizard' }).getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('heading')).toHaveText('Edit Pet Type');
  await expect(petTypeNameInputField).toHaveValue('lizard');

  await petTypeNameInputField.clear();
  await expect(page.locator('.help-block')).toHaveText('Name is required');

  await page.getByRole('button', { name: 'Update' }).click();
  await expect(page.getByRole('heading')).toHaveText('Edit Pet Type');

  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading')).toHaveText('Pet Types');
});
