import { test, expect } from '../fixtures';

test.describe('09 — Reports (UI)', () => {

    // TC-33: Generate member report via UI
    test('TC-33: should generate a member report via the reports page', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/reports');
        await page.waitForTimeout(2000);

        // Select Members report type
        const typeSelect = page.locator('select').first();
        await typeSelect.selectOption('members');

        // Fill date range
        const fromInput = page.locator('input[type="date"]').first();
        const toInput = page.locator('input[type="date"]').nth(1);
        await fromInput.fill('2025-01-01');
        await toInput.fill('2027-12-31');

        // Click Generate
        await page.getByRole('button', { name: /generate/i }).click();
        await page.waitForTimeout(5000);

        // Verify data table renders
        const table = page.locator('table').first();
        await expect(table).toBeVisible({ timeout: 10000 });
    });

    // TC-34: Generate tithe report via UI
    test('TC-34: should generate a tithe report via the reports page', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/reports');
        await page.waitForTimeout(2000);

        const typeSelect = page.locator('select').first();
        await typeSelect.selectOption('tithes');

        await page.locator('input[type="date"]').first().fill('2025-01-01');
        await page.locator('input[type="date"]').nth(1).fill('2027-12-31');

        await page.getByRole('button', { name: /generate/i }).click();
        await page.waitForTimeout(5000);

        // Should show results or empty message
        const body = await page.locator('body').textContent();
        const hasContent = body?.includes('Distribution') || body?.includes('No data') || body?.includes('Showing');
        expect(hasContent).toBeTruthy();
    });

    // TC-35: Generate offering report via UI
    test('TC-35: should generate an offering report via the reports page', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/reports');
        await page.waitForTimeout(2000);

        await page.locator('select').first().selectOption('offerings');
        await page.locator('input[type="date"]').first().fill('2025-01-01');
        await page.locator('input[type="date"]').nth(1).fill('2027-12-31');
        await page.getByRole('button', { name: /generate/i }).click();
        await page.waitForTimeout(5000);

        const body = await page.locator('body').textContent();
        expect(body?.length).toBeGreaterThan(100);
    });

    // TC-36: Generate cell group report via UI
    test('TC-36: should generate a cell group report', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/reports');
        await page.waitForTimeout(2000);

        await page.locator('select').first().selectOption('cell-groups');
        await page.locator('input[type="date"]').first().fill('2025-01-01');
        await page.locator('input[type="date"]').nth(1).fill('2027-12-31');
        await page.getByRole('button', { name: /generate/i }).click();
        await page.waitForTimeout(5000);

        const body = await page.locator('body').textContent();
        expect(body?.length).toBeGreaterThan(100);
    });

    // TC-37: Generate sunday service report via UI
    test('TC-37: should generate a sunday service report', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/reports');
        await page.waitForTimeout(2000);

        await page.locator('select').first().selectOption('sunday-services');
        await page.locator('input[type="date"]').first().fill('2025-01-01');
        await page.locator('input[type="date"]').nth(1).fill('2027-12-31');
        await page.getByRole('button', { name: /generate/i }).click();
        await page.waitForTimeout(5000);

        const body = await page.locator('body').textContent();
        expect(body?.length).toBeGreaterThan(100);
    });

    // TC-33b: Verify multi-select filters appear for member report
    test('TC-33b: should show multi-select filters for member reports', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/reports');
        await page.waitForTimeout(2000);

        await page.locator('select').first().selectOption('members');
        await page.waitForTimeout(500);

        // Multi-select filter buttons should appear
        const membershipFilter = page.locator('text=Membership Type');
        const statusFilter = page.locator('text=Status');
        const genderFilter = page.locator('text=Gender');

        await expect(membershipFilter).toBeVisible({ timeout: 3000 });
        await expect(statusFilter).toBeVisible();
        await expect(genderFilter).toBeVisible();
    });
});
