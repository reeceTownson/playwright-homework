import { test, expect } from '@playwright/test';

const petType = { id: 1, name: 'dog' };

const createPet = (id: number, ownerId: number, name: string, visitsCount = 0) => ({
  id,
  ownerId,
  name,
  birthDate: '2020-01-15',
  type: petType,
  visits: Array.from({ length: visitsCount }, (_, index) => ({
    id: id * 100 + index,
    petId: id,
    date: `2024-01-${String(index + 1).padStart(2, '0')}`,
    description: `Visit number ${index + 1}`,
  })),
});

const firstOwner = {
  id: 1,
  firstName: 'Anna',
  lastName: 'Smith',
  address: '12 Baker Street',
  city: 'Oxford',
  telephone: '1234567890',
  pets: [createPet(1, 1, 'Bella', 10), createPet(2, 1, 'Rocky')],
};

const secondOwner = {
  id: 2,
  firstName: 'Tom',
  lastName: 'Brown',
  address: '45 High Road',
  city: 'Leeds',
  telephone: '0987654321',
  pets: ['Luna', 'Milo', 'Daisy', 'Charlie', 'Coco'].map((name, index) => createPet(10 + index, 2, name)),
};

test('mocking API request', async ({ page }) => {
  await page.route('**/api/owners', route => route.fulfill({ json: [firstOwner, secondOwner] }));
  await page.route('**/api/owners/1', route => route.fulfill({ json: firstOwner }));

  await page.goto('/owners');
  await expect(page.getByRole('heading')).toHaveText('Owners');

  const ownerRows = page.locator('#ownersTable tbody > tr');
  await expect(ownerRows).toHaveCount(2);
  await expect(ownerRows.first().getByRole('cell').nth(4)).toHaveText(/Bella\s+Rocky/);
  await expect(ownerRows.last().getByRole('cell').nth(4)).toHaveText(/Luna\s+Milo\s+Daisy\s+Charlie\s+Coco/);

  await ownerRows.first().getByRole('link').click();
  await expect(page.getByRole('heading').first()).toHaveText('Owner Information');

  await expect(page.locator('.ownerFullName')).toHaveText('Anna Smith');
  await expect(page.getByRole('row', { name: 'Address' }).getByRole('cell')).toHaveText('12 Baker Street');
  await expect(page.getByRole('row', { name: 'City' }).getByRole('cell')).toHaveText('Oxford');
  await expect(page.getByRole('row', { name: 'Telephone' }).getByRole('cell')).toHaveText('1234567890');

  const petSections = page.locator('app-pet-list');
  await expect(petSections).toHaveCount(2);
  await expect(petSections.locator('dl > dd:nth-of-type(1)')).toHaveText(['Bella', 'Rocky']);

  await expect(petSections.first().getByRole('button', { name: 'Delete Visit' })).toHaveCount(10);
});

test('Intercept API response', async ({ page }) => {
  const specialties = Array.from({ length: 10 }, (_, index) => ({ id: 1000 + index, name: `specialty ${index + 1}` }));

  await page.route('**/api/vets', async route => {
    const response = await route.fetch();
    const vets = await response.json();
    const sharonJenkins = vets.find((vet: { lastName: string }) => vet.lastName === 'Jenkins');
    sharonJenkins.specialties = specialties;
    await route.fulfill({ response, json: vets });
  });

  await page.goto('/vets');
  await expect(page.getByRole('heading')).toHaveText('Veterinarians');

  await expect(page.getByRole('row', { name: 'Sharon Jenkins' }).locator('td:nth-child(2) div')).toHaveText(
    specialties.map(specialty => specialty.name)
  );
});
