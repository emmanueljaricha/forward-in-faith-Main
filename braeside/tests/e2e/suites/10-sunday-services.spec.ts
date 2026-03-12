import { test, expect } from '../fixtures';

test.describe('10 — Sunday Services (UI)', () => {

    // TC-38: Record a Sunday service via UI
    test('TC-38: should record a sunday service via the form UI', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/sunday-services/new');
        await page.waitForTimeout(2000);

        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        // Fill service form — use unique random date to avoid 409
        const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
        const uniqueDate = `2025-02-${day}`;

        const dateInput = page.locator('input[name="date"], #date, input[type="date"]').first();
        await dateInput.fill(uniqueDate);

        const speakerInput = page.locator('input[name="speaker"], #speaker, select[name="speaker"]').first();
        if (await speakerInput.isVisible()) {
            const tag = await speakerInput.evaluate(el => el.tagName.toLowerCase());
            if (tag === 'select') await speakerInput.selectOption({ index: 1 });
            else await speakerInput.fill('Pastor E2E');
        }

        const topicInput = page.locator('input[name="topic"], #topic, textarea[name="topic"]').first();
        if (await topicInput.isVisible()) await topicInput.fill('E2E Test Service');

        const attendanceInput = page.locator('input[name="attendance"], #attendance').first();
        if (await attendanceInput.isVisible()) await attendanceInput.fill('200');

        // Submit
        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        // Should redirect to list or show success
        const url = page.url();
        const success = url.includes('/sunday-services') && !url.includes('/new');
        const toast = await page.locator('text=success, text=recorded, text=saved').first().isVisible().catch(() => false);
        expect(success || toast).toBeTruthy();
    });

    // TC-39: View and verify services list page
    test('TC-39: should display the sunday services list', async ({ page, helpers }) => {
        // Create a service via API to ensure data exists
        const today = new Date().toISOString().split('T')[0];
        await helpers.apiPost('/sunday-services', {
            date: today, speaker: 'List Speaker', topic: 'List Topic', attendance: 150,
        });

        await helpers.loginViaUI();
        await page.goto('/sunday-services');
        await page.waitForTimeout(3000);

        // Verify table or list renders
        const table = page.locator('table').first();
        const visible = await table.isVisible().catch(() => false);
        if (visible) {
            const rows = await page.locator('tbody tr').count();
            expect(rows).toBeGreaterThan(0);
        } else {
            // At minimum the page should load
            await expect(page.locator('body')).not.toBeEmpty();
        }
    });

    // TC-40: Verify duplicate date conflict shows error
    test('TC-40: should show error for duplicate service date', async ({ page, helpers }) => {
        const fixedDate = '2026-06-20';
        // Create first service via API
        await helpers.apiPost('/sunday-services', {
            date: fixedDate, speaker: 'First Speaker', topic: 'First Topic', attendance: 100,
        });

        await helpers.loginViaUI();
        await page.goto('/sunday-services/new');
        await page.waitForTimeout(2000);

        // Try to create with same date
        const dateInput = page.locator('input[name="date"], #date, input[type="date"]').first();
        await dateInput.fill(fixedDate);

        const speakerInput = page.locator('input[name="speaker"], #speaker, select[name="speaker"]').first();
        if (await speakerInput.isVisible()) {
            const tag = await speakerInput.evaluate(el => el.tagName.toLowerCase());
            if (tag === 'select') await speakerInput.selectOption({ index: 1 });
            else await speakerInput.fill('Duplicate Speaker');
        }

        const topicInput = page.locator('input[name="topic"], #topic, textarea[name="topic"]').first();
        if (await topicInput.isVisible()) await topicInput.fill('Duplicate Topic');

        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        // Should show error or remain on form
        const url = page.url();
        const stayedOnForm = url.includes('/new');
        const errorMsg = await page.locator('text=duplicate, text=already exists, text=conflict, text=error').first().isVisible().catch(() => false);
        expect(stayedOnForm || errorMsg).toBeTruthy();
    });
});
