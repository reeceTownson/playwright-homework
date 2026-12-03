import { test, expect, Page, Locator } from '@playwright/test';

async function openOwnersSearch(page: Page) {
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await expect(page.getByRole('heading', { name: 'Owners' })).toBeVisible();
  await expect(page.locator('#ownersTable tbody > tr').first()).toBeVisible();
}

async function openAllVets(page: Page) {
  await page.getByRole('button', { name: 'Veterinarians' }).click();
  await page.getByRole('link', { name: 'All' }).click();
  await expect(page.getByRole('heading', { name: 'Veterinarians' })).toBeVisible();
  await expect(page.locator('#vets tbody tr').first()).toBeVisible();
}

async function openSpecialties(page: Page) {
  await page.getByTitle('specialties').click();
  await expect(page.getByRole('heading', { name: 'Specialties' })).toBeVisible();
  await expect(page.locator('#specialties tbody tr').first()).toBeVisible();
}

// Specialty names are input values, so loop through the rows to find the one we need
async function findSpecialtyRow(page: Page, name: string): Promise<Locator> {
  const rows = page.locator('#specialties tbody tr');
  for (const row of await rows.all()) {
    if ((await row.locator('input').inputValue()) === name) {
      return row;
    }
  }
  throw new Error(`Specialty "${name}" was not found in the list`);
}

async function getAllSpecialties(page: Page): Promise<string[]> {
  const specialties: string[] = [];
  for (const row of await page.locator('#specialties tbody tr').all()) {
    specialties.push(await row.locator('input').inputValue());
  }
  return specialties;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('Validate the pet name city of the owner', async ({ page }) => {
  await openOwnersSearch(page);

  const jeffBlack = page.getByRole('row', { name: 'Jeff Black' });
  await expect(jeffBlack.getByRole('cell').nth(2)).toHaveText('Monona');
  await expect(jeffBlack.getByRole('cell').nth(4)).toContainText('Lucky');
});

test('Validate owners count of the Madison city', async ({ page }) => {
  await openOwnersSearch(page);

  const madisonOwners = page
    .locator('#ownersTable tbody > tr')
    .filter({ has: page.getByRole('cell', { name: 'Madison', exact: true }) });
  await expect(madisonOwners).toHaveCount(4);
});

test('Validate search by Last Name', async ({ page }) => {
  await openOwnersSearch(page);

  const lastNameInput = page.locator('#lastName');
  const findOwnerButton = page.getByRole('button', { name: 'Find Owner' });
  const ownerNames = page.locator('.ownerFullName');
  const lastNameOf = (fullName: string) => fullName.trim().split(' ').at(-1)!;
  // Polls until the table has refreshed and every displayed owner matches the condition
  const expectAllLastNames = async (matches: (lastName: string) => boolean) => {
    await expect
      .poll(async () => {
        const lastNames = (await ownerNames.allTextContents()).map(lastNameOf);
        return lastNames.length > 0 && lastNames.every(matches);
      })
      .toBe(true);
  };

  await lastNameInput.fill('Black');
  await findOwnerButton.click();
  await expect(ownerNames).toHaveCount(1);
  await expectAllLastNames(lastName => lastName === 'Black');

  await lastNameInput.fill('Davis');
  await findOwnerButton.click();
  await expectAllLastNames(lastName => lastName === 'Davis');

  await lastNameInput.fill('Es');
  await findOwnerButton.click();
  await expectAllLastNames(lastName => lastName.includes('Es'));

  await lastNameInput.fill('Playwright');
  await findOwnerButton.click();
  await expect(page.getByText('No owners with LastName starting with "Playwright"')).toBeVisible();
});

test('Validate phone number and pet name on the Owner Information page', async ({ page }) => {
  await openOwnersSearch(page);

  const ownerRow = page.getByRole('row').filter({ hasText: '6085552765' });
  const petName = (await ownerRow.getByRole('cell').nth(4).innerText()).trim();
  await ownerRow.getByRole('link').click();

  const ownerInformation = page.locator('app-owner-detail');
  await expect(ownerInformation.getByRole('row', { name: 'Telephone' }).getByRole('cell')).toHaveText('6085552765');
  await expect(ownerInformation.locator('app-pet-list dl dd').first()).toHaveText(petName);
});

test('Validate pets of the Madison city', async ({ page }) => {
  await openOwnersSearch(page);

  const madisonPets: string[] = [];
  for (const row of await page.locator('#ownersTable tbody > tr').all()) {
    const city = await row.getByRole('cell').nth(2).innerText();
    if (city === 'Madison') {
      const pets = await row.getByRole('cell').nth(4).locator('tr').allInnerTexts();
      madisonPets.push(...pets.map(pet => pet.trim()));
    }
  }

  expect(madisonPets).toEqual(['Leo', 'George', 'Mulligan', 'Freddy']);
});

test('Validate specialty update', async ({ page }) => {
  await openAllVets(page);
  await expect(page.getByRole('row', { name: 'Rafael Ortega' })).toContainText('surgery');

  await openSpecialties(page);
  const surgeryRow = await findSpecialtyRow(page, 'surgery');
  await surgeryRow.getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('heading', { name: 'Edit Specialty' })).toBeVisible();

  const nameInput = page.locator('#name');
  await expect(nameInput).toHaveValue('surgery');
  await nameInput.clear();
  await nameInput.fill('dermatology');
  await page.getByRole('button', { name: 'Update' }).click();

  await expect(page.getByRole('heading', { name: 'Specialties' })).toBeVisible();
  await expect(page.locator('#specialties tbody tr').first()).toBeVisible();
  expect(await getAllSpecialties(page)).toContain('dermatology');
  expect(await getAllSpecialties(page)).not.toContain('surgery');

  await openAllVets(page);
  await expect(page.getByRole('row', { name: 'Rafael Ortega' })).toContainText('dermatology');

  await openSpecialties(page);
  const dermatologyRow = await findSpecialtyRow(page, 'dermatology');
  await dermatologyRow.getByRole('button', { name: 'Edit' }).click();
  await expect(nameInput).toHaveValue('dermatology');
  await nameInput.clear();
  await nameInput.fill('surgery');
  await page.getByRole('button', { name: 'Update' }).click();

  await expect(page.getByRole('heading', { name: 'Specialties' })).toBeVisible();
  await expect(page.locator('#specialties tbody tr').first()).toBeVisible();
  expect(await getAllSpecialties(page)).toContain('surgery');
});

