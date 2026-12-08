import { test, expect } from '@playwright/test';

test('M0 smoke test: renders Vietnamese title and cell navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Vi khuẩn 3D từ bản vẽ');

  await page.getByRole('link', { name: 'Tế bào động vật' }).click();
  await expect(page).toHaveURL(/#dong-vat$/);
  await expect(page.locator('h1')).toContainText('Tế bào động vật 3D từ bản vẽ');
});
