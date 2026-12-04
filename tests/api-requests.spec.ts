import { test, expect } from '@playwright/test';

const apiUrl = 'https://petclinic-api.bondaracademy.com/petclinic/api';

test('Validation of delete specialty', async ({ page, request }) => {
  const response = await request.post(`${apiUrl}/specialties`, { data: { name: 'api testing expert' } });
  expect(response.status()).toEqual(201);

  await page.goto('/');
  await page.getByTitle('specialties').click();
  await expect(page.getByRole('heading')).toHaveText('Specialties');

  const specialtyRow = page.getByRole('row', { name: 'api testing expert' });
  await expect(specialtyRow).toBeVisible();

  page.once('dialog', dialog => dialog.accept());
  const deleteResponse = page.waitForResponse('**/api/specialties/*');
  await specialtyRow.getByRole('button', { name: 'Delete' }).click();
  await deleteResponse;
  await expect(specialtyRow).toHaveCount(0);
});

test('Add and delete veterinarian', async ({ page, request }) => {
  const createResponse = await request.post(`${apiUrl}/vets`, {
    data: { firstName: 'Api', lastName: 'Tester', specialties: [] },
  });
  expect(createResponse.status()).toEqual(201);
  const createdVet = await createResponse.json();
  expect(createdVet.firstName).toEqual('Api');
  expect(createdVet.lastName).toEqual('Tester');
  const vetId = createdVet.id;

  await page.goto('/vets');
  await expect(page.getByRole('heading')).toHaveText('Veterinarians');

  const vetRow = page.getByRole('row', { name: 'Api Tester' });
  await expect(vetRow).toBeVisible();
  await expect(vetRow.locator('td:nth-child(2) div')).toHaveCount(0);

  await vetRow.getByRole('button', { name: 'Edit Vet' }).click();
  await expect(page.getByRole('heading')).toHaveText('Edit Veterinarian');
  await page.locator('.dropdown-display').click();
  await page.getByRole('checkbox', { name: 'dentistry' }).check();
  await page.locator('.dropdown-display').click();
  await page.getByRole('button', { name: 'Save Vet' }).click();
  await expect(vetRow.locator('td:nth-child(2) div')).toHaveText('dentistry');

  const deleteResponse = await request.delete(`${apiUrl}/vets/${vetId}`);
  expect(deleteResponse.status()).toEqual(204);

  const vetsResponse = await request.get(`${apiUrl}/vets`);
  const vets = await vetsResponse.json();
  expect(vets.map((vet: { id: number }) => vet.id)).not.toContain(vetId);
});

test('New specialty is displayed', async ({ page, request }) => {
  const specialtyResponse = await request.post(`${apiUrl}/specialties`, { data: { name: 'api testing ninja' } });
  expect(specialtyResponse.status()).toEqual(201);
  const ninjaSpecialty = await specialtyResponse.json();

  const specialties = await (await request.get(`${apiUrl}/specialties`)).json();
  const surgerySpecialty = specialties.find((specialty: { name: string }) => specialty.name === 'surgery');

  const vetResponse = await request.post(`${apiUrl}/vets`, {
    data: { firstName: 'Ninja', lastName: 'Tester', specialties: [surgerySpecialty] },
  });
  expect(vetResponse.status()).toEqual(201);
  const vetId = (await vetResponse.json()).id;

  await page.goto('/vets');
  await expect(page.getByRole('heading')).toHaveText('Veterinarians');

  const vetRow = page.getByRole('row', { name: 'Ninja Tester' });
  await expect(vetRow.locator('td:nth-child(2) div')).toHaveText('surgery');

  await vetRow.getByRole('button', { name: 'Edit Vet' }).click();
  await page.locator('.dropdown-display').click();
  await page.getByRole('checkbox', { name: 'surgery' }).uncheck();
  await page.getByRole('checkbox', { name: 'api testing ninja' }).check();
  await page.locator('.dropdown-display').click();
  await page.getByRole('button', { name: 'Save Vet' }).click();
  await expect(vetRow.locator('td:nth-child(2) div')).toHaveText('api testing ninja');

  const deleteVetResponse = await request.delete(`${apiUrl}/vets/${vetId}`);
  expect(deleteVetResponse.status()).toEqual(204);
  const deleteSpecialtyResponse = await request.delete(`${apiUrl}/specialties/${ninjaSpecialty.id}`);
  expect(deleteSpecialtyResponse.status()).toEqual(204);

  await page.getByTitle('specialties').click();
  await expect(page.getByRole('heading')).toHaveText('Specialties');
  await expect(page.locator('#specialties tbody tr').first()).toBeVisible();
  await expect(page.getByRole('row', { name: 'api testing ninja' })).toHaveCount(0);
});
