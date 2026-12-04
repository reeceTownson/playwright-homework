import { test, expect } from '@playwright/test';

test('visual testing', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Add New' }).click();
  await expect(page.getByRole('heading')).toHaveText('New Owner');

  const addOwnerButton = page.getByRole('button', { name: 'Add Owner' });
  await expect(addOwnerButton).toHaveScreenshot('add-owner-button-inactive.png');

  await page.locator('#firstName').fill('Visual');
  await page.locator('#lastName').fill('Tester');
  await page.locator('#address').fill('1 Test Street');
  await page.locator('#city').fill('Testville');
  await page.locator('#telephone').fill('1112223334');

  await expect(addOwnerButton).toHaveScreenshot('add-owner-button-active.png');
});
