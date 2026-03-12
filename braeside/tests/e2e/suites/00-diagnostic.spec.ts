/**
 * Diagnostic test — isolate the exact failure point in TC-01
 */
import { test, expect } from '@playwright/test';

test('DIAG: login page smoke test', async ({ page }) => {
    console.log('[DIAG] Step 1: Navigate to /login');
    await page.goto('http://127.0.0.1:8000/login');
    await page.waitForTimeout(3000);

    console.log('[DIAG] Step 2: Current URL:', page.url());
    const html = await page.content();
    console.log('[DIAG] Step 3: Page title:', await page.title());
    console.log('[DIAG] Step 4: Body length:', html.length);
    console.log('[DIAG] Step 5: Has #username:', html.includes('id="username"'));
    console.log('[DIAG] Step 6: Has Braeside:', html.includes('Braeside'));

    // Try filling the form
    console.log('[DIAG] Step 7: Fill username');
    await page.fill('#username', 'admin');
    console.log('[DIAG] Step 8: Fill password');
    await page.fill('#password', 'Password1!');
    console.log('[DIAG] Step 9: Click submit');
    await page.click('button[type="submit"]');

    console.log('[DIAG] Step 10: Wait for navigation...');
    await page.waitForTimeout(5000);
    console.log('[DIAG] Step 11: Current URL after login:', page.url());

    const token = await page.evaluate(() => localStorage.getItem('auth_token'));
    console.log('[DIAG] Step 12: Token:', token ? token.substring(0, 20) + '...' : 'NULL');

    // Check console errors
    const errors: string[] = [];
    page.on('console', msg => {
        if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.waitForTimeout(1000);
    console.log('[DIAG] Step 13: Console errors:', errors.join('; ') || 'none');
});
