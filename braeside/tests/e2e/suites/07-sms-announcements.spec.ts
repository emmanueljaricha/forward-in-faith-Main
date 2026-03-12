import { test, expect } from '../fixtures';

test.describe('07 — SMS & Announcements', () => {
    test('TC-28: should send a bulk SMS announcement', async ({ helpers }) => {
        // SUT route is POST /announcements (not /announcements/send)
        // SUT expects: message (required, max 480), target_church_titles, target_assembly_ids
        const res = await helpers.apiPost('/announcements', {
            message: 'Sunday service at 9am. God bless!',
        });
        process.stdout.write(`[TC-28] POST /announcements: ${res.status}\n`);
        expect([200, 201, 202]).toContain(res.status);
    });

    test('TC-29: should list announcement history', async ({ helpers }) => {
        const res = await helpers.apiGet('/announcements');
        expect(res.status).toBe(200);
    });

    test('TC-30: should list and preview SMS templates', async ({ helpers }) => {
        const listRes = await helpers.apiGet('/sms-templates');
        process.stdout.write(`[TC-30] templates: ${listRes.status}\n`);
        expect(listRes.status).toBe(200);
    });
});
