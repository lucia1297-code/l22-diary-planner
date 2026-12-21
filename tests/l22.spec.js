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

  // Nav button must switch visible sections, not only the label
  await page.locator('nav button[data-view="Planner"]').click();
  await expect(page.locator('#viewName')).toHaveText('Planner');
  await expect(page.locator('.hero')).toBeHidden();
  await expect(page.locator('#tasks').locator('xpath=..')).toBeHidden();
  await expect(page.locator('#week')).toBeVisible();
  await page.locator('nav button[data-view="Daily Tasks"]').click();
  await expect(page.locator('#taskForm')).toBeVisible();
  await expect(page.locator('#week')).toBeHidden();
  await page.locator('nav button[data-view="Dashboard"]').click();
  await expect(page.locator('.hero')).toBeVisible();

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


test('L22 persistence CRUD, cloud status, and responsive widths', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('https://lucia1297-code.github.io/l22-diary-planner/');
  await page.evaluate(() => ['l22tasks','l22events','l22goals','l22journals'].forEach(k => localStorage.removeItem(k)));
  await page.reload();
  await expect(page.locator('#cloudStatus')).toContainText('Local storage mode');

  await page.locator('#taskInput').fill('Persistence probe');
  await page.locator('#taskForm button').click();
  page.once('dialog', d => d.accept('Event persistence probe'));
  await page.locator('#addEvent').click();
  page.once('dialog', d => d.accept('Goal persistence probe'));
  await page.locator('#addGoal').click();
  await page.locator('#journalText').fill('Journal persistence probe');
  await page.locator('#saveJournal').click();
  await page.reload();
  await expect(page.locator('#tasks')).toContainText('Persistence probe');
  await expect(page.locator('#events')).toContainText('Event persistence probe');
  await expect(page.locator('#goals')).toContainText('Goal persistence probe');
  await expect(page.locator('#journalList')).toContainText('Journal persistence probe');

  await page.locator('#tasks [data-delete-task]').click();
  await expect(page.locator('#tasks')).not.toContainText('Persistence probe');
  await page.locator('#events [data-delete-event]').click();
  await expect(page.locator('#events')).not.toContainText('Event persistence probe');
  await page.locator('#goals [data-delete-goal]').click();
  await expect(page.locator('#goals')).not.toContainText('Goal persistence probe');
  await page.locator('#journalList [data-delete-journal]').click();
  await expect(page.locator('#journalList')).not.toContainText('Journal persistence probe');

  for (const width of [320, 375, 520, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const metrics = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
    console.log('Responsive width:', width, metrics);
    expect(metrics.document, 'horizontal overflow at width ' + width).toBeLessThanOrEqual(metrics.viewport + 1);
  }
  await page.locator('#sync').click();
  await expect(page.locator('#cloudStatus')).toContainText('Sign in to sync');
  expect(errors).toEqual([]);
});


test('L22 secondary controls and goal completion', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('https://lucia1297-code.github.io/l22-diary-planner/');
  await page.evaluate(() => ['l22tasks','l22events','l22goals','l22journals'].forEach(k => localStorage.removeItem(k)));
  await page.reload();

  const initialTitle = await page.title();
  await page.locator('#brandSwitch').click();
  await expect(page).toHaveTitle(/ASX/);
  await page.locator('#brandSwitch').click();
  await expect(page).toHaveTitle(initialTitle);

  await page.locator('#lang').click();
  await expect(page.locator('#lang')).toHaveText('English');
  await page.locator('#lang').click();
  await expect(page.locator('#lang')).toHaveText('한국어');

  page.once('dialog', d => d.accept('Goal completion QA'));
  await page.locator('#addGoal').click();
  await expect(page.locator('#goals')).toContainText('Goal completion QA');
  await page.locator('#goals input[type=checkbox]').check();
  await expect(page.locator('#goals input[type=checkbox]')).toBeChecked();

  await page.locator('#focusAdd').click();
  await expect(page.locator('#taskInput')).toBeFocused();
  await page.locator('#sync').click();
  await expect(page.locator('#cloudStatus')).toContainText('Sign in to sync');
  expect(errors).toEqual([]);
});
