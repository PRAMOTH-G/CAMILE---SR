import { test, expect } from '@playwright/test';

test.describe('Camille AI Concierge – E2E', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('page loads with floating button', async ({ page }) => {
    const btn = page.getByRole('button', { name: /open camille/i });
    await expect(btn).toBeVisible();
  });

  test('opens chat panel on button click', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await expect(page.getByRole('complementary', { name: /camille/i })).toBeVisible();
    await expect(page.getByText('Camille')).toBeVisible();
  });

  test('shows welcome message and quick actions', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await expect(page.getByText(/I'm Camille/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Find My Bra Size/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Track My Order/i })).toBeVisible();
  });

  test('sends a text message', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    const input = page.getByPlaceholder(/Type your message/i);
    await input.fill('Hello Camille');
    await page.getByRole('button', { name: /send message/i }).click();
    await expect(page.getByText('Hello Camille')).toBeVisible();
  });

  test('Enter key sends message', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    const input = page.getByPlaceholder(/Type your message/i);
    await input.fill('What bras do you have?');
    await input.press('Enter');
    await expect(page.getByText('What bras do you have?')).toBeVisible();
  });

  test('opens fit questionnaire from quick action', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await page.getByRole('button', { name: /Find My Bra Size/i }).click();
    await expect(page.getByText(/Find Your Perfect Fit/i)).toBeVisible();
    await expect(page.getByText(/privacy/i)).toBeVisible();
  });

  test('navigates through fit questionnaire', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await page.getByRole('button', { name: /Find My Bra Size/i }).click();
    await page.getByRole('button', { name: /I Understand/i }).click();
    await expect(page.getByText(/Your Measurements/i)).toBeVisible();
  });

  test('opens order tracker from quick action', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await page.getByRole('button', { name: /Track My Order/i }).click();
    await expect(page.getByText(/Track Your Order/i)).toBeVisible();
    await expect(page.getByPlaceholder(/SR2024/i)).toBeVisible();
  });

  test('opens return workflow', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await page.getByRole('button', { name: /Returns/i }).click();
    await expect(page.getByText(/Return Request/i)).toBeVisible();
  });

  test('opens support form', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await page.getByRole('button', { name: /Talk to Support/i }).click();
    await expect(page.getByText(/Contact Support/i)).toBeVisible();
  });

  test('closes chat panel', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await page.getByRole('button', { name: /close assistant/i }).click();
    await expect(page.getByRole('complementary', { name: /camille/i })).not.toBeVisible();
  });

  test('resets conversation', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    const input = page.getByPlaceholder(/Type your message/i);
    await input.fill('Test message');
    await input.press('Enter');
    await page.getByRole('button', { name: /reset conversation/i }).click();
    await expect(page.getByText('Test message')).not.toBeVisible();
  });

  test('order lookup with valid ID returns result', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await page.getByRole('button', { name: /Track My Order/i }).click();
    await page.getByPlaceholder(/SR2024/i).fill('SR2024110001');
    await page.getByRole('button', { name: /Track Order/i }).click();
    await expect(page.getByText('SR2024110001')).toBeVisible({ timeout: 5000 });
  });

  test('mobile layout fills full screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: /open camille/i }).click();
    const panel = page.getByRole('complementary', { name: /camille/i });
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(390);
  });

  test('dev mode banner is visible', async ({ page }) => {
    await page.getByRole('button', { name: /open camille/i }).click();
    await expect(page.getByText(/Development Mode/i)).toBeVisible();
  });
});
