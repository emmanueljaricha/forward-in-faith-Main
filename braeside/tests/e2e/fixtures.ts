import { test as base, expect, APIRequestContext } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './test-logger';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Types ──
export interface AuthState {
    token: string;
    user: { id: number; username: string; access_level: string; assembly_id: number };
}

export interface ApiResponse {
    status: number;
    data: any;
    text?: string;
}

export interface TestHelpers {
    api: APIRequestContext;
    token: string;
    baseURL: string;
    apiPost: (url: string, data?: any) => Promise<ApiResponse>;
    apiGet: (url: string, params?: Record<string, string>) => Promise<ApiResponse>;
    apiPut: (url: string, data?: any) => Promise<ApiResponse>;
    apiPatch: (url: string, data?: any) => Promise<ApiResponse>;
    apiDelete: (url: string) => Promise<ApiResponse>;
    rawPost: (fullUrl: string, data?: any) => Promise<ApiResponse>;
    createMember: (overrides?: Record<string, any>) => Promise<any>;
    createTithe: (memberId: number, amount?: number) => Promise<any>;
    createPledge: (memberId: number, amount?: number) => Promise<any>;
    createCellGroup: (overrides?: Record<string, any>) => Promise<any>;
    loginViaUI: (username?: string, password?: string) => Promise<void>;
}

// Log to stdout (reporter captures) and to test-logger file (e2e-logs/)
function log(msg: string) {
    logger.info('Fixture', msg);
}

