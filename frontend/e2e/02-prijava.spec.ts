import { expect, test } from '@playwright/test';
import { DEMO_EMAIL, prijava } from './pomocniki.ts';

// US-01: prijava z demo računom, seja preživi osvežitev, po odjavi zaščitene strani niso dostopne.
test('raziskovalec se prijavi, seja ostane po osvežitvi, po odjavi je dostop zaprt', async ({ page }) => {
  await page.goto('/eksperimenti');
  await expect(page.getByText('Za pregled eksperimentov se prijavi.')).toBeVisible();

  await prijava(page);
  const nav = page.getByRole('navigation', { name: 'Glavni meni' });
  await expect(nav.getByRole('link', { name: 'Eksperimenti' })).toBeVisible();
  await expect(page.locator('.header__auth')).toContainText('raziskovalec');   // GET /api/me je ustvaril uporabnika

  await page.reload();
  await expect(page.locator('.header__ime')).toHaveText(DEMO_EMAIL);
  await nav.getByRole('link', { name: 'Eksperimenti' }).click();
  await expect(page.getByRole('heading', { name: 'Eksperimenti' })).toBeVisible();
  await expect(page.getByText('Za pregled eksperimentov se prijavi.')).toBeHidden();

  await page.getByRole('button', { name: 'Odjava' }).click();
  await expect(page.getByRole('button', { name: 'Prijava' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Eksperimenti' })).toBeHidden();
  await expect(page.getByText('Za pregled eksperimentov se prijavi.')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Prijava' })).toBeVisible();
});
