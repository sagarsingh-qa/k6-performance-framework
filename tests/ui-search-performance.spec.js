import { test } from '@playwright/test';
import { login } from '../K6-UIPerformance/login.helper';

test('Search UI Performance Measurement', async ({ page }, testInfo) => {

  const config = testInfo.project.use;

  console.log(config); // 🔍 debug once

  const baseURL = config.baseURL;
  const username = config.username;
  const password = config.password;

  if (!baseURL) {
    throw new Error('❌ baseURL is undefined. Check playwright.config.js');
  }

  await login(page, baseURL, username, password);

  const searchText = 'K6_Performance_SetUp_CASE_DO_NOT_DELETE';

  let timings = [];

  for (let i = 0; i < 5; i++) {

    const start = Date.now();

    await page.fill('#Input-serach', searchText);
    await page.keyboard.press('Enter');

    await page.waitForResponse(resp =>
      resp.url().includes('AdvancedCaseSearch') && resp.status() === 200
    );

    await page.waitForSelector(`text=${searchText}`);

    const end = Date.now();
    timings.push(end - start);

    await page.fill('#Input-serach', '');
    await page.waitForTimeout(2000);
  }

  const avg = timings.reduce((a, b) => a + b, 0) / timings.length;

  console.log(`Average UI Time: ${avg} ms`);
});