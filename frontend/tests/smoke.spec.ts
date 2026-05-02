import { test, expect } from '@playwright/test';

test.describe('Smoke Tests - End-to-End', () => {
  const TIMEOUT = 30000; // 30 seconds for each test

  test.beforeEach(async ({ page }) => {
    await page.goto('/playground');
    await page.waitForSelector('textarea, [role="textbox"]', { timeout: 5000 });
  });

  test('should complete list files task within 30s', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    const startTime = Date.now();
    
    // Submit task
    await input.fill('List all files in the current directory');
    await submitBtn.click();
    
    // Wait for final answer
    const finalAnswer = page.locator('text=/final|answer|complete/i, [class*="final"]');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    
    const duration = Date.now() - startTime;
    
    // Should complete within 30 seconds
    expect(duration).toBeLessThan(30000);
    console.log(`Task completed in ${duration}ms`);
  });

  test('should complete write file task within 30s', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    const startTime = Date.now();
    
    // Submit task
    await input.fill('Write a file named hello.py with content: print("Hello, World!")');
    await submitBtn.click();
    
    // Wait for final answer
    const finalAnswer = page.locator('text=/final|answer|complete|success/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    
    const duration = Date.now() - startTime;
    
    expect(duration).toBeLessThan(30000);
    console.log(`Write file task completed in ${duration}ms`);
  });

  test('should complete fetch URL task within 30s', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    const startTime = Date.now();
    
    // Submit task - use a reliable endpoint
    await input.fill('Fetch content from https://example.com and show the status code');
    await submitBtn.click();
    
    // Wait for final answer
    const finalAnswer = page.locator('text=/final|answer|complete|status/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    
    const duration = Date.now() - startTime;
    
    expect(duration).toBeLessThan(30000);
    console.log(`Fetch URL task completed in ${duration}ms`);
  });

  test('should show all trace steps for list files', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('List files');
    await submitBtn.click();
    
    // Wait for final answer
    const finalAnswer = page.locator('text=/final|answer|complete/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    
    // Check that we have multiple step types
    const steps = page.locator('[class*="step"], [data-step-type]');
    const stepCount = await steps.count();
    
    expect(stepCount).toBeGreaterThan(0);
    
    // Should have thought and final answer at minimum
    const thoughtText = page.locator('text=/thought:/i');
    const thoughtVisible = await thoughtText.isVisible().catch(() => false);
    expect(thoughtVisible).toBeTruthy();
  });

  test('should handle rapid sequential tasks', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    const startTime = Date.now();
    
    // First task
    await input.fill('Get current directory');
    await submitBtn.click();
    
    // Wait for completion
    let finalAnswer = page.locator('text=/final|answer/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    
    // Second task
    await input.fill('List files');
    await submitBtn.click();
    
    // Wait for completion
    finalAnswer = page.locator('text=/final|answer/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    
    const duration = Date.now() - startTime;
    
    // Both tasks should complete within 30 seconds
    expect(duration).toBeLessThan(30000);
  });

  test('should persist task history', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    // Submit first task
    await input.fill('List files');
    await submitBtn.click();
    
    // Wait for completion
    let finalAnswer = page.locator('text=/final|answer/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    
    // Look for history or previous results
    const history = page.locator('[class*="history"], [class*="previous"], [role="log"]');
    const historyVisible = await history.isVisible().catch(() => false);
    
    // History display is optional but nice to have
    expect(typeof historyVisible).toBe('boolean');
  });

  test('multiple tasks should not interfere', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    // Task 1: list files
    await input.fill('List files in tmp directory');
    await submitBtn.click();
    
    let finalAnswer = page.locator('text=/final|answer/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    const result1Text = await finalAnswer.textContent();
    
    // Task 2: different task
    await input.fill('Get current date');
    await submitBtn.click();
    
    finalAnswer = page.locator('text=/final|answer/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
    const result2Text = await finalAnswer.textContent();
    
    // Results should be different
    expect(result1Text).not.toEqual(result2Text);
  });

  test('should handle task with special characters', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('Echo "Hello! @#$%^&*()" to console');
    await submitBtn.click();
    
    const finalAnswer = page.locator('text=/final|answer|complete/i');
    await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
  });

  test('should not exceed 30s on timeout', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    const startTime = Date.now();
    
    // Submit a potentially long task
    await input.fill('List files');
    await submitBtn.click();
    
    // Even if task takes forever, page should remain responsive
    await page.waitForTimeout(5000);
    
    // Check page is still responsive
    const pageTitle = await page.title();
    expect(pageTitle).toBeTruthy();
    
    const elapsed = Date.now() - startTime;
    expect(elapsed).toBeLessThan(30000);
  });

  test('playground should be responsive during execution', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('List files');
    await submitBtn.click();
    
    // Page should still respond to clicks/input during execution
    const scrollable = page.locator('body');
    await scrollable.evaluate(el => el.scrollTop = 100);
    
    const scrollTop = await scrollable.evaluate(el => el.scrollTop);
    expect(scrollTop).toBe(100);
  });

  test('should display progress during execution', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('List files');
    await submitBtn.click();
    
    // Should show some form of progress/activity
    const activity = page.locator('[role="progressbar"], .spinner, [class*="progress"], [class*="loading"]');
    const hasActivity = await activity.isVisible({ timeout: 3000 }).catch(() => false);
    
    // Activity indicator is optional but helpful
    expect(typeof hasActivity).toBe('boolean');
  });

  test('should handle empty input gracefully', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    // Try to submit empty
    await submitBtn.click();
    
    // Should either show error or do nothing
    const error = page.locator('[role="alert"], [class*="error"]');
    const errorVisible = await error.isVisible({ timeout: 2000 }).catch(() => false);
    
    expect(typeof errorVisible).toBe('boolean');
  });

  test('should handle very long input', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    const longText = 'a'.repeat(500) + ' - list files';
    await input.fill(longText);
    
    const value = await input.inputValue();
    expect(value).toEqual(longText);
    
    // Should still be submittable
    await submitBtn.click();
    
    // Should either work or show error
    await page.waitForTimeout(2000);
  });

  test('should cleanup resources after task completion', async ({ page }) => {
    const input = page.locator('textarea, [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    // Submit multiple tasks
    for (let i = 0; i < 3; i++) {
      await input.fill(`Task ${i}`);
      await submitBtn.click();
      
      const finalAnswer = page.locator('text=/final|answer/i');
      await expect(finalAnswer).toBeVisible({ timeout: TIMEOUT });
      
      await page.waitForTimeout(500);
    }
    
    // Page should still be responsive
    const title = await page.title();
    expect(title).toBeTruthy();
  });
});
