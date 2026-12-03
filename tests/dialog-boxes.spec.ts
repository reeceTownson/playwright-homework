import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByTitle('pettypes').click();
  await expect(page.getByRole('heading', { name: 'Pet Types' })).toBeVisible();
});

test('Add and delete pet type', async ({ page }) => {
  const petTypeNames = page.locator('input[name="pettype_name"]');

  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByRole('heading', { name: 'New Pet Type' })).toBeVisible();
  await expect(page.locator('label', { hasText: 'Name' })).toBeVisible();
  await expect(page.locator('#name')).toBeVisible();

  await page.locator('#name').fill('pig');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(petTypeNames.last()).toHaveValue('pig');

  page.once('dialog', async dialog => {
    expect(dialog.message()).toEqual('Delete the pet type?');
    await dialog.accept();
  });
  await page.locator('tbody tr').last().getByRole('button', { name: 'Delete' }).click();

  await expect(petTypeNames.last()).not.toHaveValue('pig');
});
