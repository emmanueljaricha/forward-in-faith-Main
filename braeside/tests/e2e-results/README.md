# E2E Test Results & Error Logging

Output from the Braeside Playwright reporter. Use these files to investigate failures.

| File | Description |
|------|-------------|
| **latest.json** | Full run: summary + all tests (passed/failed/skipped). Overwritten each run. |
| **latest.txt** | Same as above, human-readable. |
| **errors.ndjson** | **Failures only.** One JSON object per line (NDJSON). Use for quick investigation: `cat errors.ndjson \| jq .` or search by `title`/`suite`/`error`. |
| **run-YYYY-MM-DDTHH-MM-SS.{json,txt}** | Run-stamped archives. Keeps history so you can compare runs. |

**Investigating a failure:**  
1. Open `errors.ndjson` (or filter `latest.json` → `tests` where `status === "failed"`).  
2. Check `error`, `errorSnippet`, `stack`, and `stdout` for the failing test.  
3. For API/step context, see `../e2e-logs/run-*.log` (fixture API calls and steps from the same run).
