import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByTitle('pettypes').click();
  await expect(page.getByRole('heading')).toHaveText('Pet Types');
});

test('Add and delete pet type', async ({ page }) => {
  const petTypeNames = page.locator('[name="pettype_name"]');

  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.locator('app-pettype-add h2')).toHaveText('New Pet Type');
  await expect(page.locator('app-pettype-add label')).toHaveText('Name');
  await expect(page.locator('#name')).toBeVisible();

  await page.locator('#name').fill('pig');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(petTypeNames.last()).toHaveValue('pig');

  page.once('dialog', async dialog => {
    expect(dialog.message()).toEqual('Delete the pet type?');
    await dialog.accept();
  });
  const deleteResponse = page.waitForResponse('**/api/pettypes/*');
  await page.locator('tbody tr').last().getByRole('button', { name: 'Delete' }).click();
  await deleteResponse;

  await expect(petTypeNames.last()).not.toHaveValue('pig');
});
