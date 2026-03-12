import { test, expect } from '../fixtures';

function mid(res: any): number | undefined {
    return res?.member?.member_id || res?.member_id || res?.data?.member_id;
}
function gid(res: any): number | undefined {
    return res?.group_id || res?.data?.group_id || res?.id || res?.data?.id;
}

test.describe('06 — Cell Groups', () => {
    test('TC-23: should create a cell group', async ({ helpers }) => {
        // SUT expects: group_name (required), leader_id (nullable), area_id (nullable)
        const res = await helpers.apiPost('/cell-groups', {
            group_name: `Group ${Date.now()}`,
        });
        process.stdout.write(`[TC-23] POST /cell-groups: ${res.status} | ${JSON.stringify(res.data).substring(0, 200)}\n`);
        expect(res.status).toBe(201);
    });

    test('TC-24: should assign members to a cell group', async ({ helpers }) => {
        const group = await helpers.createCellGroup();
        const groupId = gid(group);
        process.stdout.write(`[TC-24] group_id=${groupId}\n`);
        const m1 = await helpers.createMember();
        const m1Id = mid(m1);
        process.stdout.write(`[TC-24] member_id=${m1Id}\n`);

        const res = await helpers.apiPost(`/cell-groups/${groupId}/members`, {
            member_ids: [m1Id],
        });
        process.stdout.write(`[TC-24] assign: ${res.status}\n`);
        expect([200, 201]).toContain(res.status);
    });

    test('TC-25: should remove a member from a cell group', async ({ helpers }) => {
        const group = await helpers.createCellGroup();
        const groupId = gid(group);
        const m1 = await helpers.createMember();
        const m1Id = mid(m1);

        await helpers.apiPost(`/cell-groups/${groupId}/members`, { member_ids: [m1Id] });
        const res = await helpers.apiDelete(`/cell-groups/${groupId}/members/${m1Id}`);
        process.stdout.write(`[TC-25] remove: ${res.status}\n`);
        expect([200, 204]).toContain(res.status);
    });

    test('TC-26: should record a cell group activity', async ({ helpers }) => {
        const group = await helpers.createCellGroup();
        const groupId = gid(group);

        const res = await helpers.apiPost(`/cell-groups/${groupId}/activities`, {
            date: new Date().toISOString().split('T')[0],
            theme: 'Prayer and Worship', attendance: 15, new_believers: 2, offering: 150,
        });
        process.stdout.write(`[TC-26] activity: ${res.status} | ${JSON.stringify(res.data).substring(0, 200)}\n`);
        expect([200, 201]).toContain(res.status);
    });

    test('TC-27: should view cell group detail with members and activities', async ({ helpers }) => {
        const group = await helpers.createCellGroup();
        const groupId = gid(group);

        const res = await helpers.apiGet(`/cell-groups/${groupId}`);
        process.stdout.write(`[TC-27] detail: ${res.status}\n`);
        expect(res.status).toBe(200);
    });
});
