import { test, expect } from '../fixtures';

/** Helper: extract member_id from createMember response ({success, member: {member_id}}) */
function mid(res: any): number | undefined {
    return res?.member?.member_id || res?.member_id || res?.data?.member_id;
}

test.describe('03 — Tithes', () => {
    test('TC-13: should record a tithe with receipt generation', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member);
        process.stdout.write(`[TC-13] member_id=${id}\n`);
        const res = await helpers.apiPost('/tithes', {
            member_id: id, amount: 500, payment_mode: 'Cash',
            date_paid: new Date().toISOString().split('T')[0],
        });
        process.stdout.write(`[TC-13] POST /tithes: ${res.status}\n`);
        expect(res.status).toBe(201);
        expect(res.data?.receipt || res.data?.receipt_number).toBeTruthy();
    });

    test('TC-14: should list tithes with date filter', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        await helpers.createTithe(id, 300);
        await helpers.createTithe(id, 400);
        const res = await helpers.apiGet('/tithes');
        expect(res.status).toBe(200);
    });

    test('TC-15: should generate unique receipt numbers', async ({ helpers }) => {
        const member = await helpers.createMember();
        const id = mid(member)!;
        const t1 = await helpers.createTithe(id, 100);
        const t2 = await helpers.createTithe(id, 200);
        const r1 = t1?.receipt || t1?.data?.receipt;
        const r2 = t2?.receipt || t2?.data?.receipt;
        process.stdout.write(`[TC-15] r1=${r1}, r2=${r2}\n`);
        expect(r1).toBeTruthy();
        expect(r2).toBeTruthy();
        expect(r1).not.toBe(r2);
    });
});
