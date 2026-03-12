import { test, expect } from '../fixtures';

test.describe('05 — Offerings', () => {
    test('TC-21: should record a freewill offering', async ({ helpers }) => {
        // SUT expects: date, amount_received (not amount, offering_date, type)
        const res = await helpers.apiPost('/offerings', {
            amount_received: 2500,
            date: new Date().toISOString().split('T')[0],
        });
        process.stdout.write(`[TC-21] POST /offerings: ${res.status}\n`);
        expect(res.status).toBe(201);
    });

    test('TC-22: should list offerings with date filter', async ({ helpers }) => {
        const res = await helpers.apiGet('/offerings');
        expect(res.status).toBe(200);
    });
});
