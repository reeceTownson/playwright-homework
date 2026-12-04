import { test as base, expect } from '@playwright/test';

const apiUrl = 'https://petclinic-api.bondaracademy.com/petclinic/api';

type TestOwner = {
  id: number;
  petName: string;
  visitDescription: string;
};

const test = base.extend<{ ownerWithPetAndVisit: TestOwner }>({
  ownerWithPetAndVisit: async ({ request }, use) => {
    const ownerResponse = await request.post(`${apiUrl}/owners`, {
      data: { firstName: 'Fixture', lastName: 'Owner', address: '1 Test Street', city: 'Testville', telephone: '1112223334' },
    });
    expect(ownerResponse.status()).toEqual(201);
    const ownerId = (await ownerResponse.json()).id;

    const petTypes = await (await request.get(`${apiUrl}/pettypes`)).json();
    const petResponse = await request.post(`${apiUrl}/owners/${ownerId}/pets`, {
      data: { name: 'Fixture Pet', birthDate: '2020-01-01', type: petTypes[0] },
    });
    expect(petResponse.status()).toEqual(201);
    const petId = (await petResponse.json()).id;

    const visitResponse = await request.post(`${apiUrl}/owners/${ownerId}/pets/${petId}/visits`, {
      data: { date: '2024-01-01', description: 'Fixture visit' },
    });
    expect(visitResponse.status()).toEqual(201);

    await use({ id: ownerId, petName: 'Fixture Pet', visitDescription: 'Fixture visit' });

    const deleteResponse = await request.delete(`${apiUrl}/owners/${ownerId}`);
    expect(deleteResponse.status()).toEqual(204);
  },
});

test('Test with fixture', async ({ page, ownerWithPetAndVisit }) => {
  await page.goto(`/owners/${ownerWithPetAndVisit.id}`);
  await expect(page.locator('.ownerFullName')).toHaveText('Fixture Owner');

  const petSection = page.locator('app-pet-list', { hasText: ownerWithPetAndVisit.petName });
  const visitRow = petSection.locator('app-visit-list tr', { hasText: ownerWithPetAndVisit.visitDescription });
  await expect(petSection).toHaveCount(1);
  await expect(visitRow).toHaveCount(1);

  const deleteVisitResponse = page.waitForResponse('**/api/visits/*');
  await visitRow.getByRole('button', { name: 'Delete Visit' }).click();
  await deleteVisitResponse;
  await expect(visitRow).toHaveCount(0);
  await expect(petSection).toHaveCount(1);

  const deletePetResponse = page.waitForResponse('**/api/pets/*');
  await petSection.getByRole('button', { name: 'Delete Pet' }).click();
  await deletePetResponse;
  await expect(petSection).toHaveCount(0);
});
