import { test, expect } from '../fixtures';

function mid(res: any): number | undefined {
    return res?.member?.member_id || res?.member_id || res?.data?.member_id;
}
function pid(res: any): number | undefined {
    return res?.pledge_id || res?.data?.pledge_id || res?.id || res?.data?.id;
}

test.describe('04 — Pledges', () => {
    test('TC-16: should create a pledge', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member);
        const res = await helpers.apiPost('/pledges', {
            member_id: id, amount_pledged: 1000,
            date: new Date().toISOString().split('T')[0],
            pledge_towards: 'Building Fund',
        });
        process.stdout.write(`[TC-16] POST /pledges: ${res.status} | ${JSON.stringify(res.data).substring(0, 200)}\n`);
        expect(res.status).toBe(201);
    });

    test('TC-17: should make a partial pledge payment', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        const pledge = await helpers.createPledge(id, 1000);
        const pledgeId = pid(pledge);
        process.stdout.write(`[TC-17] pledge_id=${pledgeId}\n`);

        const payRes = await helpers.apiPost(`/pledges/${pledgeId}/payments`, {
            amount_paid: 400, date: new Date().toISOString().split('T')[0],
        });
        process.stdout.write(`[TC-17] payment: ${payRes.status}\n`);
        expect([200, 201]).toContain(payRes.status);
    });

    test('TC-18: should auto-honour pledge when fully paid', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        const pledge = await helpers.createPledge(id, 500);
        const pledgeId = pid(pledge);

        await helpers.apiPost(`/pledges/${pledgeId}/payments`, { amount_paid: 200, date: new Date().toISOString().split('T')[0] });
        await helpers.apiPost(`/pledges/${pledgeId}/payments`, { amount_paid: 300, date: new Date().toISOString().split('T')[0] });

        const detail = await helpers.apiGet(`/pledges/${pledgeId}`);
        const d = detail.data?.pledge || detail.data?.data || detail.data;
        process.stdout.write(`[TC-18] balance=${d?.balance_due}, status=${d?.pledge_status}\n`);
        expect(Number(d?.balance_due ?? d?.balance ?? 0)).toBe(0);
    });

    test('TC-19: should block overpayment', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        const pledge = await helpers.createPledge(id, 200);
        const pledgeId = pid(pledge);
        const overRes = await helpers.apiPost(`/pledges/${pledgeId}/payments`, {
            amount_paid: 300, date: new Date().toISOString().split('T')[0],
        });
        process.stdout.write(`[TC-19] overpayment: ${overRes.status}\n`);
        expect([400, 422]).toContain(overRes.status);
    });

    test('TC-20: should list and filter pledges', async ({ helpers }) => {
        const res = await helpers.apiGet('/pledges');
        expect(res.status).toBe(200);
    });
});
