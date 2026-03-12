import { test, expect } from '../fixtures';

test.describe('05 — Offerings (UI)', () => {

    // TC-21: Record an offering via UI form
    test('TC-21: should record an offering via the form UI', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/offerings/new');
        await page.waitForTimeout(2000);

        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        // Fill offering form
        await page.fill('input[name="amount_received"], #amount_received, input[name="amount"]', '3500');

        const dateInput = page.locator('input[name="date"], #date, input[type="date"]').first();
        if (await dateInput.isVisible()) await dateInput.fill(new Date().toISOString().split('T')[0]);

        // Submit
        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        const url = page.url();
        const success = url.includes('/offerings') && !url.includes('/new');
        const toastVisible = await page.locator('text=success, text=recorded').first().isVisible().catch(() => false);
        expect(success || toastVisible).toBeTruthy();
    });

    // TC-22: Browse offerings list via UI
    test('TC-22: should display the offerings list page with data', async ({ page, helpers }) => {
        // Create an offering via API first
        await helpers.apiPost('/offerings', {
            amount_received: 2500, date: new Date().toISOString().split('T')[0],
        });

        await helpers.loginViaUI();
        await page.goto('/offerings');
        await page.waitForTimeout(3000);

        // Verify table renders
        const table = page.locator('table').first();
        await expect(table).toBeVisible({ timeout: 5000 });
        const rows = await page.locator('tbody tr').count();
        expect(rows).toBeGreaterThan(0);
    });
});
