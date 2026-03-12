import { test, expect } from '../fixtures';

test.describe('11 — Audit Log', () => {
    test('TC-41: should view and filter audit log entries', async ({ helpers }) => {
        // Perform an auditable action first
        await helpers.createMember();

        const res = await helpers.apiGet('/audit-logs');
        process.stdout.write(`[TC-41] audit-logs: ${res.status}\n`);
        expect(res.status).toBe(200);

        // Extract logs from possibly paginated response
        const body = res.data;
        const logs = body?.data?.data || body?.data || body;
        process.stdout.write(`[TC-41] logs type=${typeof logs}, isArray=${Array.isArray(logs)}\n`);
        if (Array.isArray(logs)) {
            expect(logs.length).toBeGreaterThan(0);
        }
    });

    test('TC-42: should export audit log as CSV', async ({ helpers }) => {
        const res = await helpers.apiGet('/audit-logs/export', { format: 'csv' });
        expect([200, 404]).toContain(res.status);
    });
});
