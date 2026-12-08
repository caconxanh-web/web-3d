import path from 'node:path';
import { test, expect } from '@playwright/test';

test('M3/M4/M5: quiz, PNG export, mocked streaming AI chat, and mocked drawing-to-3D', async ({
  page,
}) => {
  // Mock /api/ask with SSE streaming
  await page.route('**/api/ask', async (route) => {
    const body = [
      'data: {"text":"Roi của vi khuẩn quay như chân vịt "}\n\n',
      'data: {"text":"giúp tế bào di chuyển trong môi trường lỏng."}\n\n',
      'data: [DONE]\n\n',
    ].join('');
    await route.fulfill({
      status: 200,
      contentType: 'text/event-stream; charset=utf-8',
      body,
    });
  });

  // Mock /api/analyze-drawing with valid DrawingResult JSON
  await page.route('**/api/analyze-drawing', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify({
        loai: 'vi_khuan',
        hinh_dang: 'que',
        huong: 0,
        bo_phan: [
          {
            key: 'thanh',
            vi_tri: { x: 0.5, y: 0.5 },
            kich_thuoc: 0.8,
            hs_ghi: 'Giữ hình dạng ổn định',
            chu_thich_dung: true,
          },
          {
            key: 'nhan',
            vi_tri: { x: 0.6, y: 0.5 },
            kich_thuoc: 0.35,
            hs_ghi: 'Vùng nhân chứa ADN',
            chu_thich_dung: true,
          },
          {
            key: 'roi',
            vi_tri: { x: 0.9, y: 0.6 },
            kich_thuoc: 0.4,
            hs_ghi: 'Giúp di chuyển',
            chu_thich_dung: true,
          },
        ],
        thieu: ['mang', 'tbc'],
        sai: [],
        tot: ['Vẽ rõ hình que và roi vi khuẩn.', 'Chú thích vùng nhân chính xác.'],
        gop_y: ['Em hãy bổ sung thêm màng sinh chất và tế bào chất.'],
      }),
    });
  });

  await page.goto('/#vi-khuan');
  await expect(page.locator('#stage canvas')).toBeVisible();

  // 1. Quiz: answer 3 questions
  await page.locator('#tab-quiz').click();
  await expect(page.locator('#qText')).not.toHaveText('');
  for (let i = 0; i < 3; i++) {
    await page.locator('#chips button').first().click();
    await expect(page.locator('#qRes')).not.toHaveText('');
    if (i < 2) {
      await page.locator('#qNext').click();
    }
  }
  await expect(page.locator('#qScore')).toContainText('/3');

  // 2. PNG download
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#dlPng').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('vi-khuan-3d.png');

  // 3. Streaming AI Q&A
  await page.locator('#tab-ask').click();
  await page.locator('#askInput').fill('Roi giúp vi khuẩn bơi như thế nào?');
  await page.locator('#bAsk').click();
  await expect(page.locator('#askAns')).toContainText('chân vịt');

  // 4. Drawing-to-3D + Confirmation Step
  await page.locator('#tab-draw').click();
  const samplePath = path.resolve(process.cwd(), 'samples/vi-khuan-hs-01.jpg');
  await page.locator('#drawFile').setInputFiles(samplePath);
  await expect(page.locator('#drawConfirm')).toBeVisible();
  await page.locator('#bBuildFromDrawing').click();
  await expect(page.locator('#drawStatus')).toContainText('Đã dựng mô hình 3D với 3/11');
  await expect(page.locator('#drawFeedback')).toContainText('Vẽ rõ hình que');
});
