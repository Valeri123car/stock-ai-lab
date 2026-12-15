import { expect, test } from '@playwright/test';
import { prijava, shraniKljuc, ustvariEksperiment } from './pomocniki.ts';

// US-03, US-04 in spec 003: eksperiment se shrani s statusom "čaka na zagon" in je po osvežitvi na seznamu.
test('raziskovalec ustvari eksperiment in ga po osvežitvi najde med svojimi eksperimenti', async ({ page }) => {
  await prijava(page);
  await shraniKljuc(page);

  const id = await ustvariEksperiment(page, ['ALFA', 'BETA']);
  await expect(page.getByRole('heading', { name: `Eksperiment #${id}` })).toBeVisible();
  await expect(page.locator('.exp__actions .exp__status')).toHaveText('čaka na zagon');
  await expect(page.getByRole('button', { name: 'Zaženi eksperiment' })).toBeEnabled();
  await expect(page.getByRole('heading', { name: 'Instrumenti (2)' })).toBeVisible();

  await page.getByRole('navigation', { name: 'Glavni meni' }).getByRole('link', { name: 'Eksperimenti' }).click();
  await page.reload();
  const vrstica = page.locator('.eksperimenti__vrstica', { has: page.getByRole('link', { name: `#${id}` }) });
  await expect(vrstica).toContainText('2 instrumentov');
  await expect(vrstica).toContainText('čaka na zagon');

  await vrstica.getByRole('link', { name: `#${id}` }).click();
  await expect(page).toHaveURL(new RegExp(`/eksperimenti/${id}$`));
  await expect(page.locator('.exp__chips')).toContainText('ALFA');
  await expect(page.locator('.exp__chips')).toContainText('BETA');
});
