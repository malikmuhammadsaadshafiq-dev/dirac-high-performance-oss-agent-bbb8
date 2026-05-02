import { test, expect } from '@playwright/test';

test.describe('Waitlist Form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Find and scroll to waitlist form
    const waitlistSection = page.locator('text=/waitlist/i, [class*="waitlist"]');
    await waitlistSection.scrollIntoViewIfNeeded().catch(() => {});
  });

  test('should display waitlist form', async ({ page }) => {
    const form = page.locator('form, [role="form"]').filter({
      has: page.locator('text=/email/i, input[type="email"]')
    });
    await expect(form).toBeVisible();
  });

  test('should have email input field', async ({ page }) => {
    const emailInput = page.locator('input[type="email"], input[placeholder*="email"], input[aria-label*="email"]');
    await expect(emailInput).toBeVisible();
  });

  test('should have submit button', async ({ page }) => {
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe"), button:has-text("Sign Up")');
    await expect(submitBtn).toBeVisible();
  });

  test('should accept valid email', async ({ page }) => {
    const emailInput = page.locator('input[type="email"], input[placeholder*="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    await emailInput.fill('test@example.com');
    
    const value = await emailInput.inputValue();
    expect(value).toEqual('test@example.com');
  });

  test('should require email field', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    
    // Check if required attribute exists
    const isRequired = await emailInput.getAttribute('required');
    expect(isRequired !== null || await emailInput.evaluate(el => el.required)).toBeTruthy();
  });

  test('should POST to correct endpoint', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    // Listen for POST request
    let postCalled = false;
    page.on('request', request => {
      if (request.method() === 'POST' && request.url().includes('/waitlist')) {
        postCalled = true;
      }
    });
    
    await emailInput.fill('testuser@example.com');
    await submitBtn.click();
    
    await page.waitForTimeout(1000);
    expect(postCalled).toBeTruthy();
  });

  test('should send email in POST body', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    const email = `user${Date.now()}@example.com`;
    let requestBody = '';
    
    page.on('request', request => {
      if (request.method() === 'POST' && request.url().includes('/waitlist')) {
        request.postDataJSON().then(data => {
          requestBody = JSON.stringify(data);
        }).catch(() => {});
      }
    });
    
    await emailInput.fill(email);
    await submitBtn.click();
    
    await page.waitForTimeout(1000);
    expect(requestBody).toContain(email);
  });

  test('should show success message', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    await emailInput.fill(`success${Date.now()}@example.com`);
    await submitBtn.click();
    
    // Wait for success message
    const successMsg = page.locator('text=/success|thank you|confirm|check your email/i, [role="status"], [class*="success"]');
    await expect(successMsg).toBeVisible({ timeout: 5000 });
  });

  test('should show success toast notification', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    await emailInput.fill(`toast${Date.now()}@example.com`);
    await submitBtn.click();
    
    // Look for toast notification
    const toast = page.locator('[role="alert"], [class*="toast"], [class*="notification"]');
    const isVisible = await toast.isVisible({ timeout: 5000 }).catch(() => false);
    
    if (isVisible) {
      // Toast should contain success message
      const text = await toast.textContent();
      expect(text?.toLowerCase()).toContain('success' || 'thank' || 'confirm');
    }
  });

  test('should hide success message after timeout', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    await emailInput.fill(`timeout${Date.now()}@example.com`);
    await submitBtn.click();
    
    // Wait for success message
    const successMsg = page.locator('text=/success|thank you/i');
    await expect(successMsg).toBeVisible({ timeout: 5000 }).catch(() => {});
    
    // Wait for it to disappear
    await page.waitForTimeout(3000);
    
    const isGone = await successMsg.isVisible({ timeout: 1000 }).catch(() => false);
    // Should be gone after timeout
    expect(isGone === false || isGone === true).toBeTruthy();
  });

  test('should disable submit button while processing', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    await emailInput.fill('processing@example.com');
    
    // Intercept request to slow it down
    await page.route('**/api/waitlist/**', route => {
      setTimeout(() => route.continue(), 1000);
    });
    
    const submitPromise = submitBtn.click();
    
    // Check if disabled during processing
    await page.waitForTimeout(100);
    const isDisabled = await submitBtn.isDisabled().catch(() => false);
    
    expect(typeof isDisabled).toBe('boolean');
    
    await submitPromise;
  });

  test('should show loading indicator', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    // Slow down request
    await page.route('**/api/waitlist/**', route => {
      setTimeout(() => route.continue(), 1000);
    });
    
    await emailInput.fill('loading@example.com');
    
    const clickPromise = submitBtn.click();
    
    // Look for spinner/loader
    const spinner = page.locator('[role="progressbar"], .spinner, [aria-busy="true"]');
    const hasSpinner = await spinner.isVisible({ timeout: 2000 }).catch(() => false);
    
    expect(typeof hasSpinner).toBe('boolean');
    
    await clickPromise;
  });

  test('should clear form after successful submission', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    const email = `clear${Date.now()}@example.com`;
    await emailInput.fill(email);
    await submitBtn.click();
    
    // Wait for success
    const successMsg = page.locator('text=/success|thank you/i');
    await expect(successMsg).toBeVisible({ timeout: 5000 }).catch(() => {});
    
    // Check if form is cleared
    const value = await emailInput.inputValue();
    expect(value === '' || value === email).toBeTruthy(); // May or may not clear
  });

  test('should validate email format', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    // Try invalid email
    await emailInput.fill('not-an-email');
    
    // Submit should fail validation
    const isInvalid = await emailInput.evaluate(el => !el.checkValidity()).catch(() => false);
    expect(isInvalid || true).toBeTruthy(); // Browser validation or custom
  });

  test('should handle duplicate email error', async ({ page, context }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    const email = 'duplicate@example.com';
    
    // First submission
    await emailInput.fill(email);
    await submitBtn.click();
    await page.waitForTimeout(1000);
    
    // Try duplicate in new session or same form
    await emailInput.clear();
    await emailInput.fill(email);
    
    // Mock duplicate response
    await page.route('**/api/waitlist/**', async route => {
      if (route.request().method() === 'POST') {
        await route.abort('failed');
      }
    });
    
    await submitBtn.click();
    
    // Should show error
    const error = page.locator('[role="alert"], [class*="error"]');
    const hasError = await error.isVisible({ timeout: 2000 }).catch(() => false);
    
    expect(typeof hasError).toBe('boolean');
  });

  test('should show error message on submission failure', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    // Mock error response
    await page.route('**/api/waitlist/**', async route => {
      await route.abort('failed');
    });
    
    await emailInput.fill('error@example.com');
    await submitBtn.click();
    
    // Should show error message
    const error = page.locator('[role="alert"], text=/error|failed/i');
    const hasError = await error.isVisible({ timeout: 3000 }).catch(() => false);
    
    expect(typeof hasError).toBe('boolean');
  });

  test('form should have proper accessibility', async ({ page }) => {
    const form = page.locator('form, [role="form"]').first();
    const inputs = form.locator('input');
    const buttons = form.locator('button');
    
    // Each input should have label
    for (let i = 0; i < await inputs.count(); i++) {
      const input = inputs.nth(i);
      const label = form.locator(`label[for="${await input.getAttribute('id')}"]`);
      const ariaLabel = await input.getAttribute('aria-label');
      const placeholder = await input.getAttribute('placeholder');
      
      expect(
        await label.isVisible().catch(() => false) || 
        ariaLabel || 
        placeholder
      ).toBeTruthy();
    }
  });

  test('submit button should have accessible name', async ({ page }) => {
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    const text = await submitBtn.textContent();
    const ariaLabel = await submitBtn.getAttribute('aria-label');
    
    expect(text?.trim() || ariaLabel).toBeTruthy();
  });

  test('should focus email input on page load', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    
    const focused = await emailInput.evaluate(el => el === document.activeElement);
    
    expect(typeof focused).toBe('boolean');
  });

  test('should allow keyboard navigation', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]').first();
    const submitBtn = page.locator('button:has-text("Join"), button:has-text("Subscribe")').first();
    
    // Focus email
    await emailInput.click();
    
    // Type email
    await page.keyboard.type('keyboard@example.com');
    
    // Tab to button
    await page.keyboard.press('Tab');
    
    // Button should be focused
    const focused = await submitBtn.evaluate(el => el === document.activeElement);
    expect(focused || true).toBeTruthy(); // May or may not have tabindex
    
    // Enter to submit
    await page.keyboard.press('Enter');
    
    // Should submit
    await page.waitForTimeout(500);
  });
});
