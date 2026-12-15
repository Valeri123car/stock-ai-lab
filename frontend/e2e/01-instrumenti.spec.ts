import { expect, test } from '@playwright/test';

// US-16: obiskovalec brez prijave poišče instrument, odpre graf cene in zamenja obdobje.
test('obiskovalec poišče instrument in na grafu zamenja obdobje', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.stock-list__count')).toHaveText(/^6 instrumentov/);

  await page.getByPlaceholder('Išči po imenu ali tickerju …').fill('gama');
  await expect(page.locator('.stock-list__table tbody tr')).toHaveCount(1);
  await page.getByRole('link', { name: 'Gama Tehnologije d.d.' }).click();

  await expect(page).toHaveURL(/\/stocks\/\d+$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gama Tehnologije d.d.');
  await expect(page.locator('.stock-detail__ticker')).toHaveText('GAMA');
  await expect(page.getByRole('button', { name: '1 leto' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.stock-detail__graf canvas').first()).toBeVisible();

  // GAMA v sintetičnih podatkih raste za 25 % na leto, zato je sprememba v 5 letih pozitivna
  await page.getByRole('button', { name: '5 let' }).click();
  await expect(page.getByRole('button', { name: '5 let' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.stock-detail__change')).toHaveClass(/up/);
  await expect(page.locator('.stock-detail__graf canvas').first()).toBeVisible();

  await page.getByRole('link', { name: '← Nazaj na seznam' }).click();
  await expect(page.locator('.stock-list__table tbody tr')).toHaveCount(6);
});
