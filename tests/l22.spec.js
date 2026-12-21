const { test, expect } = require('@playwright/test');

test('L22 interactions and mobile layout', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('https://lucia1297-code.github.io/l22-diary-planner/');
  await expect(page).toHaveTitle('L22 Diary Planner');

  // Task add and checkbox toggle
  await page.locator('#taskInput').fill('PW test task');
  await page.locator('#taskForm button').click();
  await expect(page.locator('#tasks')).toContainText('PW test task');
  await page.locator('#tasks input[type=checkbox]').last().check();
  await expect(page.locator('#doneMetric')).toContainText('1 / 1');

  // Event and Goal prompts
  page.once('dialog', d => d.accept('PW test event'));
  await page.locator('#addEvent').click();
  await expect(page.locator('#events')).toContainText('PW test event');

  page.once('dialog', d => d.accept('PW test goal'));
  await page.locator('#addGoal').click();
  await expect(page.locator('#goals')).toContainText('PW test goal');

  // Journal save
  await page.locator('#journalText').fill('PW test journal');
  await page.locator('#saveJournal').click();
  await expect(page.locator('#journalList')).toContainText('PW test journal');

  // Nav button
  await page.locator('nav button[data-view="Planner"]').click();
  await expect(page.locator('#viewName')).toHaveText('Planner');

  // Mobile horizontal overflow check
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth
  }));
  console.log('Mobile width metrics:', dimensions);
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
  expect(errors).toEqual([]);
});
