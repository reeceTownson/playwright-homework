import { test, expect, Page } from '@playwright/test';

async function openOwnersSearch(page: Page) {
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await expect(page.getByRole('heading')).toHaveText('Owners');
  await expect(page.locator('#ownersTable tbody > tr').first()).toBeVisible();
}

async function openAllVets(page: Page) {
  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
  await expect(page.getByRole('heading')).toHaveText('Veterinarians');
  await expect(page.locator('#vets tbody tr').first()).toBeVisible();
}

async function openSpecialties(page: Page) {
  await page.getByTitle('specialties').click();
  await expect(page.getByRole('heading')).toHaveText('Specialties');
  await expect(page.locator('#specialties tbody tr').first()).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('Validate the pet name city of the owner', async ({ page }) => {
  await openOwnersSearch(page);

  const jeffBlackRow = page.getByRole('row', { name: 'Jeff Black' });
  await expect(jeffBlackRow.getByRole('cell').nth(2)).toHaveText('Monona');
  await expect(jeffBlackRow.getByRole('cell').nth(4)).toContainText('Lucky');
});

test('Validate owners count of the Madison city', async ({ page }) => {
  await openOwnersSearch(page);

  await expect(page.getByRole('row', { name: 'Madison' })).toHaveCount(4);
});

test('Validate search by Last Name', async ({ page }) => {
  await openOwnersSearch(page);

  const ownerNames = page.locator('.ownerFullName');

  for (const lastName of ['Black', 'Davis', 'Es']) {
    await page.locator('#lastName').fill(lastName);
    const searchResponse = page.waitForResponse(`**/api/owners?lastName=${lastName}`);
    await page.getByRole('button', { name: 'Find Owner' }).click();
    await searchResponse;

    for (const ownerName of await ownerNames.all()) {
      await expect(ownerName).toContainText(lastName);
    }
  }

  await page.locator('#lastName').fill('Playwright');
  await page.getByRole('button', { name: 'Find Owner' }).click();
  await expect(page.locator('.xd-container > div')).toHaveText('No owners with LastName starting with "Playwright"');
});

test('Validate phone number and pet name on the Owner Information page', async ({ page }) => {
  await openOwnersSearch(page);

  const ownerRow = page.getByRole('row', { name: '6085552765' });
  const petName = (await ownerRow.getByRole('cell').nth(4).innerText()).trim();
  await ownerRow.getByRole('link').click();

  await expect(page.getByRole('row', { name: 'Telephone' }).getByRole('cell')).toHaveText('6085552765');
  await expect(page.locator('app-pet-list dl dd').first()).toHaveText(petName);
});

test('Validate pets of the Madison city', async ({ page }) => {
  await openOwnersSearch(page);

  const madisonPets: string[] = [];
  for (const row of await page.getByRole('row', { name: 'Madison' }).all()) {
    const pets = await row.getByRole('cell').nth(4).locator('tr').allInnerTexts();
    madisonPets.push(...pets.map(pet => pet.trim()));
  }

  expect(madisonPets).toEqual(['Leo', 'George', 'Mulligan', 'Freddy']);
});

test('Validate specialty update', async ({ page }) => {
  await openAllVets(page);
  const rafaelOrtegaSpecialty = page.getByRole('row', { name: 'Rafael Ortega' }).getByRole('cell').nth(1);
  await expect(rafaelOrtegaSpecialty).toHaveText('surgery');

  await openSpecialties(page);
  await page.getByRole('row', { name: 'surgery' }).getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('heading')).toHaveText('Edit Specialty');

  const specialtyNameInputField = page.locator('#name');
  await expect(specialtyNameInputField).toHaveValue('surgery');
  await specialtyNameInputField.fill('dermatology');
  await page.getByRole('button', { name: 'Update' }).click();

  await expect(page.getByRole('row', { name: 'dermatology' })).toBeVisible();
  await expect(page.getByRole('row', { name: 'surgery' })).toHaveCount(0);

  await openAllVets(page);
  await expect(rafaelOrtegaSpecialty).toHaveText('dermatology');

  await openSpecialties(page);
  await page.getByRole('row', { name: 'dermatology' }).getByRole('button', { name: 'Edit' }).click();
  await expect(specialtyNameInputField).toHaveValue('dermatology');
  await specialtyNameInputField.fill('surgery');
  await page.getByRole('button', { name: 'Update' }).click();

  await expect(page.getByRole('row', { name: 'surgery' })).toBeVisible();
  await expect(page.getByRole('row', { name: 'dermatology' })).toHaveCount(0);
});

test('Validate specialty lists', async ({ page }) => {
  await openSpecialties(page);

  await page.getByRole('button', { name: 'Add' }).click();
  await page.locator('#name').fill('oncology');
  await page.getByRole('button', { name: 'Save' }).click();

  const specialtyRows = page.locator('#specialties tbody tr');
  await expect(specialtyRows.last().locator('input')).toHaveValue('oncology');

  const specialtiesFromTable: string[] = [];
  for (const row of await specialtyRows.all()) {
    specialtiesFromTable.push(await row.locator('input').inputValue());
  }

  await openAllVets(page);
  await page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('button', { name: 'Edit Vet' }).click();
  await page.locator('.dropdown-display').click();
  const specialtiesFromDropdown = await page.locator('.dropdown-content label').allTextContents();
  expect(specialtiesFromDropdown).toEqual(specialtiesFromTable);

  await page.getByRole('checkbox', { name: 'oncology' }).check();
  await page.locator('.dropdown-display').click();
  await page.getByRole('button', { name: 'Save Vet' }).click();

  const sharonJenkinsSpecialty = page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('cell').nth(1);
  await expect(sharonJenkinsSpecialty).toHaveText('oncology');

  await openSpecialties(page);
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('row', { name: 'oncology' }).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('row', { name: 'oncology' })).toHaveCount(0);

  await openAllVets(page);
  await expect(sharonJenkinsSpecialty).toBeEmpty();
});
