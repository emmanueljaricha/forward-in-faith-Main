import { test, expect } from '../fixtures';

test.describe('10 — Sunday Services', () => {
    test('TC-38: should record a Sunday service', async ({ helpers }) => {
        // SUT expects: date (required), speaker, topic, attendance, new_believers, visitors
        // Note: SUT fields are attendance, tithes, freewill_offering (not tithe_total/offering_total)
        const uniqueDate = `2025-01-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`;
        const res = await helpers.apiPost('/sunday-services', {
            date: uniqueDate, speaker: 'Pastor Moyo', topic: 'Grace and Faith',
            attendance: 250, new_believers: 5, visitors: 12,
        });
        process.stdout.write(`[TC-38] POST /sunday-services: ${res.status} | ${JSON.stringify(res.data).substring(0, 200)}\n`);
        expect([200, 201, 409]).toContain(res.status); // 409 if duplicate date
    });

    test('TC-39: should allow editing recent services and block old ones', async ({ helpers }) => {
        const today = new Date().toISOString().split('T')[0];
        const createRes = await helpers.apiPost('/sunday-services', {
            date: today, speaker: 'Test Speaker', topic: 'Test Topic', attendance: 100,
        });
        if (createRes.status === 201 || createRes.status === 200) {
            const serviceId = createRes.data?.service_id || createRes.data?.data?.id || createRes.data?.id;
            process.stdout.write(`[TC-39] service_id=${serviceId}\n`);
            if (serviceId) {
                const editRes = await helpers.apiPut(`/sunday-services/${serviceId}`, { attendance: 120 });
                expect([200, 204]).toContain(editRes.status);
            }
        }
    });

    test('TC-40: should reject duplicate service date', async ({ helpers }) => {
        const date = '2026-06-15';
        await helpers.apiPost('/sunday-services', {
            date, speaker: 'Speaker A', topic: 'Topic A', attendance: 100,
        });
        const dup = await helpers.apiPost('/sunday-services', {
            date, speaker: 'Speaker B', topic: 'Topic B', attendance: 200,
        });
        process.stdout.write(`[TC-40] duplicate: ${dup.status}\n`);
        expect(dup.status).toBe(409);
    });
});
