import { test, expect, Page } from '@playwright/test';

function formatDate(date: Date, separator: string): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return [year, month, day].join(separator);
}

async function selectDateInCalendar(page: Page, date: Date) {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');

  await page.getByLabel('Open calendar').click();
  await page.locator('.mat-calendar-period-button').click();

  // The year view shows a range of years, so page through it until the year is visible
  const yearButton = page.getByRole('button', { name: year, exact: true });
  const firstYearShown = Number(await page.locator('mat-multi-year-view button').first().innerText());
  const pageButton = date.getFullYear() < firstYearShown ? 'Previous 24 years' : 'Next 24 years';
  while (!(await yearButton.isVisible())) {
    await page.getByRole('button', { name: pageButton }).click();
  }
  await yearButton.click();
  await page.getByRole('button', { name: `${month} ${year}` }).click();
  await page.getByRole('button', { name: formatDate(date, '/') }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Owners' }).click();
  await page.getByRole('link', { name: 'Search' }).click();
  await expect(page.getByRole('heading')).toHaveText('Owners');
});

test('Select the desired date in the calendar', async ({ page }) => {
  await page.getByRole('link', { name: 'Harold Davis' }).click();
  await page.getByRole('button', { name: 'Add New Pet' }).click();

  await page.locator('#name').fill('Tom');
  // The icon changes from "X" to "V" when the field becomes valid
  await expect(page.locator('#name + span')).toHaveClass(/glyphicon-ok/);

  await selectDateInCalendar(page, new Date(2014, 4, 2));
  await expect(page.locator('input[name="birthDate"]')).toHaveValue('2014/05/02');

  await page.locator('#type').selectOption('dog');
  await page.getByRole('button', { name: 'Save Pet' }).click();

  const petTomSection = page.locator('app-pet-list', { hasText: 'Tom' });
  await expect(petTomSection.locator('dd').nth(0)).toHaveText('Tom');
  await expect(petTomSection.locator('dd').nth(1)).toHaveText('2014-05-02');
  await expect(petTomSection.locator('dd').nth(2)).toHaveText('dog');

  const deletePetResponse = page.waitForResponse('**/api/pets/*');
  await petTomSection.getByRole('button', { name: 'Delete Pet' }).click();
  await deletePetResponse;
  await expect(petTomSection).toHaveCount(0);
});

test('Select the dates of visits and validate dates order', async ({ page }) => {
  await page.getByRole('link', { name: 'Jean Coleman' }).click();
  const petSamanthaSection = page.locator('app-pet-list', { hasText: 'Samantha' });
  await petSamanthaSection.getByRole('button', { name: 'Add Visit' }).click();

  await expect(page.getByRole('heading')).toHaveText('New Visit');
  await expect(page.locator('app-visit-add tr').nth(1).locator('td').nth(0)).toHaveText('Samantha');
  await expect(page.locator('app-visit-add tr').nth(1).locator('td').nth(3)).toHaveText('Jean Coleman');

  const today = new Date();
  await selectDateInCalendar(page, today);
  await expect(page.locator('input[name="date"]')).toHaveValue(formatDate(today, '/'));
  await page.locator('#description').fill('dermatologists visit');
  await page.getByRole('button', { name: 'Add Visit' }).click();

  await expect(petSamanthaSection.locator('app-visit-list tr').nth(1).locator('td').first()).toHaveText(formatDate(today, '-'));

  await petSamanthaSection.getByRole('button', { name: 'Add Visit' }).click();
  const fortyFiveDaysAgo = new Date();
  fortyFiveDaysAgo.setDate(today.getDate() - 45);
  await selectDateInCalendar(page, fortyFiveDaysAgo);
  await page.locator('#description').fill('massage therapy');
  await page.getByRole('button', { name: 'Add Visit' }).click();

  const visitDates = petSamanthaSection.locator('app-visit-list tr td:first-child');
  await expect(visitDates.nth(1)).toHaveText(formatDate(fortyFiveDaysAgo, '-'));
  const dateAbove = new Date(await visitDates.nth(0).innerText());
  const newVisitDate = new Date(await visitDates.nth(1).innerText());
  const dateBelow = new Date(await visitDates.nth(2).innerText());
  expect(dateAbove > newVisitDate).toBeTruthy();
  expect(newVisitDate > dateBelow).toBeTruthy();

  for (const description of ['dermatologists visit', 'massage therapy']) {
    const visitRow = petSamanthaSection.locator('app-visit-list tr', { hasText: description });
    const deleteVisitResponse = page.waitForResponse('**/api/visits/*');
    await visitRow.getByRole('button', { name: 'Delete Visit' }).click();
    await deleteVisitResponse;
    await expect(visitRow).toHaveCount(0);
  }
});
