import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('should display welcome message', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Welcome to MyApp')).toBeVisible();
  });

  test('should navigate to items page', async ({ page }) => {
    await page.goto('/');
    await page.click('text=View Items');
    await expect(page).toHaveURL('/items');
  });
});
