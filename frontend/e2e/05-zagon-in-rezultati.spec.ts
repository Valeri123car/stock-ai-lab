import { expect, test } from '@playwright/test';
import { prijava, shraniKljuc, ustvariEksperiment } from './pomocniki.ts';

// US-06 do US-09: zagon (model odgovori lažni OpenRouter), rezultati z razkritimi imeni in lestvica modelov.
test('raziskovalec zažene eksperiment, vidi rezultate z razkritimi instrumenti in model na lestvici', async ({ page }) => {
  await prijava(page);
  await shraniKljuc(page);

  const id = await ustvariEksperiment(page, ['GAMA', 'BETA', 'EPSI']);
  const model = (await page.locator('.exp__table tbody tr td').first().innerText()).replace(/\s*brezplačen$/, '').trim();

  await page.getByRole('button', { name: 'Zaženi eksperiment' }).click();
  await expect(page.locator('.exp__actions .exp__status')).toHaveText('končano', { timeout: 30_000 });

  // odločitve so razkrite s pravimi tickerji in imeni ter utemeljitvami modela
  const odlocitve = page.locator('.exp__decisions').first();
  await expect(odlocitve.locator('tbody tr')).toHaveCount(3);
  await expect(odlocitve).toContainText('Gama Tehnologije d.d.');
  await expect(odlocitve).toContainText('model je videl');
  await expect(odlocitve.locator('.exp__reason').first()).toContainText('E2E:');
  await expect(page.getByRole('heading', { name: 'Rast vrednosti portfeljev' })).toBeVisible();

  await page.reload();
  await expect(page.locator('.exp__actions .exp__status')).toHaveText('končano');
  await expect(page.locator('.exp__decisions').first().locator('tbody tr')).toHaveCount(3);

  await page.getByRole('navigation', { name: 'Glavni meni' }).getByRole('link', { name: 'Modeli' }).click();
  const vrstica = page.locator('.modeli__vrstica', { hasText: model });
  await expect(vrstica).toBeVisible();
  await vrstica.getByRole('button', { name: model }).click();
  await expect(page.getByRole('link', { name: `#${id}` })).toBeVisible();
});
