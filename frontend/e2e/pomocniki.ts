import { expect, type Page } from '@playwright/test';

/** Javni demo račun (ADR 0011), s katerim je obrazec za prijavo predizpolnjen. */
export const DEMO_EMAIL = 'test123@example.com';

/** Ključ, ki ga lažni OpenRouter sprejme; zadnji 4 znaki se prikažejo v nastavitvah. */
export const VELJAVEN_KLJUC = 'sk-or-v1-e2e-veljaven-abcd';

/** Prijava z demo računom prek obrazca v glavi. */
export async function prijava(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Prijava' }).click();
  await page.locator('.prijava__obrazec').getByRole('button', { name: 'Prijava' }).click();
  await expect(page.locator('.header__ime')).toHaveText(DEMO_EMAIL);
}

/** V nastavitvah shrani (ali zamenja) OpenRouter ključ. */
export async function shraniKljuc(page: Page, kljuc = VELJAVEN_KLJUC) {
  await page.getByRole('navigation').getByRole('link', { name: 'Nastavitve' }).click();
  await page.getByPlaceholder('sk-or-v1-…').fill(kljuc);
  await page.locator('.settings__form button[type="submit"]').click();
  await expect(page.getByText('Ključ je preverjen in shranjen.')).toBeVisible();
}

/** Ustvari eksperiment z danimi tickerji in prvim modelom; vrne njegov id. */
export async function ustvariEksperiment(page: Page, tickerji: string[]): Promise<number> {
  await page.getByRole('navigation').getByRole('link', { name: 'Nov eksperiment' }).click();
  await expect(page.getByRole('heading', { name: 'Nov eksperiment' })).toBeVisible();

  const iskanje = page.locator('.exp__search input');
  for (const ticker of tickerji) {
    await iskanje.fill(ticker);
    await page.locator('.exp__results').getByRole('button', { name: new RegExp(`^${ticker} `) }).click();
    await expect(page.locator('.exp__chips')).toContainText(ticker);
  }

  await page.locator('.exp__model input[type="checkbox"]').first().check();
  await page.getByRole('button', { name: 'Ustvari eksperiment' }).click();

  await expect(page).toHaveURL(/\/eksperimenti\/\d+$/);
  return Number(page.url().split('/').pop());
}
