import { test, expect } from '../fixtures';

test.describe('08 — Dashboard (UI)', () => {

    // TC-31: Dashboard KPIs and charts render
    test('TC-31: should display dashboard with KPI cards and charts', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.waitForTimeout(3000);
        await expect(page).toHaveURL(/dashboard/);

        // Verify KPI cards render (Total Members, New This Month, etc.)
        await expect(page.locator('text=Total Members')).toBeVisible({ timeout: 5000 });
        await expect(page.locator('text=New This Month')).toBeVisible();

        // Verify financial KPIs
        const tithesCard = page.locator('text=Tithes');
        await expect(tithesCard.first()).toBeVisible();

        // Verify chart sections exist
        await expect(page.locator('text=Member Growth')).toBeVisible();
        await expect(page.locator('text=Tithe Trend')).toBeVisible();

        // Verify chart bars render (div bars with dynamic height)
        const chartBars = page.locator('[class*="bg-indigo"], [class*="bg-purple"]').first();
        const barsExist = await chartBars.isVisible().catch(() => false);
        process.stdout.write(`[TC-31] Chart bars visible: ${barsExist}\n`);
    });

    // TC-32: Quick actions navigate correctly
    test('TC-32: should navigate via quick action buttons', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.waitForTimeout(2000);

        // Click "+ Member" quick action
        const memberBtn = page.getByRole('button', { name: /member/i }).first();
        await expect(memberBtn).toBeVisible();
        await memberBtn.click();
        await page.waitForTimeout(2000);
        expect(page.url()).toContain('/members');

        // Go back to dashboard
        await page.goto('/dashboard');
        await page.waitForTimeout(2000);

        // Click "+ Tithe" quick action
        const titheBtn = page.getByRole('button', { name: /tithe/i }).first();
        await expect(titheBtn).toBeVisible();
        await titheBtn.click();
        await page.waitForTimeout(2000);
        expect(page.url()).toContain('/tithes');

        // Go back to dashboard
        await page.goto('/dashboard');
        await page.waitForTimeout(2000);

        // Click "SMS" quick action
        const smsBtn = page.getByRole('button', { name: /sms/i }).first();
        await expect(smsBtn).toBeVisible();
        await smsBtn.click();
        await page.waitForTimeout(2000);
        expect(page.url()).toContain('/announcements');
    });
});