// ── API Response Parser ──
async function parseResponse(res: any, method: string, url: string): Promise<ApiResponse> {
    const status = res.status();
    let data: any = null;
    let text: string | undefined;

    try {
        text = await res.text();
        data = JSON.parse(text);
    } catch {
        data = null;
    }

    const bodyPreview = data
        ? JSON.stringify(data).substring(0, 300)
        : text?.substring(0, 300) || '<empty>';
    const emoji = status < 300 ? '✅' : '❌';
    log(`${emoji} ${method} ${url} → ${status} | ${bodyPreview}`);
    logger.apiResponse(method, url, status, data ?? text);

    // Detect Laravel HTML error pages
    if (text && text.startsWith('<!') && status >= 400) {
        const titleMatch = text.match(/<title>(.*?)<\/title>/i);
        const msgMatch = text.match(/class="exception_message"[^>]*>([\s\S]*?)<\//i) ||
            text.match(/<h1[^>]*>(.*?)<\/h1>/i);
        log(`⚠️ HTML ERROR PAGE: title="${titleMatch?.[1]}" message="${msgMatch?.[1]?.trim().substring(0, 200)}"`);
    }

    return { status, data, text };
}

// ── Fixtures ──
export const test = base.extend<{ helpers: TestHelpers }>({
    helpers: async ({ page, request }, use, testInfo) => {
        const authPath = path.resolve(__dirname, '.auth', 'admin.json');
        if (!fs.existsSync(authPath)) {
            throw new Error(`Auth file not found: ${authPath}. Run global-setup first.`);
        }
        const auth: AuthState = JSON.parse(fs.readFileSync(authPath, 'utf-8'));
        const baseURL = process.env.BASE_URL || 'http://127.0.0.1:8000';

        log(`Setup: baseURL=${baseURL}, token=${auth.token.substring(0, 15)}...`);

        const headers = {
            'Authorization': `Bearer ${auth.token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        const apiPost = async (url: string, data?: any): Promise<ApiResponse> => {
            const fullUrl = `${baseURL}/api/v1${url}`;
            logger.apiRequest('POST', fullUrl, data);
            log(`→ POST ${fullUrl}${data ? ' | ' + JSON.stringify(data).substring(0, 200) : ''}`);
            const res = await request.post(fullUrl, { headers, data });
            return parseResponse(res, 'POST', fullUrl);
        };

        const apiGet = async (url: string, params?: Record<string, string>): Promise<ApiResponse> => {
            const qs = params ? '?' + new URLSearchParams(params).toString() : '';
            const fullUrl = `${baseURL}/api/v1${url}${qs}`;
            logger.apiRequest('GET', fullUrl);
            log(`→ GET ${fullUrl}`);
            const res = await request.get(fullUrl, { headers });
            return parseResponse(res, 'GET', fullUrl);
        };

        const apiPut = async (url: string, data?: any): Promise<ApiResponse> => {
            const fullUrl = `${baseURL}/api/v1${url}`;
            logger.apiRequest('PUT', fullUrl, data);
            log(`→ PUT ${fullUrl}${data ? ' | ' + JSON.stringify(data).substring(0, 200) : ''}`);
            const res = await request.put(fullUrl, { headers, data });
            return parseResponse(res, 'PUT', fullUrl);
        };

        const apiPatch = async (url: string, data?: any): Promise<ApiResponse> => {
            const fullUrl = `${baseURL}/api/v1${url}`;
            logger.apiRequest('PATCH', fullUrl, data);
            log(`→ PATCH ${fullUrl}${data ? ' | ' + JSON.stringify(data).substring(0, 200) : ''}`);
            const res = await request.patch(fullUrl, { headers, data });
            return parseResponse(res, 'PATCH', fullUrl);
        };

        const apiDelete = async (url: string): Promise<ApiResponse> => {
            const fullUrl = `${baseURL}/api/v1${url}`;
            logger.apiRequest('DELETE', fullUrl);
            log(`→ DELETE ${fullUrl}`);
            const res = await request.delete(fullUrl, { headers });
            return parseResponse(res, 'DELETE', fullUrl);
        };

        const rawPost = async (fullUrl: string, data?: any): Promise<ApiResponse> => {
            logger.apiRequest('POST', fullUrl, data);
            log(`→ POST (raw) ${fullUrl}${data ? ' | ' + JSON.stringify(data).substring(0, 200) : ''}`);
            const res = await request.post(fullUrl, {
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                data,
            });
            return parseResponse(res, 'POST', fullUrl);
        };

        let memberSeq = Date.now();

        const createMember = async (overrides: Record<string, any> = {}) => {
            const seq = memberSeq++;
            const names = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliet'];
            const firstName = overrides.name || names[seq % names.length];
            const lastName = overrides.surname || `Surname${names[(seq + 3) % names.length]}`;
            const body = {
                name: firstName,
                surname: lastName,
                email: `test${seq}@braeside-test.com`,
                cell: `+2771${String(seq).slice(-7).padStart(7, '0')}`,
                gender: 'M',
                membership_type: 'Full Member',
                dob: '1990-05-15',
                assembly_id: 1,
                ...overrides,
            };
            const res = await apiPost('/members', body);
            if (res.status >= 400) log(`❌ createMember failed: ${res.status} ${JSON.stringify(res.data)}`);
            return res.data;
        };

        const createTithe = async (memberId: number, amount = 500) => {
            const res = await apiPost('/tithes', {
                member_id: memberId, amount, payment_mode: 'Cash',
                date_paid: new Date().toISOString().split('T')[0],
            });
            if (res.status >= 400) log(`❌ createTithe failed: ${res.status} ${JSON.stringify(res.data)}`);
            return res.data;
        };

        const createPledge = async (memberId: number, amount = 1000) => {
            const res = await apiPost('/pledges', {
                member_id: memberId,
                amount_pledged: amount,
                date: new Date().toISOString().split('T')[0],
                pledge_towards: 'Building Fund',
            });
            if (res.status >= 400) log(`❌ createPledge failed: ${res.status} ${JSON.stringify(res.data)}`);
            return res.data;
        };

        const createCellGroup = async (overrides: Record<string, any> = {}) => {
            const seq = memberSeq++;
            const res = await apiPost('/cell-groups', {
                group_name: `Test Group ${seq}`, ...overrides,
            });
            if (res.status >= 400) log(`❌ createCellGroup failed: ${res.status} ${JSON.stringify(res.data)}`);
            return res.data;
        };

        const loginViaUI = async (username = 'admin', password = 'Password1!') => {
            log(`UI Login: navigating to /login for user ${username}`);
            await page.goto('/login');
            await page.waitForTimeout(2000); // Wait for React hydration

            log(`UI Login: filling form`);
            await page.fill('#username', username);
            await page.fill('#password', password);

            log(`UI Login: submitting`);
            await page.click('button[type="submit"]');

            try {
                await page.waitForURL('**/dashboard', { timeout: 10000 });
                log(`UI Login: ✅ redirected to ${page.url()}`);
            } catch (e: any) {
                const url = page.url();
                const bodyText = await page.locator('body').textContent().catch(() => '<unreadable>');
                log(`UI Login: ❌ FAILED — stuck at ${url}`);
                log(`UI Login: page body: ${bodyText?.substring(0, 300)}`);
                throw new Error(`Login redirect failed. Current URL: ${url}. Body: ${bodyText?.substring(0, 200)}`);
            }
        };

        // ── afterEach — capture page state on failure ──
        await use({
            api: request, token: auth.token, baseURL,
            apiPost, apiGet, apiPut, apiPatch, apiDelete, rawPost,
            createMember, createTithe, createPledge, createCellGroup, loginViaUI,
        });

        // After test: if it failed, capture diagnostic info
        if (testInfo.status === 'failed') {
            log(`📋 Test failed: ${testInfo.title}`);
            try {
                const url = page.url();
                log(`📋 Final URL: ${url}`);
                const bodyText = await page.locator('body').textContent().catch(() => null);
                if (bodyText) log(`📋 Final body: ${bodyText.substring(0, 500)}`);
            } catch {
                log(`📋 Could not capture page state (page may have closed)`);
            }
        }
    },
});

export { expect };
