import { expect, test } from '@playwright/test';

test.describe('FileSure CIN & LLPIN Checker V1', () => {
  test('renders calm empty state with zero horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /CIN & LLPIN Checker/i })).toBeVisible();
    await expect(page.getByText(/Paste CINs or LLPINs above/i)).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

  test('loads sample batch, opens inspector, and applies 1-click LLPIN fix', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Mixed Batch' }).click();

    await expect(page.getByTestId('kpi-total')).toHaveText('18');

    // Search for the missing-hyphen LLPIN and click inside the virtualized results list
    const search = page.getByLabel('Search results');
    await search.fill('AAC1234');

    const resultsContainer = isMobile
      ? page.getByTestId('mobile-virtual-scroll')
      : page.getByTestId('desktop-virtual-scroll');
    const row = isMobile
      ? resultsContainer.locator('[role="button"]').first()
      : resultsContainer.locator('[role="row"]').nth(1); // skip header row
    await expect(row).toBeVisible();
    await row.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByText('Missing hyphen after the first 3 letters (expected AAA-1234).'),
    ).toBeVisible();

    await dialog.getByRole('button', { name: 'Apply fix' }).click();
    await expect(dialog.getByText('Valid format')).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'AAC-1234' })).toBeVisible();
  });

  test('handles 5,000-row stress test with virtualized scrolling', async ({ page, isMobile }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '5,000 Rows' }).click();

    await expect(page.getByTestId('kpi-total')).toHaveText('5,000', { timeout: 15_000 });

    const scrollContainer = isMobile
      ? page.getByTestId('mobile-virtual-scroll')
      : page.getByTestId('desktop-virtual-scroll');
    await expect(scrollContainer).toBeVisible();

    // Ensure DOM stays virtualized (far fewer than 5,000 rendered nodes)
    const renderedRows = isMobile
      ? await scrollContainer.locator('[role="button"]').count()
      : await scrollContainer.locator('[role="row"]').count();
    expect(renderedRows).toBeGreaterThan(3);
    expect(renderedRows).toBeLessThan(80);
  });

  test('persists dark mode toggle across page reload', async ({ page }) => {
    await page.goto('/');
    const toggleBtn = page.getByRole('button', { name: /Switch to dark mode/i }).first();
    await toggleBtn.click();

    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('serves all 4 static routes cleanly', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /CIN & LLPIN Checker/i })).toBeVisible();

    await page.goto('/anatomy');
    await expect(page.getByRole('heading', { name: /CIN & LLPIN Anatomy/i })).toBeVisible();

    await page.goto('/states');
    await expect(page.getByRole('heading', { name: /State & RoC Codes/i })).toBeVisible();

    await page.goto('/types');
    await expect(page.getByRole('heading', { name: /Company Types/i })).toBeVisible();
  });

  test('has zero hydration mismatch warnings in both light and dark mode', async ({ page }) => {
    const hydrationErrors: string[] = [];
    page.on('console', (msg) => {
      const text = msg.text();
      if (msg.type() === 'error' && /hydrat/i.test(text)) {
        hydrationErrors.push(text);
      }
    });
    page.on('pageerror', (err) => {
      if (/hydrat/i.test(err.message)) {
        hydrationErrors.push(err.message);
      }
    });

    await page.goto('/anatomy');
    await page.getByRole('button', { name: /Switch to dark mode/i }).first().click();
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.waitForTimeout(200);

    expect(hydrationErrors).toEqual([]);
  });

  test('renders designed 404 unavailable page for unknown routes', async ({ page }) => {
    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { name: /This page isn’t available/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Back to Checker/i })).toBeVisible();
  });
});
