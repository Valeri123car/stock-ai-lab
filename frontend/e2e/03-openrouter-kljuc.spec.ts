import { expect, test } from '@playwright/test';
import { prijava, shraniKljuc } from './pomocniki.ts';

// US-02: neveljaven ključ je zavrnjen, veljaven se shrani (vidni samo zadnji 4 znaki), brez ključa zagon ni mogoč.
test('raziskovalec shrani in izbriše OpenRouter ključ, brez ključa ne more ustvariti eksperimenta', async ({ page }) => {
  await prijava(page);
  const nav = page.getByRole('navigation', { name: 'Glavni meni' });

  await nav.getByRole('link', { name: 'Nastavitve' }).click();
  await page.getByPlaceholder('sk-or-v1-…').fill('sk-or-v1-neveljaven-0000');
  await page.locator('.settings__form button[type="submit"]').click();
  await expect(page.locator('.settings__error')).toHaveText('OpenRouter ključa ni sprejel');

  await shraniKljuc(page);
  await expect(page.getByText('••••abcd')).toBeVisible();

  await page.reload();
  await expect(page.getByText('••••abcd')).toBeVisible();   // ključ je v bazi, ne samo v stanju strani

  await page.getByRole('button', { name: 'Izbriši' }).click();
  await expect(page.getByText('Ključ je izbrisan.')).toBeVisible();
  await expect(page.locator('.settings__none')).toHaveText('ni shranjen');

  await nav.getByRole('link', { name: 'Nov eksperiment' }).click();
  await expect(page.locator('.exp__warning')).toContainText('Za zagon eksperimenta potrebuješ OpenRouter ključ.');
  await expect(page.getByRole('button', { name: 'Ustvari eksperiment' })).toBeDisabled();
  await page.locator('.exp__warning').getByRole('link', { name: 'Shrani ga v nastavitvah.' }).click();
  await expect(page.getByRole('heading', { name: 'Nastavitve' })).toBeVisible();
});
