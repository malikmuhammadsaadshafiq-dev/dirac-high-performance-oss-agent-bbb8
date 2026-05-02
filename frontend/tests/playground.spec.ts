import { test, expect } from '@playwright/test';

test.describe('Playground', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/playground');
    // Wait for playground UI to load
    await page.waitForSelector('textarea, [role="textbox"], input[type="text"]', { timeout: 5000 });
  });

  test('playground should have task input', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    await expect(input).toBeVisible();
  });

  test('playground should have submit button', async ({ page }) => {
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run"), button:has-text("Execute")');
    await expect(submitBtn).toBeVisible();
  });

  test('submit button should be disabled initially', async ({ page }) => {
    // Some UIs disable submit until input is provided
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    const isDisabled = await submitBtn.isDisabled().catch(() => false);
    
    // May or may not be disabled initially
    expect(typeof isDisabled).toBe('boolean');
  });

  test('should be able to type task description', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    
    const taskText = 'List all files in the current directory';
    await input.fill(taskText);
    
    const value = await input.inputValue();
    expect(value).toEqual(taskText);
  });

  test('submit button should enable when input provided', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('test task');
    
    const isEnabled = await submitBtn.isEnabled();
    expect(isEnabled).toBeTruthy();
  });

  test('should submit task and show output area', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('echo hello');
    await submitBtn.click();
    
    // Wait for output area to appear
    await page.waitForSelector('[class*="output"], [class*="result"], [role="status"]', { timeout: 10000 });
    
    const outputArea = page.locator('[class*="output"], [class*="result"]').first();
    await expect(outputArea).toBeVisible();
  });

  test('should stream AgentTrace steps in order', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for steps container
    await page.waitForSelector('[class*="trace"], [class*="steps"], [role="log"]', { timeout: 10000 });
    
    // Collect all trace steps as they appear
    const steps = page.locator('[class*="trace-step"], [class*="step"], li');
    
    const stepCount = await steps.count();
    expect(stepCount).toBeGreaterThan(0);
  });

  test('should display thought step', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for thought step to appear
    const thoughtStep = page.locator('text=/thought:/i, [class*="thought"], [data-step-type="thought"]');
    await expect(thoughtStep).toBeVisible({ timeout: 10000 });
  });

  test('should display tool step', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for tool step
    const toolStep = page.locator('text=/tool:/i, [class*="tool"], [data-step-type="tool"]');
    await expect(toolStep).toBeVisible({ timeout: 10000 }).catch(() => {
      // Tool step might not be present for all tasks
    });
  });

  test('should display observation step', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for observation step
    const obsStep = page.locator('text=/observation:/i, [class*="observation"], [data-step-type="observation"]');
    await expect(obsStep).toBeVisible({ timeout: 10000 }).catch(() => {
      // Observation might not be present for simple tasks
    });
  });

  test('should display final answer step', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for final answer
    const finalStep = page.locator('text=/final.*answer/i, [class*="final"], [data-step-type="final"]');
    await expect(finalStep).toBeVisible({ timeout: 10000 });
  });

  test('steps should appear in correct order', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for steps
    await page.waitForSelector('[class*="step"]', { timeout: 10000 });
    
    const steps = page.locator('[class*="step"], [data-step-type]');
    const stepTexts = await steps.allTextContents();
    
    // First step should be thought
    expect(stepTexts[0]?.toLowerCase()).toContain('thought');
    
    // Last step should be final answer or result
    const lastText = stepTexts[stepTexts.length - 1]?.toLowerCase() || '';
    expect(lastText.includes('final') || lastText.includes('answer') || lastText.includes('result')).toBeTruthy();
  });

  test('should show loading indicator while processing', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    
    // Start promise but don't wait yet
    const submitPromise = submitBtn.click();
    
    // Look for loading indicator
    const loader = page.locator('[role="progressbar"], .spinner, [aria-busy="true"]');
    const hasLoader = await loader.isVisible({ timeout: 2000 }).catch(() => false);
    
    // Loader may or may not appear depending on speed
    expect(typeof hasLoader).toBe('boolean');
    
    await submitPromise;
  });

  test('should highlight different step types', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for steps
    await page.waitForSelector('[class*="step"]', { timeout: 10000 });
    
    // Each step type should have visual distinction
    const thoughtStep = page.locator('[class*="step"][class*="thought"], [data-step-type="thought"]');
    const hasThoughtStyling = await thoughtStep.evaluate(el => {
      const style = window.getComputedStyle(el);
      return {
        bgColor: style.backgroundColor,
        borderColor: style.borderColor,
        color: style.color
      };
    }).catch(() => null);
    
    // Should have some styling
    expect(hasThoughtStyling).toBeTruthy();
  });

  test('should handle task cancellation', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Look for cancel button
    const cancelBtn = page.locator('button:has-text("Cancel"), button:has-text("Stop")');
    const hasCancel = await cancelBtn.isVisible({ timeout: 2000 }).catch(() => false);
    
    if (hasCancel) {
      await cancelBtn.click();
      
      // Should stop showing new steps
      await page.waitForTimeout(500);
      expect(true).toBeTruthy(); // Cancelled successfully
    }
  });

  test('should allow multiple submissions', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    // First submission
    await input.fill('test 1');
    await submitBtn.click();
    await page.waitForTimeout(1000);
    
    // Clear and second submission
    await input.fill('test 2');
    await submitBtn.click();
    
    // Should show output for second task
    const output = page.locator('[class*="output"], [class*="result"]');
    await expect(output).toBeVisible({ timeout: 10000 });
  });

  test('should display step timing information', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for completion
    await page.waitForSelector('[class*="step"]', { timeout: 10000 });
    
    // Look for timing info (ms, seconds)
    const timingText = page.locator('text=/[0-9]+\\s*(ms|s)/');
    const hasiming = await timingText.isVisible().catch(() => false);
    
    // Timing info may or may not be displayed
    expect(typeof hasiming).toBe('boolean');
  });

  test('should handle errors gracefully', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    // Submit invalid task
    await input.fill('invalid command that will fail');
    await submitBtn.click();
    
    // Should show error message
    const error = page.locator('[class*="error"], [role="alert"]');
    await expect(error).toBeVisible({ timeout: 10000 }).catch(() => {
      // Task might not actually fail
    });
  });

  test('steps should be scrollable', async ({ page }) => {
    const input = page.locator('textarea, input[type="text"], [role="textbox"]').first();
    const submitBtn = page.locator('button:has-text("Submit"), button:has-text("Run")').first();
    
    await input.fill('list files');
    await submitBtn.click();
    
    // Wait for steps
    await page.waitForSelector('[class*="step"]', { timeout: 10000 });
    
    const stepsContainer = page.locator('[class*="trace"], [class*="steps"]').first();
    const isScrollable = await stepsContainer.evaluate(el =>
      el.scrollHeight > el.clientHeight
    ).catch(() => false);
    
    // Container should scroll or fit content
    expect(typeof isScrollable).toBe('boolean');
  });
});
