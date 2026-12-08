import { test, expect } from '@playwright/test';

test('Homepage and primary navigation bar work across all sections', async ({ page }) => {
  await page.goto('/');

  // Homepage hero and 3 cell cards
  await expect(page.locator('h1')).toContainText('Khám phá Thế giới Tế bào 3D Tương tác');
  await expect(page.locator('.cell-card')).toHaveCount(3);

  // Navigate via top navbar
  const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
  await nav.getByRole('link', { name: 'Thực vật' }).click();
  await expect(page).toHaveURL(/#thuc-vat$/);
  await expect(page.locator('h1')).toContainText('Tế bào thực vật');

  await nav.getByRole('link', { name: 'Động vật' }).click();
  await expect(page).toHaveURL(/#dong-vat$/);
  await expect(page.locator('h1')).toContainText('Tế bào động vật');

  await nav.getByRole('link', { name: 'So sánh' }).click();
  await expect(page).toHaveURL(/#so-sanh$/);
  await expect(page.locator('.compare-table tbody tr')).toHaveCount(7);

  await nav.getByRole('link', { name: 'Trang chủ' }).click();
  await expect(page).toHaveURL(/#trang-chu$/);
});