test('Validate specialty lists', async ({ page }) => {
  await openSpecialties(page);
  const specialtyRows = page.locator('#specialties tbody tr');
  const initialCount = await specialtyRows.count();

  await page.getByRole('button', { name: 'Add' }).click();
  await page.locator('#name').fill('oncology');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(specialtyRows).toHaveCount(initialCount + 1);
  const specialtiesFromTable = await getAllSpecialties(page);

  await openAllVets(page);
  await page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('button', { name: 'Edit Vet' }).click();
  await page.locator('.dropdown-display').click();
  const specialtiesFromDropdown = await page.locator('.dropdown-content label').allTextContents();
  expect(specialtiesFromDropdown).toEqual(specialtiesFromTable);

  await page.getByRole('checkbox', { name: 'oncology' }).check();
  // Close the drop-down, otherwise it covers the "Save Vet" button
  await page.getByRole('heading', { name: 'Edit Veterinarian' }).click();
  await page.getByRole('button', { name: 'Save Vet' }).click();

  await expect(page.getByRole('heading', { name: 'Veterinarians' })).toBeVisible();
  await expect(page.getByRole('row', { name: 'Sharon Jenkins' })).toContainText('oncology');

  await openSpecialties(page);
  const oncologyRow = await findSpecialtyRow(page, 'oncology');
  page.once('dialog', dialog => dialog.accept());
  await oncologyRow.getByRole('button', { name: 'Delete' }).click();
  await expect(specialtyRows).toHaveCount(initialCount);

  await openAllVets(page);
  await expect(page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('cell').nth(1)).toHaveText('');
});
