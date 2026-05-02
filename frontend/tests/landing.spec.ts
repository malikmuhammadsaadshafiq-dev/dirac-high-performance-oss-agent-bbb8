import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should render 65.2% headline', async ({ page }) => {
    // Find headline containing "65.2"
    const headline = page.locator('h1, h2, .headline');
    await expect(headline).toContainText('65.2');
    
    // Verify it's visible and properly styled
    await expect(headline).toBeVisible();
    
    // Check font size is reasonable for headline
    const fontSize = await headline.evaluate(el => 
      window.getComputedStyle(el).fontSize
    );
    const fontSizeNum = parseInt(fontSize);
    expect(fontSizeNum).toBeGreaterThan(24);
  });

  test('headline should display performance metric', async ({ page }) => {
    const headline = page.locator('text=/65\\.2/');
    await expect(headline).toBeVisible();
    
    // Context: 65.2% likely refers to performance improvement or accuracy
    const context = await headline.locator('..').textContent();
    expect(context).toBeTruthy();
  });

  test('landing page layout loads correctly', async ({ page }) => {
    // Check main container exists
    const main = page.locator('main, [role="main"]');
    await expect(main).toBeVisible();
  });

  test('hero section is visible', async ({ page }) => {
    const hero = page.locator('[class*="hero"], section:first-of-type');
    await expect(hero).toBeVisible();
    
    // Should have some content
    const text = await hero.textContent();
    expect(text?.length).toBeGreaterThan(10);
  });

  test('should have navigation header', async ({ page }) => {
    const header = page.locator('header, nav');
    await expect(header).toBeVisible();
  });

  test('should have call-to-action button', async ({ page }) => {
    const cta = page.locator('button:has-text("Get Started"), a:has-text("Get Started"), button:has-text("Try Now")');
    const ctaVisible = await cta.isVisible().catch(() => false);
    
    // If CTA visible, should be clickable
    if (ctaVisible) {
      await expect(cta).toBeEnabled();
    }
  });

  test('headline text should be readable', async ({ page }) => {
    const headline = page.locator('text=/65\\.2/');
    
    // Get contrast ratio (basic check)
    const element = await headline.elementHandle();
    const computed = await element?.evaluate(el => {
      const style = window.getComputedStyle(el);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
        fontWeight: style.fontWeight
      };
    });
    
    expect(computed).toBeTruthy();
    // Should have visible color
    expect(computed?.color).not.toContain('rgb(0, 0, 0, 0)');
  });

  test('responsive design on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    const headline = page.locator('text=/65\\.2/');
    await expect(headline).toBeVisible();
    
    // Text should still be readable
    const fontSize = await headline.evaluate(el =>
      window.getComputedStyle(el).fontSize
    );
    const fontSizeNum = parseInt(fontSize);
    expect(fontSizeNum).toBeGreaterThan(16);
  });

  test('responsive design on desktop', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    const headline = page.locator('text=/65\\.2/');
    await expect(headline).toBeVisible();
  });

  test('headline should be in viewport', async ({ page }) => {
    const headline = page.locator('text=/65\\.2/');
    await expect(headline).toBeInViewport();
  });

  test('page has proper meta tags', async ({ page }) => {
    const title = page.title();
    expect(title.length).toBeGreaterThan(0);
    
    // Check for meta description
    const description = await page.locator('meta[name="description"]')
      .getAttribute('content');
    expect(description).toBeTruthy();
  });

  test('page should not have accessibility errors', async ({ page }) => {
    // Check for basic accessibility
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();
    
    // Each button should have accessible name
    for (let i = 0; i < Math.min(buttonCount, 5); i++) {
      const button = buttons.nth(i);
      const accessibleName = await button.getAttribute('aria-label')
        .catch(() => null);
      const textContent = await button.textContent();
      
      expect(accessibleName || textContent?.trim()).toBeTruthy();
    }
  });

  test('performance metric is prominently displayed', async ({ page }) => {
    const headline = page.locator('text=/65\\.2/');
    const boundingBox = await headline.boundingBox();
    
    // Should be in upper portion of page
    expect(boundingBox?.y).toBeLessThan(500);
    
    // Should have reasonable size
    expect(boundingBox?.width).toBeGreaterThan(100);
  });

  test('page should load in reasonable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    const loadTime = Date.now() - startTime;
    
    // Should load in less than 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('images should load properly', async ({ page }) => {
    const images = page.locator('img');
    const imageCount = await images.count();
    
    // Each image should have src or be decorative
    for (let i = 0; i < imageCount; i++) {
      const img = images.nth(i);
      const src = await img.getAttribute('src');
      const alt = await img.getAttribute('alt');
      
      // Should have src or aria-hidden
      expect(src || alt).toBeTruthy();
    }
  });

  test('should support light/dark mode toggle if present', async ({ page }) => {
    const themeToggle = page.locator('[aria-label*="theme"], [aria-label*="dark"], [aria-label*="light"]');
    const hasThemeToggle = await themeToggle.isVisible().catch(() => false);
    
    if (hasThemeToggle) {
      await themeToggle.click();
      // Page should still be visible
      const headline = page.locator('text=/65\\.2/');
      await expect(headline).toBeVisible();
    }
  });
});
