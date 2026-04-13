import { test, expect } from '@playwright/test';

test.describe('Items Page', () => {
  test('should display items heading', async ({ page }) => {
    await page.goto('/items');
    await expect(page.getByRole('heading', { name: 'Items' })).toBeVisible();
  });

  test('should show empty state initially', async ({ page }) => {
    await page.goto('/items');
    await expect(page.getByText('No items yet')).toBeVisible();
  });

  test('should create an item', async ({ page }) => {
    await page.goto('/items');
    await page.fill('input[placeholder="Item title"]', 'Test Item');
    await page.click('button:has-text("Create Item")');
    await expect(page.getByText('Test Item')).toBeVisible();
  });
});
