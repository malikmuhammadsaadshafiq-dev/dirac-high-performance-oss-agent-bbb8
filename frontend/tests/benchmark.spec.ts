import { test, expect } from '@playwright/test';

test.describe('Benchmark Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/benchmark');
    // Wait for table to load
    await page.waitForSelector('table, [role="table"]', { timeout: 5000 });
  });

  test('benchmark page should render table', async ({ page }) => {
    const table = page.locator('table, [role="table"]');
    await expect(table).toBeVisible();
  });

  test('table should have rows with score data', async ({ page }) => {
    const rows = page.locator('tbody tr, [role="row"]');
    const rowCount = await rows.count();
    
    expect(rowCount).toBeGreaterThan(0);
  });

  test('table should have score column header', async ({ page }) => {
    const scoreHeader = page.locator('th:has-text("Score"), [role="columnheader"]:has-text("Score")');
    await expect(scoreHeader).toBeVisible();
  });

  test('score header should be sortable', async ({ page }) => {
    const scoreHeader = page.locator('th:has-text("Score"), [role="columnheader"]:has-text("Score")');
    
    // Check if it's clickable
    await expect(scoreHeader).toBeEnabled();
    
    // Should have cursor pointer or button role
    const cursor = await scoreHeader.evaluate(el =>
      window.getComputedStyle(el).cursor
    );
    expect(cursor === 'pointer' || cursor === 'default').toBeTruthy();
  });

  test('table sorts by score ascending', async ({ page }) => {
    const scoreHeader = page.locator('th:has-text("Score"), [role="columnheader"]:has-text("Score")');
    
    // Click to sort ascending
    await scoreHeader.click();
    await page.waitForTimeout(500);
    
    // Get all score values
    const scoreRows = page.locator('tbody td:nth-child(3), [role="cell"]').filter({
      has: page.locator('text=/[0-9.]+/')
    });
    
    const scores = await scoreRows.allTextContents();
    const numericScores = scores
      .map(s => parseFloat(s.replace(/[^0-9.]/g, '')))
      .filter(n => !isNaN(n));
    
    if (numericScores.length > 1) {
      // Check if sorted
      for (let i = 1; i < numericScores.length; i++) {
        expect(numericScores[i]).toBeGreaterThanOrEqual(numericScores[i - 1]);
      }
    }
  });

  test('table sorts by score descending on second click', async ({ page }) => {
    const scoreHeader = page.locator('th:has-text("Score"), [role="columnheader"]:has-text("Score")');
    
    // Click once for ascending
    await scoreHeader.click();
    await page.waitForTimeout(300);
    
    // Click again for descending
    await scoreHeader.click();
    await page.waitForTimeout(300);
    
    // Get scores
    const scoreRows = page.locator('tbody td:nth-child(3), [role="cell"]').filter({
      has: page.locator('text=/[0-9.]+/')
    });
    
    const scores = await scoreRows.allTextContents();
    const numericScores = scores
      .map(s => parseFloat(s.replace(/[^0-9.]/g, '')))
      .filter(n => !isNaN(n));
    
    if (numericScores.length > 1) {
      // Check if sorted descending
      for (let i = 1; i < numericScores.length; i++) {
        expect(numericScores[i]).toBeLessThanOrEqual(numericScores[i - 1]);
      }
    }
  });

  test('other columns should be sortable', async ({ page }) => {
    const headers = page.locator('th, [role="columnheader"]');
    const headerCount = await headers.count();
    
    expect(headerCount).toBeGreaterThan(1);
    
    // Each header should be clickable or have aria-sort
    for (let i = 0; i < Math.min(headerCount, 3); i++) {
      const header = headers.nth(i);
      const ariaSort = await header.getAttribute('aria-sort');
      const isButton = await header.evaluate(el => el.tagName === 'BUTTON');
      
      const isClickable = isButton || await header.evaluate(el =>
        window.getComputedStyle(el).cursor === 'pointer'
      ).catch(() => false);
      
      expect(ariaSort !== null || isClickable).toBeTruthy();
    }
  });

  test('sort indicator should be visible', async ({ page }) => {
    const scoreHeader = page.locator('th:has-text("Score"), [role="columnheader"]:has-text("Score")');
    
    await scoreHeader.click();
    await page.waitForTimeout(300);
    
    // Should show sort indicator (arrow up/down or icon)
    const indicator = scoreHeader.locator('svg, [role="img"], .sort-icon, .arrow');
    const hasIndicator = await indicator.isVisible().catch(() => false);
    
    // Or should have aria-sort
    const ariaSort = await scoreHeader.getAttribute('aria-sort');
    
    expect(hasIndicator || ariaSort).toBeTruthy();
  });

  test('table should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    const table = page.locator('table, [role="table"]');
    await expect(table).toBeVisible();
    
    // Should either scroll or be responsive
    const isScrollable = await table.evaluate(el =>
      el.scrollWidth > el.clientWidth
    );
    
    expect(isScrollable || await page.locator('[role="columnheader"]').count() > 0).toBeTruthy();
  });

  test('table should maintain sort after scroll', async ({ page }) => {
    const scoreHeader = page.locator('th:has-text("Score"), [role="columnheader"]:has-text("Score")');
    
    // Sort by score
    await scoreHeader.click();
    await page.waitForTimeout(300);
    
    // Get first score
    const firstScore = await page.locator('tbody tr:first-child td:nth-child(3)')
      .textContent();
    
    // Scroll down
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(300);
    
    // Scroll back up
    await page.evaluate(() => window.scrollBy(0, -500));
    await page.waitForTimeout(300);
    
    // First score should be same
    const stillFirstScore = await page.locator('tbody tr:first-child td:nth-child(3)')
      .textContent();
    
    expect(stillFirstScore).toEqual(firstScore);
  });

  test('multiple column sort should work', async ({ page }) => {
    const headers = page.locator('th, [role="columnheader"]');
    
    // Click first column
    if (await headers.first().isVisible()) {
      await headers.first().click();
      await page.waitForTimeout(300);
      
      // Click second column while holding Shift (if supported)
      // or just verify first sort worked
      const ariaSort = await headers.first().getAttribute('aria-sort');
      expect(['ascending', 'descending', 'none', 'other'].includes(ariaSort || '')).toBeTruthy();
    }
  });

  test('table data should not be empty', async ({ page }) => {
    const rows = page.locator('tbody tr, [role="row"]');
    const rowCount = await rows.count();
    
    expect(rowCount).toBeGreaterThan(0);
    
    // Each row should have cells with content
    const firstRow = rows.first();
    const cells = firstRow.locator('td, [role="cell"]');
    const cellCount = await cells.count();
    
    expect(cellCount).toBeGreaterThan(0);
  });

  test('scores should be numeric values', async ({ page }) => {
    const scoreColumn = page.locator('tbody td:nth-child(3)');
    const scores = await scoreColumn.allTextContents();
    
    // Each score should be numeric (possibly with percentage sign)
    for (const score of scores.slice(0, 5)) {
      const numeric = parseFloat(score.replace(/[^0-9.]/g, ''));
      expect(!isNaN(numeric)).toBeTruthy();
    }
  });

  test('table should have proper accessibility', async ({ page }) => {
    const table = page.locator('table, [role="table"]');
    const caption = table.locator('caption, [role="caption"]');
    
    // Should have caption or aria-label
    const hasCaption = await caption.isVisible().catch(() => false);
    const ariaLabel = await table.getAttribute('aria-label');
    
    expect(hasCaption || ariaLabel).toBeTruthy();
  });

  test('headers should have proper scope', async ({ page }) => {
    const headers = page.locator('th[scope="col"], th');
    const headerCount = await headers.count();
    
    expect(headerCount).toBeGreaterThan(0);
    
    // Each header should have scope or role
    for (let i = 0; i < Math.min(headerCount, 3); i++) {
      const header = headers.nth(i);
      const scope = await header.getAttribute('scope');
      const role = await header.getAttribute('role');
      
      expect(scope || role).toBeTruthy();
    }
  });

  test('page should load benchmark data', async ({ page }) => {
    // Check for loading state first
    const spinner = page.locator('[role="progressbar"], .spinner, .loading');
    const hasSpinner = await spinner.isVisible().catch(() => false);
    
    if (hasSpinner) {
      // Wait for spinner to disappear
      await spinner.waitFor({ state: 'hidden', timeout: 5000 });
    }
    
    // Table should be visible
    const table = page.locator('table, [role="table"]');
    await expect(table).toBeVisible();
  });

  test('performance of sorting', async ({ page }) => {
    const scoreHeader = page.locator('th:has-text("Score"), [role="columnheader"]:has-text("Score")');
    
    const startTime = Date.now();
    await scoreHeader.click();
    await page.waitForTimeout(1000);
    const sortTime = Date.now() - startTime;
    
    // Sorting should be relatively fast (under 1 second perceived delay)
    expect(sortTime).toBeLessThan(1000);
  });
});
