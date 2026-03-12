import { test, expect } from '../fixtures';

test.describe('02 — Member Management (UI)', () => {

    // TC-07: Add Member via UI — fill and submit the form
    test('TC-07: should add a new member via the form UI', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/members/new');
        await page.waitForTimeout(2000);

        // Fill required fields
        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        await page.fill('input[name="name"], #name', 'Playwright');
        await page.fill('input[name="surname"], #surname', 'TestMember');
        await page.fill('input[name="email"], #email', `pw_${Date.now()}@test.com`);
        await page.fill('input[name="cell"], #cell', '+27711234567');
        await page.fill('input[name="dob"], #dob', '1995-03-15');

        // Select gender
        const genderSelect = page.locator('select[name="gender"], #gender');
        if (await genderSelect.isVisible()) await genderSelect.selectOption('M');

        // Select membership type
        const typeSelect = page.locator('select[name="membership_type"], #membership_type');
        if (await typeSelect.isVisible()) await typeSelect.selectOption('Full Member');

        // Select assembly
        const assemblySelect = page.locator('select[name="assembly_id"], #assembly_id');
        if (await assemblySelect.isVisible()) await assemblySelect.selectOption({ index: 1 });

        // Submit
        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        // Should redirect to /members or show success
        const url = page.url();
        const hasRedirected = url.includes('/members') && !url.includes('/new');
        const hasSuccessMsg = await page.locator('text=success, text=created, text=added').first().isVisible().catch(() => false);
        expect(hasRedirected || hasSuccessMsg).toBeTruthy();
    });

    // TC-08: Edit Member via UI
    test('TC-08: should edit member details via UI', async ({ page, helpers }) => {
        const member = await helpers.createMember({ name: 'EditUI', surname: 'Original' });
        const id = member?.member?.member_id || member?.member_id;

        await helpers.loginViaUI();
        await page.goto(`/members/${id}/edit`);
        await page.waitForTimeout(2000);

        // Verify edit form loaded with data
        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        // Change surname
        const surnameInput = page.locator('input[name="surname"], #surname');
        await surnameInput.clear();
        await surnameInput.fill('UpdatedViaUI');

        // Submit
        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        // Verify via profile page
        await page.goto(`/members/${id}`);
        await page.waitForTimeout(2000);
        const bodyText = await page.locator('body').textContent();
        expect(bodyText).toContain('UpdatedViaUI');
    });

    // TC-09: View Member Profile with tabs
    test('TC-09: should view member profile with all tabs', async ({ page, helpers }) => {
        const member = await helpers.createMember({ name: 'ViewProfile', surname: 'Test' });
        const id = member?.member?.member_id || member?.member_id;
        if (id) await helpers.createTithe(id, 750);

        await helpers.loginViaUI();
        await page.goto(`/members/${id}`);
        await page.waitForTimeout(3000);

        // Verify member name displayed
        await expect(page.locator('body')).toContainText('ViewProfile');

        // Verify tabs exist
        const tabs = ['Personal', 'Financial', 'Cell Group', 'Activity Log', 'POPIA'];
        for (const tab of tabs) {
            const tabBtn = page.locator(`button:has-text("${tab}")`).first();
            await expect(tabBtn).toBeVisible({ timeout: 3000 });
        }

        // Click Financial tab — should show tithe data
        await page.click('button:has-text("Financial")');
        await page.waitForTimeout(1000);
        await expect(page.locator('body')).toContainText('750');

        // Click Cell Group tab
        await page.click('button:has-text("Cell Group")');
        await page.waitForTimeout(500);
        await expect(page.locator('text=Cell Group Assignment')).toBeVisible();

        // Click Activity Log tab
        await page.click('button:has-text("Activity Log")');
        await page.waitForTimeout(500);
        const activityTable = page.locator('th:has-text("Action")');
        await expect(activityTable).toBeVisible();
    });

    // TC-10: Soft Delete & Restore via UI (covered by suite 15, but verify list view)
    test('TC-10: should soft delete and verify member hidden from list', async ({ page, helpers }) => {
        const member = await helpers.createMember({ name: 'SoftDelUI', surname: 'ListCheck' });
        const id = member?.member?.member_id || member?.member_id;

        // Delete via API (setup)
        await helpers.apiDelete(`/members/${id}`);

        // Login and check members list
        await helpers.loginViaUI();
        await page.goto('/members');
        await page.waitForTimeout(3000);

        // Member should NOT be visible in default list
        const memberVisible = await page.locator('text=SoftDelUI').isVisible().catch(() => false);
        expect(memberVisible).toBeFalsy();

        // Restore via API
        await helpers.apiPost(`/members/${id}/restore`);
    });

    // TC-11: Bulk Import — navigate to import page
    test('TC-11: should render the member import page', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/members/import');
        await page.waitForTimeout(2000);

        // Verify import page renders with file upload
        const body = await page.locator('body').textContent();
        const hasImport = body?.toLowerCase().includes('import') || body?.toLowerCase().includes('upload') || body?.toLowerCase().includes('csv');
        expect(hasImport).toBeTruthy();
    });

    // TC-12: Member Search via UI
    test('TC-12: should search members via the search input', async ({ page, helpers }) => {
        const tag = 'Searchable';
        await helpers.createMember({ name: tag, surname: 'FindMe' });

        await helpers.loginViaUI();
        await page.goto('/members');
        await page.waitForTimeout(3000);

        // Find search input and type
        const searchInput = page.locator('input[type="search"], input[placeholder*="earch"]').first();
        if (await searchInput.isVisible()) {
            await searchInput.fill(tag);
            await page.waitForTimeout(2000);
            await expect(page.locator(`text=${tag}`)).toBeVisible({ timeout: 5000 });
        } else {
            // Fallback: verify member appears in default list
            await expect(page.locator(`text=${tag}`).first()).toBeVisible({ timeout: 5000 });
        }
    });
});
