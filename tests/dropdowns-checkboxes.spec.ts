import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
  await expect(page.getByRole('heading', { name: 'Veterinarians' })).toBeVisible();
});

test('Validate selected specialties', async ({ page }) => {
  const specialtiesField = page.locator('.selected-specialties');
  const radiology = page.getByRole('checkbox', { name: 'radiology' });
  const surgery = page.getByRole('checkbox', { name: 'surgery' });
  const dentistry = page.getByRole('checkbox', { name: 'dentistry' });

  await page.getByRole('row', { name: 'Helen Leary' }).getByRole('button', { name: 'Edit Vet' }).click();
  await expect(specialtiesField).toHaveText('radiology');

  await specialtiesField.click();
  await expect(radiology).toBeChecked();
  await expect(surgery).not.toBeChecked();
  await expect(dentistry).not.toBeChecked();

  await surgery.check();
  await radiology.uncheck();
  await expect(specialtiesField).toHaveText('surgery');

  await dentistry.check();
  await expect(specialtiesField).toHaveText('surgery, dentistry');
});

test('Select all specialties', async ({ page }) => {
  const specialtiesField = page.locator('.selected-specialties');

  await page.getByRole('row', { name: 'Rafael Ortega' }).getByRole('button', { name: 'Edit Vet' }).click();
  await expect(specialtiesField).toHaveText('surgery');

  await specialtiesField.click();
  for (const checkbox of await page.getByRole('checkbox').all()) {
    await checkbox.check();
  }

  for (const checkbox of await page.getByRole('checkbox').all()) {
    await expect(checkbox).toBeChecked();
  }
  for (const specialty of ['radiology', 'surgery', 'dentistry']) {
    await expect(specialtiesField).toContainText(specialty);
  }
});

test('Unselect all specialties', async ({ page }) => {
  const specialtiesField = page.locator('.selected-specialties');

  await page.getByRole('row', { name: 'Linda Douglas' }).getByRole('button', { name: 'Edit Vet' }).click();
  // The order of values in the field depends on the stored data, so check each one
  await expect(specialtiesField).toContainText('surgery');
  await expect(specialtiesField).toContainText('dentistry');

  await specialtiesField.click();
  for (const checkbox of await page.getByRole('checkbox').all()) {
    await checkbox.uncheck();
  }

  for (const checkbox of await page.getByRole('checkbox').all()) {
    await expect(checkbox).not.toBeChecked();
  }
  await expect(specialtiesField).toBeEmpty();
});
