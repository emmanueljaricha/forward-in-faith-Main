/**
 * Braeside E2E — Custom Playwright Reporter & Test Execution Error Logging
 * ───────────────────────────────────────────────────────────────────────
 * Captures ALL test results, errors, and timing at the framework level.
 * Writes:
 *   - latest.json / latest.txt — full results (overwritten each run)
 *   - run-<timestamp>.json / run-<timestamp>.txt — run-stamped archive
 *   - errors.ndjson — FAILURES ONLY, one JSON object per line (for investigations)
 *
 * For debugging: open errors.ndjson or latest.json "tests" filtered by status failed.
 * This runs OUTSIDE the test process, so it captures errors that crash tests.
 */
import type { Reporter, TestCase, TestResult, FullResult, Suite } from '@playwright/test/reporter';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPORT_DIR = path.resolve(__dirname, '../../tests/e2e-results');

interface TestEntry {
    title: string;
    suite: string;
    status: string;
    duration: number;
    error?: string;
    errorSnippet?: string;
    stack?: string;
    stdout: string[];
    stderr: string[];
}

class BraesideReporter implements Reporter {
    private results: TestEntry[] = [];
    private startTime = 0;

    onBegin(_config: any, _suite: Suite) {
        this.startTime = Date.now();
        if (!fs.existsSync(REPORT_DIR)) fs.mkdirSync(REPORT_DIR, { recursive: true });
        console.log(`\n${'═'.repeat(60)}`);
        console.log(`  BRAESIDE E2E TEST RUN — ${new Date().toISOString()}`);
        console.log(`${'═'.repeat(60)}\n`);
    }

    onTestBegin(test: TestCase) {
        console.log(`  ▶ ${test.title}`);
    }

    onTestEnd(test: TestCase, result: TestResult) {
        const emoji = result.status === 'passed' ? '✅' : result.status === 'failed' ? '❌' : '⏭️';
        const duration = (result.duration / 1000).toFixed(1);
        console.log(`  ${emoji} ${test.title} (${duration}s)`);

        const entry: TestEntry = {
            title: test.title,
            suite: test.parent?.title || 'unknown',
            status: result.status,
            duration: result.duration,
            stdout: result.stdout.map(s => (typeof s === 'string' ? s : s.text).trim()).filter(Boolean),
            stderr: result.stderr.map(s => (typeof s === 'string' ? s : s.text).trim()).filter(Boolean),
        };

        if (result.status === 'failed' && result.error) {
            entry.error = result.error.message || 'Unknown error';
            entry.errorSnippet = result.error.snippet || '';
            entry.stack = result.error.stack || '';

            // Print full error immediately so we don't lose it
            console.log(`\n  ┌─ FAILURE DETAIL: ${test.title}`);
            console.log(`  │ Error: ${entry.error}`);
            if (entry.errorSnippet) {
                console.log(`  │ Code:\n${entry.errorSnippet.split('\n').map(l => `  │   ${l}`).join('\n')}`);
            }
            if (result.error.stack) {
                // Show first 5 stack frames
                const frames = result.error.stack.split('\n').slice(0, 6);
                console.log(`  │ Stack:\n${frames.map(l => `  │   ${l.trim()}`).join('\n')}`);
            }
            // Print any stdout from the test (our logger output)
            if (entry.stdout.length) {
                console.log(`  │ Test Output:`);
                entry.stdout.forEach(l => console.log(`  │   ${l}`));
            }
            console.log(`  └─────────────────────────────────\n`);
        }

        this.results.push(entry);
    }

    onEnd(result: FullResult) {
        const total = this.results.length;
        const passed = this.results.filter(r => r.status === 'passed').length;
        const failed = this.results.filter(r => r.status === 'failed').length;
        const skipped = this.results.filter(r => r.status === 'skipped').length;
        const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(1);

        console.log(`\n${'─'.repeat(60)}`);
        console.log(`  RESULTS: ${passed}/${total} passed, ${failed} failed, ${skipped} skipped (${elapsed}s)`);
        console.log(`${'─'.repeat(60)}`);

        if (failed > 0) {
            console.log(`\n  FAILURES SUMMARY:`);
            this.results.filter(r => r.status === 'failed').forEach((r, i) => {
                console.log(`    ${i + 1}. ${r.title}`);
                console.log(`       ${r.error?.substring(0, 200)}`);
            });
            console.log('');
        }

        const runTimestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const payload = {
            timestamp: new Date().toISOString(),
            duration: elapsed,
            summary: { total, passed, failed, skipped },
            tests: this.results,
        };

        // Write latest.json (overwritten each run)
        const jsonPath = path.join(REPORT_DIR, 'latest.json');
        fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2));

        // Write run-stamped archive for history
        const runJsonPath = path.join(REPORT_DIR, `run-${runTimestamp}.json`);
        fs.writeFileSync(runJsonPath, JSON.stringify(payload, null, 2));

        // Write human-readable latest.txt
        const txtPath = path.join(REPORT_DIR, 'latest.txt');
        const lines: string[] = [
            `BRAESIDE E2E TEST RESULTS`,
            `Run: ${new Date().toISOString()}`,
            `Duration: ${elapsed}s`,
            `Results: ${passed}/${total} passed, ${failed} failed, ${skipped} skipped`,
            '',
            ...this.results.map(r => {
                const emoji = r.status === 'passed' ? 'PASS' : r.status === 'failed' ? 'FAIL' : 'SKIP';
                let line = `[${emoji}] ${r.title} (${(r.duration / 1000).toFixed(1)}s)`;
                if (r.error) {
                    line += `\n  ERROR: ${r.error}`;
                    if (r.stdout.length) line += `\n  OUTPUT: ${r.stdout.join('\n          ')}`;
                }
                return line;
            }),
        ];
        fs.writeFileSync(txtPath, lines.join('\n'));

        // Write run-stamped .txt archive
        const runTxtPath = path.join(REPORT_DIR, `run-${runTimestamp}.txt`);
        fs.writeFileSync(runTxtPath, lines.join('\n'));

        // Errors-only NDJSON: one JSON object per failure (easy to grep/jq for investigations)
        const errorsPath = path.join(REPORT_DIR, 'errors.ndjson');
        const failures = this.results.filter(r => r.status === 'failed');
        if (failures.length > 0) {
            const errorLines = failures.map(r => JSON.stringify({
                run: new Date().toISOString(),
                title: r.title,
                suite: r.suite,
                durationMs: r.duration,
                error: r.error,
                errorSnippet: r.errorSnippet,
                stack: r.stack,
                stdout: r.stdout,
                stderr: r.stderr,
            }));
            fs.writeFileSync(errorsPath, errorLines.join('\n') + '\n');
            console.log(`  Failures log: ${REPORT_DIR}/errors.ndjson (${failures.length} entries)`);
        } else if (fs.existsSync(errorsPath)) {
            fs.writeFileSync(errorsPath, '');
        }

        console.log(`  Results written to: ${REPORT_DIR}/latest.{json,txt}`);
        console.log(`  Run archive: ${REPORT_DIR}/run-${runTimestamp}.{json,txt}\n`);
    }
}

export default BraesideReporter;
