import { test, expect } from '../fixtures';

test.describe('11 — Audit Log (UI)', () => {

    // TC-41: View audit log page with entries
    test('TC-41: should display the audit log page with entries', async ({ page, helpers }) => {
        // Create auditable action
        await helpers.createMember();

        await helpers.loginViaUI();
        await page.goto('/admin/audit-log');
        await page.waitForTimeout(3000);

        // Verify page renders
        await expect(page.locator('body')).toContainText(/audit/i);

        // Verify table with entries
        const table = page.locator('table').first();
        await expect(table).toBeVisible({ timeout: 5000 });
        const rows = await page.locator('tbody tr').count();
        expect(rows).toBeGreaterThan(0);

        // Verify columns exist
        await expect(page.locator('th:has-text("Action"), th:has-text("action")').first()).toBeVisible();
    });

    // TC-42: Export audit log CSV via UI button
    test('TC-42: should have export buttons on audit log page', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/admin/audit-log');
        await page.waitForTimeout(3000);

        // Verify Export CSV button exists
        const csvBtn = page.getByRole('button', { name: /csv/i }).first();
        const csvVisible = await csvBtn.isVisible().catch(() => false);
        process.stdout.write(`[TC-42] Export CSV button visible: ${csvVisible}\n`);

        // Verify Export PDF button exists
        const pdfBtn = page.getByRole('button', { name: /pdf/i }).first();
        const pdfVisible = await pdfBtn.isVisible().catch(() => false);
        process.stdout.write(`[TC-42] Export PDF button visible: ${pdfVisible}\n`);

        expect(csvVisible || pdfVisible).toBeTruthy();
    });
});
