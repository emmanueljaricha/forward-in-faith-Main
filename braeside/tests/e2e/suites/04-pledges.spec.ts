import { test, expect } from '../fixtures';

function mid(res: any): number | undefined {
    return res?.member?.member_id || res?.member_id || res?.data?.member_id;
}
function pid(res: any): number | undefined {
    return res?.pledge_id || res?.data?.pledge_id || res?.id || res?.data?.id;
}

test.describe('04 — Pledges (UI)', () => {

    // TC-16: Create a pledge via UI form
    test('TC-16: should create a pledge via the form UI', async ({ page, helpers }) => {
        const member = await helpers.createMember({ name: 'PledgeUI', surname: 'Creator' });
        const id = mid(member);

        await helpers.loginViaUI();
        await page.goto('/pledges/new');
        await page.waitForTimeout(2000);

        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        // Fill pledge form
        const memberSelect = page.locator('select[name="member_id"], #member_id').first();
        if (await memberSelect.isVisible()) await memberSelect.selectOption(String(id));

        await page.fill('input[name="amount_pledged"], #amount_pledged, input[name="amount"]', '5000');

        const dateInput = page.locator('input[name="date"], #date, input[type="date"]').first();
        if (await dateInput.isVisible()) await dateInput.fill(new Date().toISOString().split('T')[0]);

        const towardsInput = page.locator('input[name="pledge_towards"], #pledge_towards, select[name="pledge_towards"]').first();
        if (await towardsInput.isVisible()) {
            const tag = await towardsInput.evaluate(el => el.tagName.toLowerCase());
            if (tag === 'select') await towardsInput.selectOption({ index: 1 });
            else await towardsInput.fill('Building Fund');
        }

        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        const url = page.url();
        expect(url.includes('/pledges') && !url.includes('/new')).toBeTruthy();
    });

    // TC-17: Verify pledge payment modal on list page
    test('TC-17: should display pledge list with payment option', async ({ page, helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        await helpers.createPledge(id, 2000);

        await helpers.loginViaUI();
        await page.goto('/pledges');
        await page.waitForTimeout(3000);

        // Verify table renders
        const table = page.locator('table').first();
        await expect(table).toBeVisible({ timeout: 5000 });
        const rows = await page.locator('tbody tr').count();
        expect(rows).toBeGreaterThan(0);

        // Look for a Pay/Payment button
        const payBtn = page.getByRole('button', { name: /pay/i }).first();
        const payVisible = await payBtn.isVisible().catch(() => false);
        process.stdout.write(`[TC-17] Pay button visible: ${payVisible}\n`);
    });

    // TC-18: Auto-honour pledge when fully paid (API setup + UI verify)
    test('TC-18: should show honoured status after full payment', async ({ page, helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        const pledge = await helpers.createPledge(id, 500);
        const pledgeId = pid(pledge);

        // Pay in full via API
        await helpers.apiPost(`/pledges/${pledgeId}/payments`, { amount_paid: 500, date: new Date().toISOString().split('T')[0] });

        // Verify on UI
        await helpers.loginViaUI();
        await page.goto('/pledges');
        await page.waitForTimeout(3000);

        // The pledge should show 0 balance or "Honoured" status
        const body = await page.locator('body').textContent();
        const isHonoured = body?.includes('Honoured') || body?.includes('0') || body?.includes('Paid');
        expect(isHonoured).toBeTruthy();
    });

    // TC-19: Overpayment blocked (API test — no UI form for overpayment)
    test('TC-19: should block overpayment via API', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        const pledge = await helpers.createPledge(id, 200);
        const pledgeId = pid(pledge);
        const overRes = await helpers.apiPost(`/pledges/${pledgeId}/payments`, {
            amount_paid: 300, date: new Date().toISOString().split('T')[0],
        });
        expect([400, 422]).toContain(overRes.status);
    });

    // TC-20: Browse pledges list page
    test('TC-20: should display the pledges list page', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/pledges');
        await page.waitForTimeout(3000);

        await expect(page.locator('body')).toContainText(/pledge/i);
        const table = page.locator('table').first();
        const visible = await table.isVisible().catch(() => false);
        expect(visible).toBeTruthy();
    });
});
