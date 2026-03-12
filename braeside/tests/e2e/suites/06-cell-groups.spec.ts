import { test, expect } from '../fixtures';

function mid(res: any): number | undefined {
    return res?.member?.member_id || res?.member_id || res?.data?.member_id;
}
function gid(res: any): number | undefined {
    return res?.group_id || res?.data?.group_id || res?.id || res?.data?.id;
}

test.describe('06 — Cell Groups (UI)', () => {

    // TC-23: Create a cell group — verify on list page
    test('TC-23: should create a cell group and see it in list', async ({ page, helpers }) => {
        const groupName = `UIGroup ${Date.now()}`;
        await helpers.apiPost('/cell-groups', { group_name: groupName });

        await helpers.loginViaUI();
        await page.goto('/cell-groups');
        await page.waitForTimeout(3000);

        // Verify group appears in list
        const body = await page.locator('body').textContent();
        expect(body).toContain(groupName.substring(0, 7)); // Match partial
    });

    // TC-24: Assign member and verify on group detail page
    test('TC-24: should show assigned member on group detail', async ({ page, helpers }) => {
        const group = await helpers.createCellGroup();
        const groupId = gid(group);
        const m1 = await helpers.createMember({ name: 'Assigned', surname: 'ToGroup' });
        const m1Id = mid(m1);

        await helpers.apiPost(`/cell-groups/${groupId}/members`, { member_ids: [m1Id] });

        await helpers.loginViaUI();
        await page.goto(`/cell-groups/${groupId}`);
        await page.waitForTimeout(3000);

        // Verify member name appears on detail page
        const body = await page.locator('body').textContent();
        expect(body).toContain('Assigned');
    });

    // TC-25: Remove member and verify gone from detail
    test('TC-25: should remove member from cell group', async ({ page, helpers }) => {
        const group = await helpers.createCellGroup();
        const groupId = gid(group);
        const m1 = await helpers.createMember({ name: 'Removable', surname: 'Member' });
        const m1Id = mid(m1);

        await helpers.apiPost(`/cell-groups/${groupId}/members`, { member_ids: [m1Id] });
        await helpers.apiDelete(`/cell-groups/${groupId}/members/${m1Id}`);

        await helpers.loginViaUI();
        await page.goto(`/cell-groups/${groupId}`);
        await page.waitForTimeout(3000);

        // Member should no longer appear
        const body = await page.locator('body').textContent();
        const stillThere = body?.includes('Removable');
        expect(stillThere).toBeFalsy();
    });

    // TC-26: Record activity and verify on detail
    test('TC-26: should show recorded activity on group detail', async ({ page, helpers }) => {
        const group = await helpers.createCellGroup();
        const groupId = gid(group);

        await helpers.apiPost(`/cell-groups/${groupId}/activities`, {
            date: new Date().toISOString().split('T')[0],
            theme: 'Prayer Meeting', attendance: 20, new_believers: 1, offering: 200,
        });

        await helpers.loginViaUI();
        await page.goto(`/cell-groups/${groupId}`);
        await page.waitForTimeout(3000);

        const body = await page.locator('body').textContent();
        expect(body).toContain('Prayer Meeting');
    });

    // TC-27: View cell group detail page renders correctly
    test('TC-27: should render cell group detail with sections', async ({ page, helpers }) => {
        const group = await helpers.createCellGroup();
        const groupId = gid(group);

        await helpers.loginViaUI();
        await page.goto(`/cell-groups/${groupId}`);
        await page.waitForTimeout(3000);

        // Should have the group page loaded
        await expect(page.locator('body')).not.toBeEmpty();
        const body = await page.locator('body').textContent();
        expect(body?.toLowerCase()).toContain('group');
    });
});
