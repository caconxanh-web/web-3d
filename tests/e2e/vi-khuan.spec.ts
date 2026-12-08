import { test, expect } from '@playwright/test';

const BACTERIA_PARTS = [
  { key: 'vo', name: 'Vỏ nhầy' },
  { key: 'thanh', name: 'Thành tế bào' },
  { key: 'mang', name: 'Màng sinh chất' },
  { key: 'tbc', name: 'Tế bào chất' },
  { key: 'nhan', name: 'Vùng nhân (chất nhân)' },
  { key: 'plasmid', name: 'Plasmid' },
  { key: 'ribosome', name: 'Ribosome' },
  { key: 'hat', name: 'Hạt dự trữ' },
  { key: 'trunggian', name: 'Thể trung gian' },
  { key: 'roi', name: 'Roi (tiên mao)' },
  { key: 'long', name: 'Lông (lông mao)' },
] as const;

test('M1: renders 3D bacterium, selects all 11 parts, and toggles controls', async ({ page }) => {
  await page.goto('/#vi-khuan');

  // Canvas & stage loaded
  await expect(page.locator('#stage canvas')).toBeVisible();
  await expect(page.locator('#msg')).toHaveText('');

  // All 11 part chips and 11 3D labels exist
  await expect(page.locator('#chips button')).toHaveCount(11);
  await expect(page.locator('#labels .lb')).toHaveCount(11);

  // Click through all 11 parts and verify info panel updates
  for (const part of BACTERIA_PARTS) {
    await page.locator(`#chips button[data-key="${part.key}"]`).click();
    await expect(page.locator('#info h2')).toHaveText(part.name);
    await expect(page.locator(`#chips button[data-key="${part.key}"]`)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator(`#labels .lb[data-key="${part.key}"]`)).toHaveClass(/\bon\b/);
  }

  // Click a 3D projected label directly
  await page.locator('#labels .lb[data-key="roi"]').click();
  await expect(page.locator('#info h2')).toHaveText('Roi (tiên mao)');

  // Toggle Cutaway
  const cutBtn = page.locator('#bCut');
  await expect(cutBtn).toHaveAttribute('aria-pressed', 'true');
  await cutBtn.click();
  await expect(cutBtn).toHaveAttribute('aria-pressed', 'false');
  await cutBtn.click();
  await expect(cutBtn).toHaveAttribute('aria-pressed', 'true');

  // Toggle Labels
  const labBtn = page.locator('#bLab');
  await expect(labBtn).toHaveAttribute('aria-pressed', 'true');
  await labBtn.click();
  await expect(labBtn).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#labels .lb[data-key="roi"]')).toBeHidden();
  await labBtn.click();
  await expect(labBtn).toHaveAttribute('aria-pressed', 'true');

  // Toggle Auto-rotate & Reset View
  const rotBtn = page.locator('#bRot');
  await rotBtn.click();
  await expect(rotBtn).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#bReset').click();
});
