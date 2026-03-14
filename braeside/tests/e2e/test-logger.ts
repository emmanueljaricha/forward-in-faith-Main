/**
 * E2E Test Logger & Error Reporting Framework
 * ─────────────────────────────────────────────
 * Provides verbose logging for all API calls, page navigations,
 * and assertion failures to eliminate debugging guesswork.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOG_DIR = path.resolve(__dirname, '../../tests/e2e-logs');

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

const lines: string[] = [];

function timestamp(): string {
    return new Date().toISOString().split('T')[1].replace('Z', '');
}

export const logger = {
    /** Log an informational message */
    info(context: string, msg: string) {
        const line = `[${timestamp()}] INFO  [${context}] ${msg}`;
        lines.push(line);
        console.log(line);
    },

    /** Log an API call with full request details */
    apiRequest(method: string, url: string, data?: any) {
        const line = `[${timestamp()}] API → ${method.toUpperCase()} ${url}${data ? `\n  Body: ${JSON.stringify(data).substring(0, 500)}` : ''}`;
        lines.push(line);
        console.log(line);
    },

    /** Log an API response with status and body */
    apiResponse(method: string, url: string, status: number, body: any) {
        const bodyStr = body ? JSON.stringify(body).substring(0, 800) : '<empty>';
        const emoji = status >= 200 && status < 300 ? '✅' : status >= 400 ? '❌' : '⚠️';
        const line = `[${timestamp()}] API ← ${emoji} ${status} ${method.toUpperCase()} ${url}\n  Response: ${bodyStr}`;
        lines.push(line);
        console.log(line);
    },

    /** Log a test step */
    step(testName: string, step: string) {
        const line = `[${timestamp()}] STEP  [${testName}] ${step}`;
        lines.push(line);
        console.log(line);
    },

    /** Log a test failure with context */
    fail(testName: string, error: string, context?: Record<string, any>) {
        const line = `[${timestamp()}] ❌ FAIL [${testName}] ${error}${context ? `\n  Context: ${JSON.stringify(context, null, 2)}` : ''}`;
        lines.push(line);
        console.error(line);
    },

    /** Log a test pass */
    pass(testName: string) {
        const line = `[${timestamp()}] ✅ PASS [${testName}]`;
        lines.push(line);
        console.log(line);
    },

    /** Flush all logs to file (run-stamped filename) */
    flush() {
        try {
            if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
            const runStamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            const logFile = path.join(LOG_DIR, `run-${runStamp}.log`);
            fs.writeFileSync(logFile, lines.join('\n') + '\n');
        } catch {
            // Swallow file write errors in CI
        }
    },
};

/**
 * Create a detailed error message for assertion failures.
 * Includes the API call chain that led to the assertion.
 */
export function assertionContext(
    description: string,
    details: Record<string, any>
): string {
    return [
        `\n═══ ASSERTION FAILURE ═══`,
        `Description: ${description}`,
        ...Object.entries(details).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v, null, 2) : v}`),
        `═════════════════════════\n`,
    ].join('\n');
}

// Flush on process exit
process.on('exit', () => logger.flush());
process.on('SIGINT', () => { logger.flush(); process.exit(1); });
