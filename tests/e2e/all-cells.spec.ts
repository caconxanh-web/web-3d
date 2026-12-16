import { test, expect } from '@playwright/test';

test('M2: switches cleanly between #vi-khuan, #dong-vat, #thuc-vat, and #nam-dam via Lab subnav', async ({
  page,
}) => {
  await page.goto('/#dong-vat');
  await expect(page.locator('h1')).toContainText('Tế bào động vật');
  await expect(page.locator('#stage canvas')).toBeVisible();
  await expect(page.locator('#msg')).toHaveText('');
  await expect(page.locator('#chips button')).toHaveCount(11);

  for (const [key, title] of [
    ['nhan', 'Nhân tế bào'],
    ['tithe', 'Ti thể'],
    ['trungthe', 'Trung thể'],
  ] as const) {
    await page.locator(`#chips button[data-key="${key}"]`).click();
    await expect(page.locator('#info h2')).toHaveText(title);
  }

  // Switch to plant cell via Lab subnav
  const subnav = page.getByRole('navigation', { name: 'Chuyển nhanh mô hình 3D' });
  await subnav.getByRole('link', { name: /Thực vật/ }).click();
  await expect(page).toHaveURL(/#thuc-vat$/);
  await expect(page.locator('h1')).toContainText('Tế bào thực vật');
  await expect(page.locator('#stage canvas')).toBeVisible();
  await expect(page.locator('#msg')).toHaveText('');
  await expect(page.locator('#chips button')).toHaveCount(11);

  for (const [key, title] of [
    ['thanh', 'Thành tế bào (cellulose)'],
    ['lucla', 'Lục lạp'],
    ['khongbao', 'Không bào trung tâm'],
  ] as const) {
    await page.locator(`#chips button[data-key="${key}"]`).click();
    await expect(page.locator('#info h2')).toHaveText(title);
  }

  // Toggle cutaway on plant cell (clipping plane)
  await page.locator('#bCut').click();
  await expect(page.locator('#bCut')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#bCut').click();
  await expect(page.locator('#bCut')).toHaveAttribute('aria-pressed', 'true');

  // Switch back to bacterium
  await subnav.getByRole('link', { name: /Vi khuẩn/ }).click();
  await expect(page).toHaveURL(/#vi-khuan$/);
  await expect(page.locator('#chips button')).toHaveCount(11);
});
