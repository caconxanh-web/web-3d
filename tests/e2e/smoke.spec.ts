import { test, expect } from '@playwright/test';

test('5-Tab KHTN Digital Portal: Knowledge Hub, Lab 3D + Simulations, AI Detective, Games, STEM QR', async ({
  page,
}) => {
  await page.goto('/');

  // Tab 1: Trạm Tri Thức (4 Khối × 4 Mạch)
  await expect(page.locator('h1')).toContainText('Trạm Tri Thức');
  await expect(page.locator('#curriculumGrid .curriculum-card')).toHaveCount(5);

  // Switch filter to "Tất cả 4 khối" -> 17 curriculum entries across Grades 6-9
  await page.getByRole('button', { name: 'Tất cả 4 khối' }).click();
  await expect(page.locator('#curriculumGrid .curriculum-card')).toHaveCount(17);

  const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });

  // Tab 2: Phòng Lab 3D & Thí nghiệm Mô phỏng (Lớp 6, 8 & 9)
  await nav.getByRole('link', { name: /Lab 3D/ }).click();
  await expect(page).toHaveURL(/#lab-3d$/);
  await expect(page.locator('.cell-card')).toHaveCount(4);
  await expect(page.locator('#moldReadout')).toContainText('%');
  await expect(page.locator('#yeastBalloon')).toContainText('ml CO₂');
  await expect(page.locator('#phReadout')).toContainText('Trung tính');
  await expect(page.locator('#ohmReadout')).toContainText('Định luật Ohm');
  await expect(page.locator('#calcResult')).toContainText('5.000');

  // Open 3D Mushroom model (#nam-dam)
  await page.locator('a[href="#nam-dam"]').first().click();
  await expect(page).toHaveURL(/#nam-dam$/);
  await expect(page.locator('#stage canvas')).toBeVisible();
  await expect(page.locator('#chips button')).toHaveCount(5);
  await page.locator('#chips button[data-key="phien_nam"]').click();
  await expect(page.locator('#info h2')).toHaveText('Phiến nấm (chứa bào tử)');

  // Tab 3: Xưởng Dạy AI & Thám tử Bắt lỗi AI
  await nav.getByRole('link', { name: /Bắt Lỗi AI/ }).click();
  await expect(page).toHaveURL(/#ai-detective$/);
  await page.locator('#bRunTrap').click();
  await expect(page.locator('#trapResult')).toContainText('Nấm ăn thông dụng');

  // Tab 4: Đấu Trường Trò Chơi (Canvas 2D Đua Vịt, UFO Bắt Cóc, Vòng quay kép, Trắc nghiệm Live)
  await nav.getByRole('link', { name: /Đấu Trường Game/ }).click();
  await expect(page).toHaveURL(/#tro-choi$/);
  await expect(page.locator('#duck-race-canvas')).toBeVisible();
  await page.locator('#bTabUfo').click();
  await expect(page.locator('#ufo-abduct-canvas')).toBeVisible();
  await page.locator('#bTabWheel').click();
  await page.locator('#bSpinWheel').click();
  await expect(page.locator('#wheelResult')).toContainText('Thử thách:');
  await page.locator('#bTabBattle').click();
  await page.locator('.battle-opt-btn').first().click();
  await expect(page.locator('#battleFeedback')).not.toHaveText('');

  // Tab 5: Triển Lãm STEM & Mã QR
  await nav.getByRole('link', { name: /Triển Lãm QR/ }).click();
  await expect(page).toHaveURL(/#trien-lam$/);
  await expect(page.locator('#stemGallery .stem-card')).toHaveCount(2);
});
