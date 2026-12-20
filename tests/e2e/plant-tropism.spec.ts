import { test, expect } from '@playwright/test';

test('Plant Tropism 3D 360° Lab: 8 experiments, Knowledge, and 15-question Quiz', async ({
  page,
}) => {
  await page.goto('/#cam-ung-thuc-vat');

  await expect(page.locator('h1')).toContainText('Cảm ứng ở thực vật');
  await expect(page.locator('#tropism-stage canvas')).toBeVisible();
  await expect(page.locator('.tropism-exp-btn')).toHaveCount(8);

  // Switch across a few experiments
  await page.locator('.tropism-exp-btn[data-exp="huong-trong-luc"]').click();
  await expect(page.locator('#tropismRightTitle')).toContainText('Hướng trọng lực');

  await page.locator('.tropism-exp-btn[data-exp="bat-ruoi"]').click();
  await expect(page.locator('#tropismRightTitle')).toContainText('Cây Bắt ruồi');

  await page.locator('.tropism-exp-btn[data-exp="bo-cong-anh"]').click();
  await expect(page.locator('#tropismRightTitle')).toContainText('Hoa Bồ công anh');

  // Switch to Knowledge tab
  await page.locator('#tropism-tab-know').click();
  await expect(page.locator('.tropism-know-grid article')).toHaveCount(4);

  // Switch to Quiz tab (15 questions) & answer 1 question
  await page.locator('#tropism-tab-quiz').click();
  await expect(page.locator('.tropism-q-card')).toHaveCount(15);
  await page.locator('.tropism-q-card').first().locator('.tropism-q-opt').nth(1).click();
  await expect(page.locator('#tropismQuizScore')).toContainText('1 / 15');
});
