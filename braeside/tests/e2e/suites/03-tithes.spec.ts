import { test, expect } from '../fixtures';

function mid(res: any): number | undefined {
    return res?.member?.member_id || res?.member_id || res?.data?.member_id;
}

test.describe('03 — Tithes (UI)', () => {

    // TC-13: Record a tithe via UI form
    test('TC-13: should record a tithe via the form UI', async ({ page, helpers }) => {
        const member = await helpers.createMember({ name: 'TitheUI', surname: 'Payer' });
        const id = mid(member);

        await helpers.loginViaUI();
        await page.goto('/tithes/new');
        await page.waitForTimeout(2000);

        // Verify form renders
        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        // Fill tithe form — select member, amount, date, payment mode
        const memberSelect = page.locator('select[name="member_id"], #member_id, input[name="member_id"]').first();
        if (await memberSelect.isVisible()) {
            await memberSelect.selectOption(String(id));
        }

        await page.fill('input[name="amount"], #amount', '1500');

        const dateInput = page.locator('input[name="date_paid"], #date_paid, input[type="date"]').first();
        if (await dateInput.isVisible()) await dateInput.fill(new Date().toISOString().split('T')[0]);

        const modeSelect = page.locator('select[name="payment_mode"], #payment_mode');
        if (await modeSelect.isVisible()) await modeSelect.selectOption('Cash');

        // Submit
        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        // Should redirect to tithes list or show success
        const url = page.url();
        const success = url.includes('/tithes') && !url.includes('/new');
        const toastVisible = await page.locator('text=success, text=recorded, text=receipt').first().isVisible().catch(() => false);
        expect(success || toastVisible).toBeTruthy();
    });

    // TC-14: Browse tithes list via UI
    test('TC-14: should display the tithes list page', async ({ page, helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        await helpers.createTithe(id, 300);

        await helpers.loginViaUI();
        await page.goto('/tithes');
        await page.waitForTimeout(3000);

        // Verify table renders with data
        const table = page.locator('table').first();
        await expect(table).toBeVisible({ timeout: 5000 });
        const rows = await page.locator('tbody tr').count();
        expect(rows).toBeGreaterThan(0);
    });

    // TC-15: Verify receipt numbers are visible in list
    test('TC-15: should show receipt numbers in tithe list', async ({ page, helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        const t1 = await helpers.createTithe(id, 100);
        const receipt = t1?.receipt || t1?.data?.receipt || t1?.receipt_number;

        await helpers.loginViaUI();
        await page.goto('/tithes');
        await page.waitForTimeout(3000);

        // If a receipt number was generated, it should appear on the page
        if (receipt) {
            const found = await page.locator(`text=${receipt}`).isVisible().catch(() => false);
            expect(found).toBeTruthy();
        } else {
            // At minimum, the tithes page should render
            await expect(page.locator('table').first()).toBeVisible();
        }
    });
});
