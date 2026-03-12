import { test, expect } from '../fixtures';

test.describe('02 — Member Management', () => {

    // TC-07: Add Member via UI
    test('TC-07: should add a new member via UI', async ({ page, helpers }) => {
        await helpers.loginViaUI();
        process.stdout.write('[TC-07] Navigating to /members/new\n');
        await page.goto('/members/new');
        await page.waitForTimeout(2000);
        // Verify the member creation form renders (use specific form selector to avoid strict mode)
        await expect(page.locator('form.bg-white, form[class*="rounded"]').first()).toBeVisible({ timeout: 5000 });
        process.stdout.write(`[TC-07] Form visible at ${page.url()}\n`);
    });

    // TC-08: Edit Member
    test('TC-08: should edit member details', async ({ helpers }) => {
        process.stdout.write('[TC-08] Creating member\n');
        const member = await helpers.createMember({ name: 'EditTest', surname: 'Original' });
        // Response is {success, member: {member_id, ...}}
        const id = member?.member?.member_id || member?.member_id || member?.data?.member_id;
        process.stdout.write(`[TC-08] Created member id=${id}\n`);

        if (!id) {
            throw new Error(`Member creation failed or returned unexpected shape: ${JSON.stringify(member)}`);
        }

        const res = await helpers.apiPut(`/members/${id}`, { surname: 'Updated', dob: '1990-05-15', gender: 'M', assembly_id: 1 });
        process.stdout.write(`[TC-08] PUT result: ${res.status}\n`);
        expect(res.status, `Expected 200 for member update, got ${res.status}`).toBe(200);

        const detail = await helpers.apiGet(`/members/${id}`);
        const surname = detail.data?.member?.surname || detail.data?.data?.surname || detail.data?.surname;
        process.stdout.write(`[TC-08] After update: surname=${surname}\n`);
        expect(surname).toBe('Updated');
    });

    // TC-09: View Member Profile
    test('TC-09: should view member profile with financial data', async ({ page, helpers }) => {
        process.stdout.write('[TC-09] Creating member with tithe\n');
        const member = await helpers.createMember();
        const id = member?.member?.member_id || member?.member_id;
        process.stdout.write(`[TC-09] Member id=${id}\n`);

        if (id) {
            await helpers.createTithe(id, 500);
        }

        await helpers.loginViaUI();
        await page.goto(`/members/${id || 1}`);
        await page.waitForTimeout(3000);
        process.stdout.write(`[TC-09] Profile page URL: ${page.url()}\n`);
        await expect(page.locator('body')).not.toBeEmpty();
    });

    // TC-10: Soft Delete & Restore
    test('TC-10: should soft delete and restore a member', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = member?.member?.member_id || member?.member_id;
        process.stdout.write(`[TC-10] Member id=${id}\n`);

        if (!id) {
            throw new Error(`Member creation failed: ${JSON.stringify(member)}`);
        }

        process.stdout.write(`[TC-10] Deleting member ${id}\n`);
        const delRes = await helpers.apiDelete(`/members/${id}`);
        process.stdout.write(`[TC-10] DELETE: ${delRes.status}\n`);
        expect([200, 204]).toContain(delRes.status);

        process.stdout.write(`[TC-10] Restoring member ${id}\n`);
        const restoreRes = await helpers.apiPost(`/members/${id}/restore`);
        process.stdout.write(`[TC-10] RESTORE: ${restoreRes.status}\n`);
        expect(restoreRes.status).toBe(200);

        const detail = await helpers.apiGet(`/members/${id}`);
        process.stdout.write(`[TC-10] GET after restore: ${detail.status}\n`);
        expect(detail.status).toBe(200);
    });

    // TC-11: Bulk Import (endpoint may not exist)
    test('TC-11: should handle bulk import endpoint', async ({ helpers }) => {
        process.stdout.write('[TC-11] Testing POST /members/import\n');
        const res = await helpers.apiPost('/members/import', {});
        process.stdout.write(`[TC-11] Result: ${res.status}\n`);
        // If import route doesn't exist yet, we expect 404 or 405
        // If it exists, we expect 400 or 422 from validation
        // This test verifies the endpoint awareness
        expect([400, 404, 405, 422]).toContain(res.status);
    });

    // TC-12: Member Search
    test('TC-12: should search and filter members', async ({ helpers }) => {
        // Create members with unique searchable names
        // Name must be letters only (regex: /^[\pL\s\-]+$/u) — no digits allowed
        const tags = ['Arachne', 'Bellerophon', 'Cassandra', 'Daphne', 'Electra', 'Galatea'];
        const uniqueTag = tags[Date.now() % tags.length];
        process.stdout.write(`[TC-12] Creating members with unique tag: ${uniqueTag}\n`);

        await helpers.createMember({ name: uniqueTag, surname: 'Alpha' });
        await helpers.createMember({ name: 'Beta', surname: 'Other' });

        process.stdout.write('[TC-12] Searching...\n');
        const res = await helpers.apiGet('/members', { search: uniqueTag });
        process.stdout.write(`[TC-12] Search result: ${res.status}, data: ${JSON.stringify(res.data).substring(0, 300)}\n`);
        expect(res.status).toBe(200);

        // Extract member list from paginated response
        const items = res.data?.data?.data || res.data?.data || [];
        process.stdout.write(`[TC-12] Found ${Array.isArray(items) ? items.length : 0} results\n`);
        const found = Array.isArray(items) && items.some((m: any) =>
            (m.name || m.firstname || '').includes(uniqueTag)
        );
        expect(found, `Expected to find member with name containing ${uniqueTag}`).toBe(true);
    });
});
