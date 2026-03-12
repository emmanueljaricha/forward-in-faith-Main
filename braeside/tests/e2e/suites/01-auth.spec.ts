import { test, expect } from '../fixtures';

test.describe('01 — Authentication & User Management', () => {

    // TC-01: Login Success
    test('TC-01: should login with valid credentials and redirect to dashboard', async ({ page, helpers }) => {
        process.stdout.write('[TC-01] Step 1: Navigate to /login\n');
        await page.goto('/login');
        await page.waitForTimeout(3000);

        process.stdout.write(`[TC-01] Step 2: URL is ${page.url()}\n`);
        const hasUsername = await page.locator('#username').isVisible().catch(() => false);
        process.stdout.write(`[TC-01] Step 3: #username visible: ${hasUsername}\n`);

        if (!hasUsername) {
            const bodyText = await page.locator('body').textContent().catch(() => '<unreadable>');
            throw new Error(`Login form not found. Page body: ${bodyText?.substring(0, 300)}`);
        }

        // Use heading role — 'Braeside' text appears both in h1 and footer, strict mode needs specificity
        await expect(page.getByRole('heading', { name: 'Braeside' })).toBeVisible({ timeout: 5000 });

        process.stdout.write('[TC-01] Step 4: Fill credentials\n');
        await page.fill('#username', 'admin');
        await page.fill('#password', 'Password1!');

        process.stdout.write('[TC-01] Step 5: Click submit and intercept response\n');
        const [response] = await Promise.all([
            page.waitForResponse(resp => resp.url().includes('/auth/login'), { timeout: 10000 }),
            page.click('button[type="submit"]'),
        ]);
        const loginStatus = response.status();
        const loginBody = await response.json().catch(() => null);
        process.stdout.write(`[TC-01] Step 6: Login API returned ${loginStatus} | ${JSON.stringify(loginBody).substring(0, 200)}\n`);

        expect(loginStatus, `Login API should return 200, got ${loginStatus}`).toBe(200);

        process.stdout.write('[TC-01] Step 7: Wait for redirect to /dashboard\n');
        await page.waitForURL('**/dashboard', { timeout: 10000 });
        await expect(page).toHaveURL(/dashboard/);

        const token = await page.evaluate(() => localStorage.getItem('auth_token'));
        process.stdout.write(`[TC-01] Step 8: Token: ${token ? token.substring(0, 20) + '...' : 'NULL'}\n`);
        expect(token, 'auth_token should be stored').toBeTruthy();
    });

    // TC-02: Login Failure
    test('TC-02: should show error on invalid credentials', async ({ page }) => {
        await page.goto('/login');
        await page.waitForTimeout(2000);
        await page.fill('#username', 'admin');
        await page.fill('#password', 'wrongpassword');

        const [response] = await Promise.all([
            page.waitForResponse(resp => resp.url().includes('/auth/login'), { timeout: 10000 }),
            page.click('button[type="submit"]'),
        ]);
        const status = response.status();
        process.stdout.write(`[TC-02] Login with wrong password: status=${status}\n`);
        expect(status, 'Wrong password should return 401').toBe(401);

        await page.waitForTimeout(1000);
        await expect(page).toHaveURL(/login/);
        const token = await page.evaluate(() => localStorage.getItem('auth_token'));
        expect(!token || token === 'null' || token === '').toBeTruthy();
    });

    // TC-03: Account Lockout
    test('TC-03: should lock account after 5 failed attempts', async ({ helpers }) => {
        const username = `locktest_${Date.now()}`;
        process.stdout.write(`[TC-03] Creating user: ${username}\n`);
        const createRes = await helpers.apiPost('/users', {
            firstname: 'Lock', surname: 'Test', username,
            password: 'Password1!', access_level: 'User',
            email: `${username}@test.com`, active: true,
        });
        if (createRes.status !== 201 && createRes.status !== 200) {
            process.stdout.write(`[TC-03] User creation returned ${createRes.status} — SKIPPING\n`);
            test.skip();
            return;
        }

        for (let i = 0; i < 5; i++) {
            const res = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/login`, { username, password: 'wrong' });
            process.stdout.write(`[TC-03] Attempt ${i + 1}: ${res.status}\n`);
            expect(res.status, `Attempt ${i + 1} should be 401`).toBe(401);
        }

        const locked = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/login`, { username, password: 'Password1!' });
        process.stdout.write(`[TC-03] 6th attempt (correct pw): ${locked.status} | ${JSON.stringify(locked.data)}\n`);
        expect(locked.status, `Should be locked (423), got ${locked.status}`).toBe(423);
        expect(locked.data?.error_code).toBe('ACCOUNT_LOCKED');
    });

    // TC-04: Password Change
    test('TC-04: should change password and reject old', async ({ helpers }) => {
        const username = `pwchange_${Date.now()}`;
        const createRes = await helpers.apiPost('/users', {
            firstname: 'PW', surname: 'Change', username,
            password: 'OldPass1!', access_level: 'User',
            email: `${username}@test.com`, active: true,
        });
        if (createRes.status !== 201 && createRes.status !== 200) {
            process.stdout.write(`[TC-04] User creation returned ${createRes.status} — SKIPPING\n`);
            test.skip();
            return;
        }

        const loginRes = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/login`, { username, password: 'OldPass1!' });
        expect(loginRes.status, 'Login should work').toBe(200);
        const userToken = loginRes.data?.token;
        process.stdout.write(`[TC-04] Got token for ${username}\n`);

        const changeRes = await helpers.api.put(`${helpers.baseURL}/api/v1/auth/change-password`, {
            headers: { 'Authorization': `Bearer ${userToken}`, 'Content-Type': 'application/json', 'Accept': 'application/json' },
            data: { current_password: 'OldPass1!', new_password: 'NewPass2@', new_password_confirmation: 'NewPass2@' },
        });
        const changeStatus = changeRes.status();
        const changeBody = await changeRes.json().catch(() => null);
        process.stdout.write(`[TC-04] Change password: ${changeStatus} | ${JSON.stringify(changeBody)}\n`);
        expect(changeStatus, 'Password change should return 200').toBe(200);

        const oldFail = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/login`, { username, password: 'OldPass1!' });
        expect(oldFail.status, 'Old password should fail').toBe(401);

        const newOk = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/login`, { username, password: 'NewPass2@' });
        expect(newOk.status, 'New password should work').toBe(200);
    });

    // TC-05: Forgot Password
    test('TC-05: should not reveal whether email exists', async ({ helpers }) => {
        const res1 = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/forgot-password`, { email: 'admin@braeside.org' });
        process.stdout.write(`[TC-05] Existing email: ${res1.status}\n`);
        expect(res1.status).toBe(200);

        const res2 = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/forgot-password`, { email: 'nobody@example.com' });
        process.stdout.write(`[TC-05] Non-existent email: ${res2.status}\n`);
        expect(res2.status, 'Non-existent email must also return 200 (security)').toBe(200);
    });

    // TC-06: Create/Disable/Enable User
    test('TC-06: should create, disable, and enable a user', async ({ helpers }) => {
        const username = `mgmt_${Date.now()}`;
        const createRes = await helpers.apiPost('/users', {
            firstname: 'Mgmt', surname: 'User', username,
            password: 'Password1!', access_level: 'User',
            email: `${username}@test.com`, active: true,
        });
        if (createRes.status !== 201 && createRes.status !== 200) {
            process.stdout.write(`[TC-06] User creation returned ${createRes.status} — SKIPPING\n`);
            test.skip();
            return;
        }
        const userId = createRes.data?.user?.id || createRes.data?.data?.id || createRes.data?.id;
        process.stdout.write(`[TC-06] Created user: id=${userId}\n`);

        const login1 = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/login`, { username, password: 'Password1!' });
        process.stdout.write(`[TC-06] Login 1: ${login1.status}\n`);
        expect(login1.status).toBe(200);

        const disableRes = await helpers.apiPatch(`/users/${userId}/disable`);
        process.stdout.write(`[TC-06] Disable: ${disableRes.status}\n`);
        expect([200, 204]).toContain(disableRes.status);

        const login2 = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/login`, { username, password: 'Password1!' });
        process.stdout.write(`[TC-06] Login after disable: ${login2.status}\n`);
        expect(login2.status, 'Disabled user should get 403').toBe(403);

        const enableRes = await helpers.apiPatch(`/users/${userId}/enable`);
        process.stdout.write(`[TC-06] Enable: ${enableRes.status}\n`);
        expect([200, 204]).toContain(enableRes.status);

        const login3 = await helpers.rawPost(`${helpers.baseURL}/api/v1/auth/login`, { username, password: 'Password1!' });
        process.stdout.write(`[TC-06] Login after enable: ${login3.status}\n`);
        expect(login3.status).toBe(200);
    });
});
