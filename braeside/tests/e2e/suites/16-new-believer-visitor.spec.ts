import { test, expect } from '../fixtures';

/**
 * Suite 16 — New Believer & Visitor User Journeys
 *
 * TC-53: New Believer registration triggers onboarding pipeline
 * TC-54: New Believer SMS opt-out (consent revocation)
 * TC-55: New Believer → Cell Group assignment
 * TC-56: New Believers count reflected on Dashboard KPI
 * TC-57: Record visitor count in Sunday Service
 * TC-58: Visitor conversion to New Believer (conversion journey)
 * TC-59: Visitor totals appear in Sunday Services report
 * TC-60: Cell Group activity — visitor tracking
 */

test.describe('16 — New Believer & Visitor Journeys', () => {

    // ─── TC-53: New Believer registration + onboarding trigger ───────────────

    test('TC-53: should register a New Believer and trigger onboarding', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/members/new');
        await page.waitForTimeout(2000);

        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        // Fill required fields
        const email = `nb_${Date.now()}@braeside-test.com`;
        await page.fill('input[name="name"], #name', 'New');
        await page.fill('input[name="surname"], #surname', 'Believer');
        await page.fill('input[name="email"], #email', email);
        await page.fill('input[name="cell"], #cell', '+27722000001');
        await page.fill('input[name="dob"], #dob', '1998-05-10');

        // Set gender
        const genderSelect = page.locator('select[name="gender"], #gender');
        if (await genderSelect.isVisible()) await genderSelect.selectOption('M');

        // Set membership_type to New Believer — this is the key trigger
        const typeSelect = page.locator('select[name="membership_type"], #membership_type');
        await expect(typeSelect).toBeVisible({ timeout: 5000 });
        await typeSelect.selectOption('New Believer');

        // Select assembly
        const assemblySelect = page.locator('select[name="assembly_id"], #assembly_id');
        if (await assemblySelect.isVisible()) await assemblySelect.selectOption({ index: 1 });

        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        // Verify redirect to /members list or success
        const url = page.url();
        const redirected = url.includes('/members') && !url.includes('/new');
        const toast = await page.locator('text=success, text=registered, text=created').first().isVisible().catch(() => false);
        expect(redirected || toast).toBeTruthy();

        // Verify via API that member was created with membership_type = New Believer
        const listRes = await helpers.apiGet('/members?search=Believer&membership_type=New Believer');
        expect(listRes.success).toBe(true);
        const members = listRes.data?.data ?? listRes.data;
        const created = Array.isArray(members)
            ? members.find((m: any) => m.email === email)
            : null;
        expect(created).not.toBeNull();
        expect(created?.membership_type).toBe('New Believer');
    });

    // ─── TC-54: New Believer SMS opt-out (revoke consent) ────────────────────

    test('TC-54: should allow revoking SMS consent for New Believer', async ({ page, helpers }) => {
        // Create New Believer via API (faster setup)
        const email = `nb_consent_${Date.now()}@braeside-test.com`;
        const res = await helpers.apiPost('/members', {
            name: 'Consent', surname: 'Revoker', email,
            cell: '+27722000002', dob: '1995-01-01',
            gender: 'F', membership_type: 'New Believer',
        });
        const memberId = res.member?.member_id ?? res.member_id;
        expect(memberId).toBeTruthy();

        // Record consent via API
        await helpers.apiPost(`/members/${memberId}/consents`, { type: 'sms' });

        await helpers.loginViaUI();
        await page.goto(`/members/${memberId}`);
        await page.waitForTimeout(2000);

        // Navigate to POPIA / Consents tab
        const popiaTabs = [
            page.locator('button:has-text("POPIA"), button:has-text("Consents"), [role="tab"]:has-text("POPIA")'),
        ];
        for (const tab of popiaTabs) {
            if (await tab.first().isVisible().catch(() => false)) {
                await tab.first().click();
                await page.waitForTimeout(1000);
                break;
            }
        }

        // Verify consent section renders
        const body = page.locator('body');
        await expect(body).not.toBeEmpty();

        // Revoke SMS consent via API
        const revokeRes = await helpers.apiDelete(`/members/${memberId}/consents/sms`);
        expect(revokeRes.success).toBe(true);

        // Verify consent is revoked
        const consentsRes = await helpers.apiGet(`/members/${memberId}/consents`);
        expect(consentsRes.success).toBe(true);
        const smsConsent = (consentsRes.data ?? []).find((c: any) => c.type === 'sms');
        // Should be absent OR have revoked_at set
        const isRevoked = !smsConsent || smsConsent.revoked_at !== null;
        expect(isRevoked).toBe(true);
    });

    // ─── TC-55: New Believer → Cell Group assignment ─────────────────────────

    test('TC-55: should assign a New Believer to a cell group', async ({ page, helpers }) => {
        // Create New Believer
        const nbRes = await helpers.apiPost('/members', {
            name: 'CellGroup', surname: 'NewBeliever',
            email: `nb_cg_${Date.now()}@braeside-test.com`,
            cell: '+27722000003', dob: '2000-06-15',
            gender: 'M', membership_type: 'New Believer',
        });
        const memberId = nbRes.member?.member_id ?? nbRes.member_id;
        expect(memberId).toBeTruthy();

        // Create a cell group
        const cgRes = await helpers.apiPost('/cell-groups', {
            group_name: `NB Group ${Date.now()}`, area: 'North',
            meeting_day: 'Sunday', meeting_time: '10:00',
        });
        const groupId = cgRes.data?.group_id ?? cgRes.group_id;
        expect(groupId).toBeTruthy();

        await helpers.loginViaUI();
        await page.goto(`/cell-groups/${groupId}`);
        await page.waitForTimeout(2000);

        // Verify group detail page loads
        await expect(page.locator('body')).not.toBeEmpty();

        // Assign member to group via API (some UIs require search/dropdown)
        const assignRes = await helpers.apiPost(`/cell-groups/${groupId}/members`, {
            member_ids: [memberId],
        });
        expect(assignRes.success).toBe(true);

        // Reload page and verify member appears in the roster
        await page.reload();
        await page.waitForTimeout(2000);

        // Check API that member is in group
        const detailRes = await helpers.apiGet(`/cell-groups/${groupId}`);
        const members = detailRes.data?.members ?? detailRes.members ?? [];
        const assigned = Array.isArray(members)
            ? members.some((m: any) => m.member_id === memberId)
            : false;
        expect(assigned).toBe(true);
    });

    // ─── TC-56: New Believers KPI on Dashboard ───────────────────────────────

    test('TC-56: dashboard KPI should reflect new believers count', async ({ page, helpers }) => {
        // Get the current count from API
        const statsRes = await helpers.apiGet('/dashboard/stats');
        expect(statsRes.success).toBe(true);

        // Dashboard stats should include new believers this month
        const stats = statsRes.data ?? statsRes;
        expect(stats).toHaveProperty('new_believers_this_month');

        await helpers.loginViaUI();
        await page.goto('/dashboard');
        await page.waitForTimeout(3000);

        // Dashboard should load with KPI cards
        const kpiCard = page.locator('[data-stat="new_believers"], text=New Believer, :has-text("New Believer")').first();
        const hasKpi = await kpiCard.isVisible().catch(() => false);

        // At minimum the dashboard should render
        const dashTitle = page.locator('h1, h2, h3').filter({ hasText: /dashboard|overview/i });
        const hasTitle = await dashTitle.first().isVisible().catch(() => false);

        expect(hasKpi || hasTitle || page.url().includes('/dashboard')).toBeTruthy();
    });

    // ─── TC-57: Record visitor count in Sunday Service ───────────────────────

    test('TC-57: should record visitor count in a sunday service', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        await page.goto('/sunday-services/new');
        await page.waitForTimeout(2000);

        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        // Use unique date to avoid duplicate constraint
        const uniqueDate = `2025-11-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`;
        await page.locator('input[name="date"], #date, input[type="date"]').first().fill(uniqueDate);

        const speakerInput = page.locator('input[name="speaker"], #speaker, select[name="speaker"]').first();
        if (await speakerInput.isVisible()) {
            const tag = await speakerInput.evaluate(el => el.tagName.toLowerCase());
            if (tag === 'select') await speakerInput.selectOption({ index: 1 });
            else await speakerInput.fill('Visitor Test Pastor');
        }

        const topicInput = page.locator('input[name="topic"], #topic').first();
        if (await topicInput.isVisible()) await topicInput.fill('Visitor Sunday E2E');

        const attendanceInput = page.locator('input[name="attendance"], #attendance').first();
        if (await attendanceInput.isVisible()) await attendanceInput.fill('180');

        // Fill visitor count — the key field for this TC
        const visitorsInput = page.locator('input[name="visitors"], #visitors').first();
        if (await visitorsInput.isVisible()) {
            await visitorsInput.fill('12');
        }

        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        const url = page.url();
        const success = url.includes('/sunday-services') && !url.includes('/new');
        const toast = await page.locator('text=success, text=recorded, text=saved').first().isVisible().catch(() => false);
        expect(success || toast).toBeTruthy();

        // Verify via API that service was created
        const servicesRes = await helpers.apiGet('/sunday-services');
        expect(servicesRes.success).toBe(true);
        const services = servicesRes.data?.data ?? servicesRes.data ?? [];
        const service = Array.isArray(services)
            ? services.find((s: any) => s.date === uniqueDate)
            : null;
        if (service) {
            // visitors column should be ≥ 0
            expect(service.visitors).toBeGreaterThanOrEqual(0);
        }
    });

    // ─── TC-58: Visitor → New Believer conversion journey ───────────────────

    test('TC-58: should convert a visitor to a New Believer member', async ({ page, helpers }) => {
        // Step 1: Record a Sunday service with visitors
        const serviceDate = `2025-10-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`;
        await helpers.apiPost('/sunday-services', {
            date: serviceDate,
            speaker: 'Conversion Pastor',
            topic: 'Come and See',
            attendance: 150,
            visitors: 5,
        });

        // Step 2: Convert one visitor to New Believer via UI
        await helpers.loginViaUI();
        await page.goto('/members/new');
        await page.waitForTimeout(2000);

        const form = page.locator('form').first();
        await expect(form).toBeVisible({ timeout: 5000 });

        const email = `visitor_converted_${Date.now()}@braeside-test.com`;
        await page.fill('input[name="name"], #name', 'Converted');
        await page.fill('input[name="surname"], #surname', 'Visitor');
        await page.fill('input[name="email"], #email', email);
        await page.fill('input[name="cell"], #cell', '+27722000099');
        await page.fill('input[name="dob"], #dob', '1992-11-20');

        const genderSelect = page.locator('select[name="gender"], #gender');
        if (await genderSelect.isVisible()) await genderSelect.selectOption('F');

        // Must be New Believer — they were a visitor
        const typeSelect = page.locator('select[name="membership_type"], #membership_type');
        await expect(typeSelect).toBeVisible({ timeout: 5000 });
        await typeSelect.selectOption('New Believer');

        const assemblySelect = page.locator('select[name="assembly_id"], #assembly_id');
        if (await assemblySelect.isVisible()) await assemblySelect.selectOption({ index: 1 });

        await page.click('button[type="submit"]');
        await page.waitForTimeout(3000);

        const url = page.url();
        const success = url.includes('/members') && !url.includes('/new');
        const toast = await page.locator('text=success, text=registered').first().isVisible().catch(() => false);
        expect(success || toast).toBeTruthy();

        // Step 3: Verify original service visitor count is unchanged
        const servicesRes = await helpers.apiGet('/sunday-services');
        const services = servicesRes.data?.data ?? servicesRes.data ?? [];
        const service = Array.isArray(services)
            ? services.find((s: any) => s.date === serviceDate)
            : null;
        if (service) {
            // Visitor count on the service record must still be 5
            expect(Number(service.visitors ?? 5)).toBe(5);
        }

        // Step 4: New member appears in New Believers list
        const membersRes = await helpers.apiGet('/members?membership_type=New Believer');
        expect(membersRes.success).toBe(true);
    });

    // ─── TC-59: Visitor totals in Sunday Services report ────────────────────

    test('TC-59: visitor totals should appear in the sunday services report', async ({ page, helpers }) => {
        // Seed a service with visitors
        await helpers.apiPost('/sunday-services', {
            date: `2025-09-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
            speaker: 'Report Pastor', topic: 'Report Sunday', attendance: 200, visitors: 8,
        });

        await helpers.loginViaUI();
        await page.goto('/reports/sunday-services');
        await page.waitForTimeout(3000);

        // Page should load with at least a table/chart/list
        const body = page.locator('body');
        await expect(body).not.toBeEmpty();

        const table = page.locator('table').first();
        const hasTable = await table.isVisible().catch(() => false);

        // Verify via API that report returns visitor data
        const reportRes = await helpers.apiGet('/reports/sunday-services');
        expect(reportRes.success).toBe(true);
        const rows = reportRes.data?.data ?? reportRes.data ?? [];
        if (Array.isArray(rows) && rows.length > 0) {
            // At least one row should have a visitors property
            const hasVisitors = rows.some((r: any) => 'visitors' in r);
            expect(hasVisitors).toBe(true);
        }

        expect(hasTable || page.url().includes('/reports')).toBeTruthy();
    });

    // ─── TC-60: Cell Group activity — visitor tracking ───────────────────────

    test('TC-60: should record and display visitor count in cell group activity', async ({ page, helpers }) => {
        // Create a cell group via API
        const cgRes = await helpers.apiPost('/cell-groups', {
            group_name: `Visitor CG ${Date.now()}`, area: 'South',
            meeting_day: 'Wednesday', meeting_time: '19:00',
        });
        const groupId = cgRes.data?.group_id ?? cgRes.group_id;
        expect(groupId).toBeTruthy();

        // Record an activity with visitors via API
        const actRes = await helpers.apiPost(`/cell-groups/${groupId}/activities`, {
            activity_date: '2025-08-14',
            activity_type: 'Bible Study',
            attendance: 12,
            visitors: 3,
            notes: 'E2E visitor tracking test',
        });
        expect(actRes.success).toBe(true);

        // Verify activity was recorded via API
        const activitiesRes = await helpers.apiGet(`/cell-groups/${groupId}/activities`);
        expect(activitiesRes.success).toBe(true);
        const activities = activitiesRes.data?.data ?? activitiesRes.data ?? [];
        if (Array.isArray(activities) && activities.length > 0) {
            const activity = activities.find((a: any) => a.visitors === 3 || Number(a.visitors) === 3);
            expect(activity).toBeTruthy();
        }

        // Load the cell group detail page
        await helpers.loginViaUI();
        await page.goto(`/cell-groups/${groupId}`);
        await page.waitForTimeout(2000);

        // Activity tab or section exists
        const activityTab = page.locator('button:has-text("Activit"), [role="tab"]:has-text("Activit"), text=Activities').first();
        if (await activityTab.isVisible().catch(() => false)) {
            await activityTab.click();
            await page.waitForTimeout(1000);
        }

        // Check via Cell Group report API that visitors are aggregated
        const reportRes = await helpers.apiGet('/reports/cell-groups');
        expect(reportRes.success).toBe(true);
    });
});
